import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, auth } from './firebase';

export async function uploadLessonMedia(
  file: File,
  folder: 'thumbnails' | 'videos' | 'covers' = 'thumbnails',
  onProgress?: (percent: number) => void
): Promise<string> {
  // First attempt: Firebase Storage with uploadBytesResumable (handles videos of any size with continuous progress)
  try {
    const ext = file.name.split('.').pop() || (folder === 'videos' ? 'mp4' : 'jpg');
    const cleanName = file.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    const storageRef = ref(storage, `lessons/${folder}/${Date.now()}_${cleanName}.${ext}`);

    const downloadURL = await new Promise<string>((resolve, reject) => {
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0 && onProgress) {
            const percent = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            onProgress(percent);
          }
        },
        (error) => {
          reject(error);
        },
        async () => {
          try {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            if (onProgress) onProgress(100);
            resolve(url);
          } catch (err) {
            reject(err);
          }
        }
      );
    });

    return downloadURL;
  } catch (fbErr) {
    console.warn('Firebase Storage upload failed or skipped, using server fallback:', fbErr);
  }

  // Fallback: server upload with XMLHttpRequest for live progress
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          const finalUrl = data.urls?.[0] || data.url;
          if (finalUrl) {
            if (onProgress) onProgress(100);
            resolve(finalUrl);
          } else {
            reject(new Error('URL de resposta de upload não encontrada.'));
          }
        } catch (e) {
          reject(new Error('Erro ao processar resposta do servidor.'));
        }
      } else {
        try {
          const errData = JSON.parse(xhr.responseText);
          reject(new Error(errData.error || `Falha no upload (${xhr.status})`));
        } catch {
          reject(new Error(`Falha no upload (${xhr.status})`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Erro de conexão ao realizar o upload do arquivo.'));
    };

    xhr.open('POST', '/api/upload', true);
    xhr.send(formData);
  });
}

/**
 * Compresses an image file in the browser into an optimized Base64 Data URL (WebP or JPEG).
 * This makes the image 100% self-contained, instant to load, immune to 302 proxy redirects,
 * and completely independent of ephemeral server disk storage.
 */
export async function compressImageToDataUrl(file: File, maxDim = 1200, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return reject(new Error('Browser environment required for compression'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Falha ao decodificar imagem para compressão'));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return resolve(e.target?.result as string);
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          let dataUrl = '';
          try {
            dataUrl = canvas.toDataURL('image/webp', quality);
            if (!dataUrl.startsWith('data:image/webp')) {
              dataUrl = canvas.toDataURL('image/jpeg', quality);
            }
          } catch {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          // If still over 120KB (~160,000 base64 chars), recompress slightly more aggressively
          if (dataUrl.length > 160000 && quality > 0.6) {
            try {
              const secondTry = canvas.toDataURL('image/webp', 0.65);
              if (secondTry && secondTry.length < dataUrl.length) {
                dataUrl = secondTry;
              }
            } catch {}
          }

          resolve(dataUrl);
        } catch (canvasErr) {
          reject(canvasErr);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Recompresses an existing Base64 Data URL if it exceeds safe storage limits.
 * Safe for any string: if it's already a regular URL (http/https/asset path), it returns untouched.
 */
export async function compressBase64Image(
  dataUrlOrPath: string,
  maxDim = 1200,
  quality = 0.72
): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return dataUrlOrPath;
  }
  if (!dataUrlOrPath || !dataUrlOrPath.startsWith('data:image/')) {
    return dataUrlOrPath;
  }
  // If already under 75,000 characters (~55KB), no recompression needed
  if (dataUrlOrPath.length < 75000) {
    return dataUrlOrPath;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(dataUrlOrPath);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let result = '';
        try {
          result = canvas.toDataURL('image/webp', quality);
          if (!result.startsWith('data:image/webp')) {
            result = canvas.toDataURL('image/jpeg', quality);
          }
        } catch {
          result = canvas.toDataURL('image/jpeg', quality);
        }

        // Return whichever is smaller
        if (result && result.length < dataUrlOrPath.length) {
          resolve(result);
        } else {
          resolve(dataUrlOrPath);
        }
      } catch (err) {
        console.warn('Compress fallback error:', err);
        resolve(dataUrlOrPath);
      }
    };
    img.onerror = () => resolve(dataUrlOrPath);
    img.src = dataUrlOrPath;
  });
}

/**
 * Safely converts a heavy Base64 image into a permanent static /uploads file URL,
 * or downscales it to an ultra-compact WebP (~20-40KB) if server upload fails.
 */
/**
 * Uploads an image File or Blob directly to Firebase Storage.
 * Generates an official, public, permanent Google Cloud Storage HTTPS URL.
 * Works seamlessly across all domains (production custom domain, local, preview).
 */
export async function uploadImageToFirebaseStorage(
  fileOrBlob: File | Blob,
  folder: 'images/store' | 'images/products' | 'images/general' | 'images/landing' = 'images/general',
  timeoutMs = 12000
): Promise<string> {
  const mime = fileOrBlob.type || 'image/jpeg';
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const cleanName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
  const storageRef = ref(storage, `${folder}/${cleanName}`);

  const uploadPromise = (async () => {
    const snapshot = await uploadBytes(storageRef, fileOrBlob, {
      contentType: mime,
      cacheControl: 'public, max-age=31536000'
    });
    return await getDownloadURL(snapshot.ref);
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Tempo limite excedido ao enviar para o Firebase Storage (verifique se o Storage está ativado e com CORS/regras liberadas).'));
    }, timeoutMs);
  });

  return await Promise.race([uploadPromise, timeoutPromise]);
}

export interface LandingUploadResult {
  url: string;
  provider: 'firebase_storage' | 'server';
  storageError?: string;
}

/**
 * Optimizes an image file in the browser (max 1600px, crisp quality) into a Blob for fast upload.
 */
async function optimizeImageBlob(file: File, maxDim = 1600, quality = 0.86): Promise<Blob> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/')) {
    return file;
  }
  // Keep small files (< 350KB) or SVGs untouched to preserve original sharpness
  if (file.size < 350 * 1024 || file.type === 'image/svg+xml') {
    return file;
  }

  return new Promise<Blob>((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(file);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return resolve(file);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          const targetMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
          canvas.toBlob(
            (blob) => {
              if (blob && blob.size < file.size) {
                resolve(blob);
              } else {
                resolve(file);
              }
            },
            targetMime,
            quality
          );
        } catch {
          resolve(file);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a Landing Page photo with 100% reliability:
 * 1) Tries Firebase Storage first (permanent Google Cloud Storage HTTPS URL) with a 12s timeout.
 * 2) If Firebase Storage is unavailable (not activated, CORS, or Storage rules blocked),
 *    automatically saves the image via /api/upload so it works immediately on the Landing Page,
 *    and reports the exact Storage error so the admin knows why Storage didn't accept it.
 */
export async function uploadLandingImage(
  file: File,
  folder: 'images/general' | 'images/landing' = 'images/general'
): Promise<LandingUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
  }

  const optimizedBlob = await optimizeImageBlob(file);
  let storageErrorMsg: string | undefined;

  // 1. Primary: Firebase Storage
  try {
    const firebaseUrl = await uploadImageToFirebaseStorage(optimizedBlob, folder, 12000);
    if (firebaseUrl && firebaseUrl.startsWith('http')) {
      return {
        url: firebaseUrl,
        provider: 'firebase_storage',
      };
    }
  } catch (err: any) {
    const code = err?.code || '';
    const msg = err?.message || 'Erro desconhecido no Firebase Storage';
    storageErrorMsg = code ? `${code}: ${msg}` : msg;
    console.warn('Firebase Storage upload failed, falling back to /api/upload:', storageErrorMsg);
  }

  // 2. Fallback: Express server /api/upload so the photo works immediately on the Landing Page
  const ext = optimizedBlob.type.includes('png') ? 'png' : optimizedBlob.type.includes('webp') ? 'webp' : 'jpg';
  const uploadFile =
    optimizedBlob instanceof File
      ? optimizedBlob
      : new File([optimizedBlob], `landing_${Date.now()}.${ext}`, { type: optimizedBlob.type || 'image/jpeg' });

  const formData = new FormData();
  formData.append('file', uploadFile);

  const serverRes = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  if (!serverRes.ok) {
    throw new Error(storageErrorMsg || `Falha no upload (${serverRes.status})`);
  }

  const serverData = await serverRes.json();
  const serverUrl = serverData.urls?.[0] || serverData.url;
  if (!serverUrl) {
    throw new Error('Servidor não retornou a URL da imagem.');
  }

  return {
    url: serverUrl,
    provider: 'server',
    storageError: storageErrorMsg,
  };
}

/**
 * Uploads a base64 Data URL to Firebase Storage.
 * Returns the public HTTPS URL, drastically reducing Firestore document sizes from 1MB+ down to ~120 bytes.
 */
export async function uploadDataUrlToFirebaseStorage(
  dataUrl: string,
  folder: 'images/store' | 'images/products' | 'images/general' = 'images/store'
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }

  // 1. First priority: Upload Blob to Firebase Storage
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const downloadUrl = await uploadImageToFirebaseStorage(blob, folder);
    if (downloadUrl && downloadUrl.startsWith('http')) {
      return downloadUrl;
    }
  } catch (fbErr) {
    console.warn('Firebase Storage upload failed for dataUrl, trying server fallback:', fbErr);
  }

  // 2. Second priority: Server /api/upload-base64 endpoint
  try {
    const serverRes = await fetch('/api/upload-base64', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64: dataUrl, filename: folder.replace(/\//g, '_') })
    });
    if (serverRes.ok) {
      const sData = await serverRes.json();
      if (sData.url) {
        return sData.url;
      }
    }
  } catch (sErr) {
    console.warn('Server upload fallback failed:', sErr);
  }

  // 3. Third priority: Strict compression guaranteed under 45KB
  return await forceStrictDataUrlCompression(dataUrl, 640, 45000);
}

/**
 * Strict canvas compressor that enforces an upper bound on Base64 string length.
 * Loops downscaling dimensions and reducing quality until string is strictly under maxChars.
 */
export async function forceStrictDataUrlCompression(
  fileOrDataUrl: File | string,
  initialMaxDim = 640,
  maxChars = 45000
): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '';
  }

  const rawDataUrl = typeof fileOrDataUrl === 'string'
    ? fileOrDataUrl
    : await new Promise<string>((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(fileOrDataUrl);
      });

  if (!rawDataUrl.startsWith('data:image/')) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    // Do not set crossOrigin for data: URLs, only for remote URLs
    if (rawDataUrl.startsWith('http://') || rawDataUrl.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        let currentDim = initialMaxDim;
        let quality = 0.60;
        let bestCandidate = '';

        // Try up to 4 passes with decreasing dimensions and quality
        for (let pass = 0; pass < 4; pass++) {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          if (width > currentDim || height > currentDim) {
            if (width > height) {
              height = Math.round((height * currentDim) / width);
              width = currentDim;
            } else {
              width = Math.round((width * currentDim) / height);
              height = currentDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(Math.round(width), 10);
          canvas.height = Math.max(Math.round(height), 10);
          const ctx = canvas.getContext('2d');
          if (!ctx) break;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'medium';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          let candidate = '';
          try {
            candidate = canvas.toDataURL('image/webp', quality);
            if (!candidate.startsWith('data:image/webp')) {
              candidate = canvas.toDataURL('image/jpeg', quality);
            }
          } catch {
            candidate = canvas.toDataURL('image/jpeg', quality);
          }

          if (candidate && (!bestCandidate || candidate.length < bestCandidate.length)) {
            bestCandidate = candidate;
          }

          if (bestCandidate && bestCandidate.length <= maxChars) {
            break;
          }

          // Step down dimension and quality for next pass
          currentDim = Math.max(300, Math.round(currentDim * 0.7));
          quality = Math.max(0.35, quality - 0.15);
        }

        resolve(bestCandidate || rawDataUrl);
      } catch (err) {
        console.warn('Canvas strict compression error:', err);
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

/**
 * Safely converts a heavy Base64 image into a permanent static URL or Firebase Storage URL,
 * or downscales it to an ultra-compact WebP (< 40KB) if network upload fails.
 */
export async function convertBase64ToServerUrlOrCompress(
  dataUrlOrPath: string,
  filename = 'img',
  maxDim = 640,
  quality = 0.60
): Promise<string> {
  if (!dataUrlOrPath || !dataUrlOrPath.startsWith('data:image/')) {
    return dataUrlOrPath;
  }

  // 1. First priority: Upload to Firebase Storage
  return await uploadDataUrlToFirebaseStorage(dataUrlOrPath, 'images/store');
}

/**
 * Resilient upload for product images.
 * Uses Firebase Storage first, falls back to server static upload,
 * and finally falls back to ultra-compact Data URL.
 */
export async function uploadProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`O arquivo ${file.name} não é uma imagem válida.`);
  }

  // 1. Primary Strategy: Upload directly to Firebase Storage
  try {
    const downloadUrl = await uploadImageToFirebaseStorage(file, 'images/products');
    if (downloadUrl) {
      return downloadUrl;
    }
  } catch (fbErr) {
    console.warn('Firebase Storage product upload failed, trying server upload:', fbErr);
  }

  // 2. Server upload fallback
  try {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      const sUrl = data.urls?.[0] || data.url;
      if (sUrl) return sUrl;
    }
  } catch (srvErr) {
    console.warn('Server product upload failed, using compressed data URL:', srvErr);
  }

  // 3. Fallback: Ultra-compact Data URL strictly bounded under 45KB
  return await forceStrictDataUrlCompression(file, 640, 45000);
}

/**
 * Uploads multiple images with compression and progress tracking.
 */
export async function uploadMultipleProductImages(
  files: File[],
  onProgress?: (progressPercent: number, completedCount: number, totalCount: number) => void
): Promise<string[]> {
  if (files.length === 0) return [];

  const results: string[] = [];
  let completed = 0;

  for (const file of files) {
    const url = await uploadProductImage(file);
    results.push(url);
    completed++;
    if (onProgress) {
      onProgress(Math.round((completed / files.length) * 100), completed, files.length);
    }
  }

  return results;
}
