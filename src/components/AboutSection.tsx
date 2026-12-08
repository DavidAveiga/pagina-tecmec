import React, { useEffect, useRef, useState } from 'react';
import { Eye, Target } from 'lucide-react';
import { COMPANY_INFO, CONTROL_BRANDS, ENGINE_BRANDS, SERVICES } from '../data/tecmecData';

interface AboutSectionProps {
  activeTab: 'mision' | 'vision';
  onChangeTab: (tab: 'mision' | 'vision') => void;
}

const COVERAGE_WHEEL = [
  'Guayaquil',
  'Cuenca',
  'Quito',
  'Ibarra',
  'Napo',
  'Manta',
  'Ambato',
  'Loja',
  'Ecuador',
];

export const AboutSection: React.FC<AboutSectionProps> = ({ activeTab, onChangeTab }) => {
  const aboutBodyRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);

  const [armsProgress, setArmsProgress] = useState(0);
  const [scrollSpin, setScrollSpin] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [count11, setCount11] = useState(0);
  const [count15, setCount15] = useState(0);
  const [count7, setCount7] = useState(0);
  const [countryIndex, setCountryIndex] = useState(0);

  // Progreso gradual de las manos mientras se hace scroll (caída diagonal hacia el centro/abajo)
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      if (!aboutBodyRef.current) return;
      const rect = aboutBodyRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.96 - rect.top) / (vh * 0.78);
      const clamped = Math.max(0, Math.min(1, raw));
      setArmsProgress(clamped);
      setScrollSpin(Math.max(0, raw));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Disparo cada vez que el usuario pasa por el apartado de continuidad operativa
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setStatsVisible(true);
        } else {
          setStatsVisible(false);
          setCount11(0);
          setCount15(0);
          setCount7(0);
          setCountryIndex(0);
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Conteo rápido 11, 15, +10 y ruleta de ciudades de Ecuador hasta Ecuador
  useEffect(() => {
    if (!statsVisible) return;

    const total11 = SERVICES.length || 11;
    const total15 = ENGINE_BRANDS.length + CONTROL_BRANDS.length || 15;
    const total7 = 10;

    const duration = 2000;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setCount11(Math.round(ease * total11));
      setCount15(Math.round(ease * total15));
      setCount7(Math.round(ease * total7));

      const wheelIdx = Math.min(
        COVERAGE_WHEEL.length - 1,
        Math.floor(t * (COVERAGE_WHEEL.length - 0.01))
      );
      setCountryIndex(wheelIdx);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setCount11(total11);
        setCount15(total15);
        setCount7(total7);
        setCountryIndex(COVERAGE_WHEEL.length - 1);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [statsVisible]);

  // Progresión bidireccional de los engranajes: uno desde la izquierda y otro desde la derecha (escala máx 1.0 para no invadir el texto)
  const easeOut = 1 - Math.pow(1 - armsProgress, 2);
  const leftX = -180 * (1 - easeOut);
  const rightX = 180 * (1 - easeOut);
  const gearScale = 0.65 + 0.35 * easeOut;

  return (
    <section id="nosotros" className="bg-white overflow-hidden">
      {/* Contenedor unificado (barra negra + contenido blanco) */}
      <div ref={aboutBodyRef} className="relative overflow-hidden">
        {/* Encabezado negro full-width */}
        <div className="bg-[#1c1d1d] text-white py-7 sm:py-9 px-4 text-center relative z-10">
          <div className="max-w-5xl mx-auto flex flex-col items-center gap-2">
            <h2 className="font-title text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold uppercase tracking-wider text-white">
              Soluciones Confiables
            </h2>
            <div className="inline-block bg-[#bf1619] px-5 sm:px-8 py-1.5">
              <p className="font-title text-sm sm:text-xl lg:text-2xl font-extrabold uppercase tracking-wider text-white">
                Para tu respaldo energético
              </p>
            </div>
          </div>
        </div>

        {/* Cuerpo ¿Quiénes Somos? con grilla de 3 columnas para evitar que los engranajes tapen el texto en cualquier tamaño */}
        <div className="relative z-20 py-10 sm:py-14">
          <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,520px)_1fr] xl:grid-cols-[1fr_minmax(0,640px)_1fr] 2xl:grid-cols-[1fr_minmax(0,720px)_1fr] items-center gap-4 xl:gap-6">
            {/* Lateral izquierdo: 3 engranajes en su propia columna sin invadir el texto central */}
            <div className="hidden lg:flex items-center justify-end pr-2 xl:pr-4 overflow-visible">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none relative w-[145%] max-w-[620px] aspect-square shrink-0"
                style={{
                  transform: `translate3d(${leftX}px, 0, 0) scale(${gearScale})`,
                  transformOrigin: 'right center',
                  opacity: easeOut,
                  transition: 'transform 60ms linear, opacity 60ms linear',
                }}
              >
                {/* Engranaje 1: Grande negro arriba-izquierda */}
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-0 left-0 w-[58%] h-auto"
                  style={{
                    transform: `rotate(${scrollSpin * 180}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
                {/* Engranaje 2: Mediano rojo medio-derecha */}
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-[25%] left-[50%] w-[44%] h-auto"
                  style={{
                    transform: `rotate(${-scrollSpin * 250}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
                {/* Engranaje 3: Pequeño negro abajo */}
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-[54%] left-[25%] w-[33%] h-auto"
                  style={{
                    transform: `rotate(${scrollSpin * 340}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
              </div>
            </div>

            <div className="relative z-30 w-full max-w-2xl lg:max-w-none mx-auto px-4 sm:px-6 lg:px-2 space-y-6">
            {/* Título principal con tipografía del sitio en una sola línea + ¿Quiénes Somos? */}
            <div className="space-y-2.5">
              <span className="inline-block text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#bf1619]">
                ¿Quiénes Somos?
              </span>
              <h3 className="font-title text-base lg:text-[11px] xl:text-[14px] 2xl:text-[16px] font-extrabold text-[#1c1d1d] border-l-4 border-[#bf1619] pl-4 lg:whitespace-nowrap">
                Ingeniería, mecánica y automatización en un solo equipo técnico
              </h3>
            </div>

            {/* Bloque central: Párrafos informativos de la empresa */}
            <div className="space-y-4 text-base sm:text-[17px] text-[#1c1d1d]/85 leading-relaxed border-t border-black/10 pt-5">
              {COMPANY_INFO.aboutParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Bloque inferior: Nuestra Misión / Nuestra Visión */}
            <div className="pt-2 border-t border-black/10 space-y-4">
              <div className="flex items-center gap-6 border-b border-black/10">
                <button
                  type="button"
                  onClick={() => onChangeTab('mision')}
                  className={`inline-flex items-center gap-2 pb-3 text-sm sm:text-base font-extrabold uppercase tracking-wide border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'mision'
                      ? 'border-[#bf1619] text-[#bf1619]'
                      : 'border-transparent text-[#1c1d1d]/55 hover:text-[#1c1d1d]'
                  }`}
                >
                  <Target className="w-4 h-4" />
                  Nuestra Misión
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTab('vision')}
                  className={`inline-flex items-center gap-2 pb-3 text-sm sm:text-base font-extrabold uppercase tracking-wide border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'vision'
                      ? 'border-[#bf1619] text-[#bf1619]'
                      : 'border-transparent text-[#1c1d1d]/55 hover:text-[#1c1d1d]'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  Nuestra Visión
                </button>
              </div>

              <p className="text-base sm:text-[17px] text-[#1c1d1d]/85 leading-relaxed border-l-2 border-[#bf1619] pl-4">
                {activeTab === 'mision' ? COMPANY_INFO.mission : COMPANY_INFO.vision}
              </p>
            </div>

            {/* Vista móvil/tablet de los 2 grupos de 3 engranajes (giran solo al scrollear) */}
            <div
              className="lg:hidden grid grid-cols-2 gap-6 pt-4 items-center justify-items-center"
              style={{
                opacity: Math.max(0.2, easeOut),
                transform: `scale(${0.7 + 0.3 * easeOut})`,
                transition: 'transform 60ms linear, opacity 60ms linear',
              }}
            >
              <div className="relative w-44 h-44">
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-0 left-0 w-[58%]"
                  style={{ transform: `rotate(${scrollSpin * 180}deg)` }}
                />
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-[25%] left-[50%] w-[44%]"
                  style={{ transform: `rotate(${-scrollSpin * 250}deg)` }}
                />
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-[54%] left-[25%] w-[33%]"
                  style={{ transform: `rotate(${scrollSpin * 340}deg)` }}
                />
              </div>

              <div className="relative w-44 h-44">
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-0 right-0 w-[58%]"
                  style={{ transform: `rotate(${-scrollSpin * 180}deg)` }}
                />
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-[25%] right-[50%] w-[44%]"
                  style={{ transform: `rotate(${scrollSpin * 250}deg)` }}
                />
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-[54%] right-[25%] w-[33%]"
                  style={{ transform: `rotate(${-scrollSpin * 340}deg)` }}
                />
              </div>
            </div>
            </div>

            {/* Lateral derecho: 3 engranajes en su propia columna sin invadir el texto central */}
            <div className="hidden lg:flex items-center justify-start pl-2 xl:pl-4 overflow-visible">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none relative w-[145%] max-w-[620px] aspect-square shrink-0"
                style={{
                  transform: `translate3d(${rightX}px, 0, 0) scale(${gearScale})`,
                  transformOrigin: 'left center',
                  opacity: easeOut,
                  transition: 'transform 60ms linear, opacity 60ms linear',
                }}
              >
                {/* Engranaje 1: Grande rojo arriba-derecha */}
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-0 right-0 w-[58%] h-auto"
                  style={{
                    transform: `rotate(${-scrollSpin * 180}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
                {/* Engranaje 2: Mediano negro medio-izquierda */}
                <img
                  src="/ENGRANAJE_NEGRO.svg"
                  alt=""
                  className="absolute top-[25%] right-[50%] w-[44%] h-auto"
                  style={{
                    transform: `rotate(${scrollSpin * 250}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
                {/* Engranaje 3: Pequeño rojo abajo */}
                <img
                  src="/ENGRANAJE_ROJO.svg"
                  alt=""
                  className="absolute top-[54%] right-[25%] w-[33%] h-auto"
                  style={{
                    transform: `rotate(${-scrollSpin * 340}deg)`,
                    transition: 'transform 60ms linear',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Franja roja: Capacidad Técnica Comprobada */}
      <div ref={statsRef} className="bg-[#bf1619] text-white py-14 sm:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`text-center max-w-2xl mx-auto mb-10 transition-all duration-[1500ms] ease-out ${
              statsVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-24'
            }`}
          >
            <h2 className="font-title text-2xl sm:text-3xl font-extrabold">
              Capacidad Técnica Comprobada
            </h2>
          </div>

          <div
            className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/25 border-y border-white/20 transition-all duration-[1500ms] delay-200 ${
              statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="py-6 px-4 text-center">
              <p className="text-3xl sm:text-5xl font-black text-white font-heading">{count11}</p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-white/90">
                Servicios Especializados
              </p>
            </div>

            <div className="py-6 px-4 text-center">
              <p className="text-3xl sm:text-5xl font-black text-white font-heading">{count15}</p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-white/90">
                Marcas Especializadas
              </p>
            </div>

            <div className="py-6 px-4 text-center">
              <p className="text-3xl sm:text-5xl font-black text-white font-heading">+{count7}</p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-white/90">
                Proyectos Claves
              </p>
            </div>

            <div className="py-6 px-4 text-center overflow-hidden">
              <p
                key={COVERAGE_WHEEL[countryIndex]}
                className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-heading transition-transform duration-150"
              >
                {COVERAGE_WHEEL[countryIndex]}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-white/90">
                Cobertura desde Quito
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
