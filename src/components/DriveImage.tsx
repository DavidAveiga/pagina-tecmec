import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getDriveImageFallbackUrl, getDriveImageUrl } from '../lib/drive';

interface DriveImageProps {
  url: string;
  alt: string;
  className?: string;
  width?: number;
}

export const DriveImage: React.FC<DriveImageProps> = ({
  url,
  alt,
  className = 'w-full h-full object-cover',
  width = 1600,
}) => {
  const [attempt, setAttempt] = useState<0 | 1 | 2>(0);

  if (attempt === 2 || !url.trim()) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#1c1d1d]/10 text-[#1c1d1d]/60 p-4 text-center">
        <ImageOff className="w-8 h-8 mb-2 text-[#bf1619]" />
        <span className="text-xs font-medium">
          No se pudo cargar la imagen. Verifica que el enlace sea público.
        </span>
      </div>
    );
  }

  const src = attempt === 0 ? getDriveImageUrl(url, width) : getDriveImageFallbackUrl(url);

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setAttempt((prev) => (prev === 0 ? 1 : 2))}
    />
  );
};
