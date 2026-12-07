import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  MapPin,
  PlayCircle,
  Wrench,
  X,
} from 'lucide-react';
import { getDriveOpenUrl } from '../lib/drive';
import { isSupabaseConfigured, type Trabajo } from '../lib/supabase';
import { DriveImage } from './DriveImage';
import { VideoPlayer } from './VideoPlayer';

interface TrabajosSectionProps {
  trabajos: Trabajo[];
  loading: boolean;
  errorMsg: string | null;
  externalSelectedTrabajo?: Trabajo | null;
  onClearExternalSelection?: () => void;
}

export const TrabajosSection: React.FC<TrabajosSectionProps> = ({
  trabajos,
  loading,
  errorMsg,
  externalSelectedTrabajo,
  onClearExternalSelection,
}) => {
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activeTrabajo, setActiveTrabajo] = useState<Trabajo | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const prevJoinedRef = useRef(false);
  const [sectionVisible, setSectionVisible] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(1);
  const [sweepKey, setSweepKey] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const el = bannerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.94;
      const endY = vh * 0.44;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      setScrollProgress(Math.min(1, Math.max(0, raw)));
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateScrollProgress();
      });
    };

    updateScrollProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (scrollProgress >= 0.995 && !prevJoinedRef.current) {
      prevJoinedRef.current = true;
      setSweepKey((prev) => prev + 1);
    } else if (scrollProgress < 0.85) {
      prevJoinedRef.current = false;
    }
  }, [scrollProgress]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setSectionVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (externalSelectedTrabajo) {
      setShowAll(true);
      setActiveTrabajo(externalSelectedTrabajo);
      setActivePhotoIndex(0);
      onClearExternalSelection?.();
    }
  }, [externalSelectedTrabajo, onClearExternalSelection]);

  // Cambio automático cada 4 segundos en el trabajo central
  useEffect(() => {
    if (trabajos.length <= 1 || showAll || paused || activeTrabajo) return;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % trabajos.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [trabajos.length, showAll, paused, activeTrabajo]);

  useEffect(() => {
    if (spotlightIdx >= trabajos.length) {
      setSpotlightIdx(0);
    }
  }, [trabajos.length, spotlightIdx]);

  const openModal = (trabajo: Trabajo) => {
    setActiveTrabajo(trabajo);
    setActivePhotoIndex(0);
  };

  const nextPhoto = () => {
    if (!activeTrabajo || activeTrabajo.fotos.length <= 1) return;
    setActivePhotoIndex((prev) => (prev + 1) % activeTrabajo.fotos.length);
  };

  const prevPhoto = () => {
    if (!activeTrabajo || activeTrabajo.fotos.length <= 1) return;
    setActivePhotoIndex(
      (prev) => (prev - 1 + activeTrabajo.fotos.length) % activeTrabajo.fotos.length
    );
  };

  const currentSpotlight = trabajos[spotlightIdx];

  const slideOffsetVw = (1 - scrollProgress) * 36;
  const wordOpacity = 0.25 + scrollProgress * 0.75;

  return (
    <section id="trabajos" className="pb-16 sm:pb-20 bg-white overflow-x-clip scroll-mt-20">
      {/* Cinta oscura de ancho completo con palabras que se unen con el scroll */}
      <div
        ref={bannerRef}
        className="relative w-full bg-[#1c1d1d] border-y border-white/10 py-7 sm:py-9 mb-12 sm:mb-14 overflow-hidden select-none"
      >
        {sweepKey > 0 && (
          <div key={sweepKey} aria-hidden="true" className="animate-red-light-sweep z-20" />
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1 font-title text-xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-wider text-white text-center">
            <span
              className="inline-block will-change-transform"
              style={{
                transform: `translate3d(-${slideOffsetVw}vw, 0, 0)`,
                opacity: wordOpacity,
              }}
            >
              TRABAJOS
            </span>
            <span
              className="inline-block will-change-transform"
              style={{
                transform: `translate3d(${slideOffsetVw}vw, 0, 0)`,
                opacity: wordOpacity,
              }}
            >
              REALIZADOS
            </span>
          </h2>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Wrapper sin transform para observar correctamente + animación de abajo hacia arriba adentro */}
        <div ref={contentRef}>
        <div
          className={`transition-all duration-[1500ms] ease-out ${
            sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
          }`}
        >
        {loading ? (
          <div className="max-w-2xl mx-auto h-80 bg-[#f7f7f8] animate-pulse" />
        ) : !isSupabaseConfigured ? (
          <div className="border-y border-black/10 py-10 text-center max-w-2xl mx-auto">
            <Wrench className="w-9 h-9 text-[#bf1619] mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-[#1c1d1d]">
              Galería lista para conectarse con Supabase
            </h3>
            <p className="mt-2 text-sm text-[#1c1d1d]/75">
              Publica tus trabajos desde el Panel Administrador para visualizarlos aquí.
            </p>
          </div>
        ) : errorMsg ? (
          <div className="border-l-4 border-[#bf1619] pl-4 py-3 max-w-xl mx-auto">
            <p className="text-sm font-semibold text-[#bf1619]">{errorMsg}</p>
          </div>
        ) : trabajos.length === 0 ? (
          <div className="border-y border-black/10 py-10 text-center max-w-xl mx-auto">
            <ImageIcon className="w-9 h-9 text-[#bf1619] mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-[#1c1d1d]">
              Aún no hay trabajos publicados
            </h3>
            <p className="mt-1.5 text-sm text-[#1c1d1d]/70">
              Próximamente el administrador cargará evidencias fotográficas, videos e informes de
              trabajos realizados.
            </p>
          </div>
        ) : !showAll && currentSpotlight ? (
          /* Vista destacada central rotando cada 4 segundos (estilo editorial amplio, sin galleta) */
          <div
            className="max-w-4xl mx-auto"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <article
              key={currentSpotlight.id}
              onClick={() => setShowAll(true)}
              className="animate-popup group border-y border-black/15 cursor-pointer"
            >
              <div className="grid md:grid-cols-12 items-stretch">
                <div className="md:col-span-7 relative h-72 sm:h-80 bg-[#1c1d1d] overflow-hidden">
                  {currentSpotlight.fotos[0]?.url ? (
                    <DriveImage
                      url={currentSpotlight.fotos[0].url}
                      alt={currentSpotlight.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white/85 bg-gradient-to-br from-[#1c1d1d] to-[#bf1619]/80">
                      <PlayCircle className="w-14 h-14 mb-2" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Trabajo Realizado
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {currentSpotlight.fotos.length > 0 && (
                      <span className="inline-flex items-center gap-1 bg-black/75 text-white text-xs font-semibold px-2.5 py-1">
                        <ImageIcon className="w-3.5 h-3.5" />
                        {currentSpotlight.fotos.length}
                      </span>
                    )}
                    {currentSpotlight.videos.length > 0 && (
                      <span className="inline-flex items-center gap-1 bg-black/75 text-white text-xs font-semibold px-2.5 py-1">
                        <Film className="w-3.5 h-3.5" />
                        {currentSpotlight.videos.length}
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#f7f7f8]">
                  <div className="space-y-3">
                    {currentSpotlight.ubicacion && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#bf1619]">
                        <MapPin className="w-3.5 h-3.5" />
                        {currentSpotlight.ubicacion}
                      </span>
                    )}
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#1c1d1d] leading-snug">
                      {currentSpotlight.titulo}
                    </h3>
                    <p className="text-sm text-[#1c1d1d]/75 line-clamp-4 leading-relaxed">
                      {currentSpotlight.descripcion}
                    </p>
                  </div>

                  <div className="pt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(currentSpotlight);
                      }}
                      className="px-4 py-2.5 bg-[#1c1d1d] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Ver detalle
                    </button>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#bf1619] text-white text-xs font-bold">
                      <Layers className="w-3.5 h-3.5" />
                      Ver todos ({trabajos.length})
                    </span>
                  </div>
                </div>
              </div>
            </article>

            {trabajos.length > 1 && (
              <div className="mt-5 flex items-center justify-center gap-2">
                {trabajos.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={`Ver trabajo ${i + 1}`}
                    onClick={() => setSpotlightIdx(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === spotlightIdx ? 'w-8 bg-[#bf1619]' : 'w-2 bg-black/20 hover:bg-black/40'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Todos los trabajos desplegados al dar clic */
          <div className="space-y-6 animate-slide-down">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAll(false)}
                className="text-xs font-bold px-4 py-2 bg-[#1c1d1d] text-white hover:bg-[#bf1619] transition-colors cursor-pointer"
              >
                Volver a vista destacada
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {trabajos.map((trabajo) => {
                const coverPhoto = trabajo.fotos[0]?.url;
                const hasVideo = trabajo.videos.length > 0;

                return (
                  <article
                    key={trabajo.id}
                    onClick={() => openModal(trabajo)}
                    className="group border-b border-black/15 pb-5 flex flex-col cursor-pointer"
                  >
                    <div className="relative h-56 bg-[#1c1d1d] overflow-hidden mb-4">
                      {coverPhoto ? (
                        <DriveImage
                          url={coverPhoto}
                          alt={trabajo.titulo}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-white/80 bg-gradient-to-br from-[#1c1d1d] to-[#bf1619]/80">
                          <PlayCircle className="w-12 h-12 mb-2" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            {hasVideo ? 'Trabajo con video' : 'Informe técnico'}
                          </span>
                        </div>
                      )}

                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        {trabajo.fotos.length > 0 && (
                          <span className="inline-flex items-center gap-1 bg-black/75 text-white text-[11px] font-semibold px-2 py-1">
                            <ImageIcon className="w-3 h-3" />
                            {trabajo.fotos.length}
                          </span>
                        )}
                        {trabajo.videos.length > 0 && (
                          <span className="inline-flex items-center gap-1 bg-black/75 text-white text-[11px] font-semibold px-2 py-1">
                            <Film className="w-3 h-3" />
                            {trabajo.videos.length}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        {trabajo.ubicacion && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#1c1d1d]/60 mb-1">
                            <MapPin className="w-3.5 h-3.5 text-[#bf1619]" />
                            {trabajo.ubicacion}
                          </span>
                        )}
                        <h3 className="text-lg font-extrabold text-[#1c1d1d] group-hover:text-[#bf1619] transition-colors line-clamp-2">
                          {trabajo.titulo}
                        </h3>
                        <p className="mt-2 text-sm text-[#1c1d1d]/75 line-clamp-3 leading-relaxed">
                          {trabajo.descripcion}
                        </p>
                      </div>

                      <div className="mt-4 text-xs font-bold text-[#bf1619]">
                        Ver fotos, videos e información →
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
        </div>
        </div>
      </div>

      {/* Modal Pop-Up del trabajo */}
      {activeTrabajo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveTrabajo(null)}
        >
          <div
            className="animate-popup bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1c1d1d] text-white px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold">{activeTrabajo.titulo}</h3>
                {activeTrabajo.ubicacion && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-white/75">
                    <MapPin className="w-3.5 h-3.5 text-[#bf1619]" />
                    <span>{activeTrabajo.ubicacion}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveTrabajo(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#bf1619] text-white transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="border-l-4 border-[#bf1619] pl-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#bf1619] mb-1.5">
                  Detalle del trabajo realizado
                </h4>
                <p className="text-sm sm:text-base text-[#1c1d1d]/90 whitespace-pre-line leading-relaxed">
                  {activeTrabajo.descripcion}
                </p>
              </div>

              {activeTrabajo.fotos.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-extrabold uppercase tracking-wide text-[#1c1d1d] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#bf1619]" />
                    Galería ({activePhotoIndex + 1} / {activeTrabajo.fotos.length})
                  </h4>

                  <div className="relative overflow-hidden bg-[#1c1d1d] aspect-video">
                    <DriveImage
                      url={activeTrabajo.fotos[activePhotoIndex]?.url ?? ''}
                      alt={activeTrabajo.fotos[activePhotoIndex]?.caption || activeTrabajo.titulo}
                      className="w-full h-full object-contain"
                    />

                    {activeTrabajo.fotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={prevPhoto}
                          aria-label="Foto anterior"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass text-white hover:bg-[#bf1619] flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={nextPhoto}
                          aria-label="Siguiente foto"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass text-white hover:bg-[#bf1619] flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {activeTrabajo.fotos[activePhotoIndex]?.caption && (
                    <p className="text-xs text-[#1c1d1d]/75 italic">
                      {activeTrabajo.fotos[activePhotoIndex].caption}
                    </p>
                  )}

                  {activeTrabajo.fotos.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {activeTrabajo.fotos.map((foto, idx) => (
                        <button
                          key={`${foto.url}-${idx}`}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`w-20 h-14 overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            idx === activePhotoIndex
                              ? 'border-[#bf1619]'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          <DriveImage url={foto.url} alt={`Miniatura ${idx + 1}`} width={400} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTrabajo.videos.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-extrabold uppercase tracking-wide text-[#1c1d1d] flex items-center gap-2">
                    <Film className="w-4 h-4 text-[#bf1619]" />
                    Videos del Trabajo ({activeTrabajo.videos.length})
                  </h4>

                  <div className="grid gap-4">
                    {activeTrabajo.videos.map((video, idx) => (
                      <div
                        key={`${video.url}-${idx}`}
                        className="overflow-hidden border border-black/10 bg-[#1c1d1d]"
                      >
                        <VideoPlayer
                          url={video.url}
                          title={video.caption || `Video ${idx + 1} - ${activeTrabajo.titulo}`}
                        />
                        <div className="bg-[#f7f7f8] px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1c1d1d]/80">
                            {video.caption || `Video ${idx + 1}`}
                          </span>
                          <a
                            href={getDriveOpenUrl(video.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#bf1619] hover:underline shrink-0"
                          >
                            Abrir video <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
