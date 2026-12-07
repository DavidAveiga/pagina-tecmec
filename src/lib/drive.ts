/**
 * Utilidades para validar y convertir enlaces multimedia (Google Drive, YouTube,
 * TikTok, Facebook o URLs directas) en URLs embebibles.
 */

export interface VideoEmbedInfo {
  type: 'iframe' | 'video' | 'link';
  src: string;
  openUrl: string;
  platform: string;
}

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();

    if (!host.includes('drive.google.com') && !host.includes('docs.google.com')) {
      return null;
    }

    const pathMatch = url.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (pathMatch?.[1]) {
      return pathMatch[1];
    }

    const idParam = url.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
      return idParam;
    }
  } catch {
    return null;
  }

  return null;
}

export function isValidGoogleDriveLink(input: string): boolean {
  return extractGoogleDriveFileId(input) !== null;
}

export function isValidMediaUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (extractGoogleDriveFileId(trimmed) !== null) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getDriveImageUrl(input: string, width = 1600): string {
  const fileId = extractGoogleDriveFileId(input);
  if (!fileId) return input.trim();
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}`;
}

export function getDriveImageFallbackUrl(input: string): string {
  const fileId = extractGoogleDriveFileId(input);
  if (!fileId) return input.trim();
  return `https://lh3.googleusercontent.com/d/${fileId}`;
}

export function getDriveVideoEmbedUrl(input: string): string {
  return getVideoEmbedInfo(input).src;
}

export function getDriveOpenUrl(input: string): string {
  const fileId = extractGoogleDriveFileId(input);
  if (!fileId) return input.trim();
  return `https://drive.google.com/file/d/${fileId}/view`;
}

export function getVideoEmbedInfo(input: string): VideoEmbedInfo {
  const trimmed = input.trim();

  // 1. Google Drive
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${driveId}/preview`,
      openUrl: `https://drive.google.com/file/d/${driveId}/view`,
      platform: 'Google Drive',
    };
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');

    // 2. YouTube (youtube.com, youtu.be, shorts, embed)
    if (host === 'youtu.be' || host.endsWith('youtube.com')) {
      let ytId: string | null = null;
      if (host === 'youtu.be') {
        ytId = url.pathname.split('/').filter(Boolean)[0] ?? null;
      } else if (url.pathname.startsWith('/shorts/')) {
        ytId = url.pathname.split('/')[2] ?? null;
      } else if (url.pathname.startsWith('/embed/')) {
        ytId = url.pathname.split('/')[2] ?? null;
      } else {
        ytId = url.searchParams.get('v');
      }

      if (ytId) {
        return {
          type: 'iframe',
          src: `https://www.youtube.com/embed/${ytId}`,
          openUrl: trimmed,
          platform: 'YouTube',
        };
      }
    }

    // 3. TikTok
    if (host.endsWith('tiktok.com')) {
      const match = url.pathname.match(/\/video\/(\d+)/);
      if (match?.[1]) {
        return {
          type: 'iframe',
          src: `https://www.tiktok.com/embed/v2/${match[1]}`,
          openUrl: trimmed,
          platform: 'TikTok',
        };
      }
      return {
        type: 'link',
        src: trimmed,
        openUrl: trimmed,
        platform: 'TikTok',
      };
    }

    // 4. Facebook / fb.watch
    if (host.endsWith('facebook.com') || host === 'fb.watch') {
      return {
        type: 'iframe',
        src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          trimmed
        )}&show_text=false&width=734`,
        openUrl: trimmed,
        platform: 'Facebook',
      };
    }

    // 5. Video directo (.mp4, .webm, .ogg)
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname)) {
      return {
        type: 'video',
        src: trimmed,
        openUrl: trimmed,
        platform: 'Video',
      };
    }
  } catch {
    // fallback abajo
  }

  return {
    type: 'link',
    src: trimmed,
    openUrl: trimmed,
    platform: 'Enlace externo',
  };
}
