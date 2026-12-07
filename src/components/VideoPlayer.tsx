import React from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { getVideoEmbedInfo } from '../lib/drive';

interface VideoPlayerProps {
  url: string;
  title: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, title }) => {
  const info = getVideoEmbedInfo(url);

  if (info.type === 'video') {
    return (
      <div className="aspect-video w-full bg-black">
        <video src={info.src} controls className="w-full h-full" />
      </div>
    );
  }

  if (info.type === 'link') {
    return (
      <div className="aspect-video w-full bg-[#1c1d1d] text-white flex flex-col items-center justify-center p-6 text-center gap-3">
        <PlayCircle className="w-12 h-12 text-[#bf1619]" />
        <p className="text-sm font-bold">Video disponible en {info.platform}</p>
        <a
          href={info.openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#bf1619] hover:bg-[#9c1114] text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors"
        >
          Ver video en {info.platform} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="aspect-video w-full bg-black">
      <iframe
        src={info.src}
        title={title}
        className="w-full h-full border-0"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
};
