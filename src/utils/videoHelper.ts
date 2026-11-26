/**
 * Utility for parsing and formatting video URLs from various platforms
 * (YouTube standard, YouTube Short, youtu.be, Vimeo, MP4 direct link, etc.)
 */
export function formatVideoEmbedUrl(url: string): { embedUrl: string; isDirectVideo: boolean; platform: 'youtube' | 'vimeo' | 'direct' | 'unknown' } {
  if (!url || typeof url !== 'string') {
    return { embedUrl: '', isDirectVideo: false, platform: 'unknown' };
  }

  const trimmed = url.trim();

  // 1. YouTube
  // Standard: https://www.youtube.com/watch?v=VIDEO_ID
  // Shortened: https://youtu.be/VIDEO_ID
  // Shorts: https://www.youtube.com/shorts/VIDEO_ID
  // Embed: https://www.youtube.com/embed/VIDEO_ID
  const youtubeRegex = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const ytMatch = trimmed.match(youtubeRegex);
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`,
      isDirectVideo: false,
      platform: 'youtube'
    };
  }

  // 2. Vimeo
  // https://vimeo.com/VIDEO_ID or player.vimeo.com/video/VIDEO_ID
  const vimeoRegex = /(?:vimeo\.com\/|player\.vimeo\.com\/video\/)([0-9]+)/;
  const vimeoMatch = trimmed.match(vimeoRegex);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0`,
      isDirectVideo: false,
      platform: 'vimeo'
    };
  }

  // 3. Direct video files (MP4, WebM, OGG, MOV, data:video, Firebase Storage, /uploads/, S3 / CDN URLs)
  const directVideoRegex = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i;
  const isFirebaseVideo = trimmed.includes('firebasestorage.googleapis.com');
  const isLocalUpload = trimmed.startsWith('/uploads/');

  if (directVideoRegex.test(trimmed) || isFirebaseVideo || isLocalUpload || trimmed.startsWith('data:video/')) {
    return {
      embedUrl: trimmed,
      isDirectVideo: true,
      platform: 'direct'
    };
  }

  // If already an iframe embed or other URL, return as-is
  return {
    embedUrl: trimmed,
    isDirectVideo: false,
    platform: 'unknown'
  };
}

/**
 * Extracts a YouTube thumbnail URL from a YouTube link if available
 */
export function getYouTubeThumbnail(url: string): string | null {
  const youtubeRegex = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(youtubeRegex);
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg`;
  }
  return null;
}
