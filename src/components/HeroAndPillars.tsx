import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CONTACTS, PILLARS } from '../data/tecmecData';
import { WhatsAppIcon } from './SocialIcons';

const HERO_SECTORS = [
  'Centros comerciales',
  'Industrias',
  'Edificios',
  'Empresas',
  'Residencias',
];

interface HeroAndPillarsProps {
  onSelectPillar?: (categoryTitle: string) => void;
}

export const HeroAndPillars: React.FC<HeroAndPillarsProps> = () => {
  const whatsapp = CONTACTS.find((c) => c.id === 'whatsapp')!;
  const heroRef = useRef<HTMLDivElement | null>(null);
  const pillarsRef = useRef<HTMLDivElement | null>(null);

  const [heroVisible, setHeroVisible] = useState(false);
  const [pillarsVisible, setPillarsVisible] = useState(false);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const pillarsEl = pillarsRef.current;
    if (!pillarsEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setPillarsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(pillarsEl);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="inicio" className="relative bg-white overflow-x-clip">
      {/* Hero Banner con diseño de 3 columnas: indicadores/botones | logo/eslogan | sectores */}
      <div ref={heroRef} className="relative overflow-hidden bg-[#1c1d1d] text-white">
        <img
          src="/images/hero-techportada.jpg"
          alt="Tecnología y mantenimiento de grupos electrógenos TEC-MEC H.R."
          className={`absolute inset-0 z-0 w-full h-full object-cover object-center opacity-50 transition-transform duration-1000 ease-out ${
            heroVisible ? 'scale-105' : 'scale-110'
          }`}
        />
        <div
          className="absolute inset-0 z-0"
          style={{
            background:
              'linear-gradient(126deg, rgba(191, 22, 25, 0.96) 0%, rgba(191, 22, 25, 0.88) 34%, rgba(38, 13, 14, 0.90) 48%, rgba(14, 15, 16, 0.95) 62%, rgba(10, 11, 12, 0.97) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Columna izquierda: +10 / +15 + Botones outline */}
            <div
              className={`lg:col-span-3 space-y-3.5 max-w-xs mx-auto w-full transition-all duration-[1500ms] ease-out ${
                heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-16'
              }`}
            >
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#121314]/95 px-3 py-4 text-center shadow-lg border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:border-[#bf1619] hover:bg-black hover:shadow-2xl select-none">
                  <p className="text-2xl sm:text-3xl font-black text-white font-heading">+10</p>
                  <p className="mt-1 text-[10px] text-white/90 font-semibold leading-tight">
                    Servicios Especializados
                  </p>
                </div>
                <div className="bg-[#121314]/95 px-3 py-4 text-center shadow-lg border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:border-[#bf1619] hover:bg-black hover:shadow-2xl select-none">
                  <p className="text-2xl sm:text-3xl font-black text-white font-heading">+15</p>
                  <p className="mt-1 text-[10px] text-white/90 font-semibold leading-tight">
                    Marcas especializadas
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href="#servicios"
                  className="w-full border border-white/80 hover:bg-white/15 rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Descubrir Servicios</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full border border-white/80 hover:bg-white/15 rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Contactar WhatsApp</span>
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                </a>
              </div>
            </div>

            {/* Columna central: Logo grande + eslogan centrado debajo */}
            <div className="lg:col-span-6 flex flex-col items-center text-center space-y-4">
              <h1 className="sr-only">
                TEC-MEC H.R. — Mantenimiento de generadores eléctricos, grupos electrógenos y reacondicionamiento de motores en Quito y Ecuador
              </h1>
              <div
                className={`w-full flex justify-center transition-all duration-[1500ms] ease-out ${
                  heroVisible
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 -translate-y-12 scale-95'
                }`}
              >
                <img
                  src="/LOGO_CLARO.svg"
                  alt="TEC-MEC H.R. — Mantenimiento de generadores y reacondicionamiento de motores"
                  className="w-full max-w-[380px] sm:max-w-[500px] lg:max-w-[540px] h-auto drop-shadow-[0_12px_28px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-out hover:scale-105 hover:-translate-y-1"
                />
              </div>

              <p
                className={`text-sm sm:text-lg font-semibold text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] transition-all duration-[1500ms] delay-300 ease-out ${
                  heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                Soluciones eléctricas de alto rendimiento.
                <br />
                Mantenimiento y reacondicionamiento de motores
              </p>
            </div>

            {/* Columna derecha: Lista de sectores */}
            <div
              className={`lg:col-span-3 max-w-xs mx-auto w-full transition-all duration-[1500ms] delay-300 ease-out ${
                heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-16'
              }`}
            >
              <ul className="divide-y divide-white/30 text-center">
                {HERO_SECTORS.map((sector) => (
                  <li
                    key={sector}
                    className="py-3 text-sm sm:text-base font-bold text-white tracking-wide drop-shadow-xs transition-all duration-200 hover:bg-white/10 hover:tracking-wider hover:text-[#bf1619] select-none"
                  >
                    {sector}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Bloques arquitectónicos de extremo a extremo con aparición escalonada de abajo hacia arriba */}
      <div ref={pillarsRef} className="w-full border-b border-black/10 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/10">
          {PILLARS.map((pillar, idx) => (
            <div
              key={pillar.number}
              style={{ transitionDelay: `${idx * 250}ms` }}
              className={`transition-all duration-[1500ms] ease-out ${
                pillarsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-14'
              }`}
            >
              <article className="group h-full text-left flex flex-col transition-all duration-300 hover:bg-[#f7f7f8] hover:-translate-y-1">
                {/* Imagen superior con título sobrepuesto */}
                <div className="relative h-48 w-full overflow-hidden bg-[#1c1d1d]">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300 group-hover:opacity-90"
                    aria-hidden="true"
                  />
                  <h2 className="font-heading absolute bottom-4 left-5 right-5 text-base sm:text-lg font-extrabold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-snug transition-transform duration-300 group-hover:translate-x-1">
                    {pillar.title}
                  </h2>
                </div>

                {/* Descripción abierta debajo */}
                <div className="px-6 py-6 flex-1">
                  <p className="text-sm text-[#1c1d1d]/80 leading-relaxed transition-colors duration-300 group-hover:text-[#1c1d1d]">
                    {pillar.description}
                  </p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
