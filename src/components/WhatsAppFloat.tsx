import React, { useEffect, useRef, useState } from 'react';
import { SOCIAL_LINKS } from '../data/tecmecData';
import { FacebookIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

export const WhatsAppFloat: React.FC = () => {
  const floatRef = useRef<HTMLDivElement | null>(null);
  const [dockProgress, setDockProgress] = useState(0);
  const [glideStyle, setGlideStyle] = useState({ dx: 0, dy: 0, scale: 1 });

  useEffect(() => {
    const updatePosition = () => {
      const dockEl = document.getElementById('footer-social-dock');
      const floatEl = floatRef.current;
      if (!dockEl || !floatEl) return;

      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1280;
      const dockRect = dockEl.getBoundingClientRect();

      const startTop = vh;
      const endTop = vh - 96;
      const atPageBottom =
        window.scrollY + vh >= document.documentElement.scrollHeight - 16;

      let t = (startTop - dockRect.top) / Math.max(1, startTop - endTop);
      if (atPageBottom && dockRect.top < vh) {
        t = 1;
      }
      t = Math.min(1, Math.max(0, t));

      dockEl.dataset.docked = t >= 0.995 ? 'true' : 'false';

      const floatW = floatEl.offsetWidth || 152;
      const floatH = floatEl.offsetHeight || 44;
      const baseCenterX = vw - 20 - floatW / 2;
      const baseCenterY = vh - 20 - floatH / 2;

      const dockCenterX = dockRect.left + dockRect.width / 2;
      const dockCenterY = dockRect.top + dockRect.height / 2;

      const targetScale = dockRect.height > 0 ? dockRect.height / floatH : 36 / 44;

      setDockProgress(t);
      setGlideStyle({
        dx: t * (dockCenterX - baseCenterX),
        dy: t * (dockCenterY - baseCenterY),
        scale: 1 - t * (1 - targetScale),
      });
    };

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updatePosition();
      });
    };

    updatePosition();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      const dockEl = document.getElementById('footer-social-dock');
      if (dockEl) dockEl.dataset.docked = 'true';
    };
  }, []);

  const isDocked = dockProgress >= 0.995;

  const renderIcon = (type: string) => {
    switch (type) {
      case 'instagram':
        return <InstagramIcon className="w-5 h-5" />;
      case 'facebook':
        return <FacebookIcon className="w-5 h-5" />;
      case 'tiktok':
        return <TikTokIcon className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getHoverClass = (type: string) => {
    switch (type) {
      case 'instagram':
        return 'hover:bg-gradient-to-tr hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737]';
      case 'facebook':
        return 'hover:bg-[#1877F2]';
      case 'tiktok':
        return 'hover:bg-black';
      default:
        return 'hover:bg-[#bf1619]';
    }
  };

  return (
    <div
      ref={floatRef}
      style={{
        transform: `translate3d(${glideStyle.dx}px, ${glideStyle.dy}px, 0) scale(${glideStyle.scale})`,
        opacity: isDocked ? 0 : 1,
      }}
      className={`fixed bottom-5 right-5 z-40 flex items-center gap-2.5 will-change-transform ${
        isDocked ? 'pointer-events-none' : ''
      }`}
      aria-label="Redes sociales TEC-MEC H.R."
      aria-hidden={isDocked}
    >
      {SOCIAL_LINKS.map((social) => (
        <a
          key={social.id}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isDocked ? -1 : 0}
          aria-label={`${social.label} ${social.displayValue}`}
          title={`${social.label}: ${social.displayValue}`}
          className={`w-11 h-11 rounded-full bg-[#1c1d1d] text-white flex items-center justify-center shadow-2xl border border-white/20 transition-all duration-200 hover:scale-110 ${getHoverClass(
            social.type
          )}`}
        >
          {renderIcon(social.type)}
        </a>
      ))}
    </div>
  );
};
