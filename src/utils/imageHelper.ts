/**
 * Utility for handling image uploads, resizing, and converting to base64 Data URLs
 */

export interface ImageUploadOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
}

/**
 * Reads a File object and compresses/resizes it to a data URL
 */
export function compressAndReadFile(
  file: File,
  options: ImageUploadOptions = {}
): Promise<string> {
  const { maxWidth = 1280, maxHeight = 720, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    // If not an image, reject
    if (!file.type.startsWith('image/')) {
      reject(new Error('O arquivo selecionado não é uma imagem válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Erro ao ler o arquivo de imagem.'));
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) {
        reject(new Error('Falha ao processar a imagem.'));
        return;
      }

      // Create an image element to get dimensions and draw to canvas
      const img = new Image();
      img.onerror = () => resolve(result); // Fallback to raw data URL
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate scaling
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result); // Fallback
          return;
        }

        // Draw image smoothly
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads multiple files and returns an array of compressed data URLs
 */
export async function compressMultipleFiles(
  files: FileList | File[],
  options: ImageUploadOptions = {}
): Promise<string[]> {
  const fileArray = Array.from(files);
  const promises = fileArray.map((f) => compressAndReadFile(f, options));
  return Promise.all(promises);
}
