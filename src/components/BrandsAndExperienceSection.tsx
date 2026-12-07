import React, { useEffect, useRef, useState } from 'react';
import { Building2, CheckCircle2, ChevronDown, Cpu, Info, Wrench } from 'lucide-react';
import {
  CONTROL_BRAND_ITEMS,
  ENGINE_BRAND_ITEMS,
} from '../data/tecmecData';
import type { ExperienciaItem } from '../lib/cmsService';

interface BrandsAndExperienceSectionProps {
  experienceItems: ExperienciaItem[];
}

export const BrandsAndExperienceSection: React.FC<BrandsAndExperienceSectionProps> = ({
  experienceItems,
}) => {
  const [showAllInstalaciones, setShowAllInstalaciones] = useState(false);
  const [showAllExperiencia, setShowAllExperiencia] = useState(false);
  const expRef = useRef<HTMLElement | null>(null);
  const [expVisible, setExpVisible] = useState(true);

  useEffect(() => {
    const el = expRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setExpVisible(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const instalaciones = experienceItems.filter((i) => i.tipo === 'instalacion');
  const experiencias = experienceItems.filter((i) => i.tipo === 'experiencia');

  const visibleInstalaciones = showAllInstalaciones
    ? instalaciones
    : instalaciones.slice(0, 1);

  const visibleExperiencias = showAllExperiencia
    ? experiencias
    : experiencias.slice(0, 1);

  return (
    <>
      {/* Marcas con cintas infinitas de extremo a extremo, solo logos sin cajas ni nombres */}
      <section id="marcas" className="py-16 bg-white border-t border-black/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center">
          <h2 className="font-title text-3xl sm:text-4xl font-extrabold text-[#1c1d1d]">
            Experiencia Multimarca
          </h2>
        </div>

        <div className="w-full space-y-10">
          {/* Cinta 1: Motores y grupos electrógenos */}
          <div className="w-full py-4 border-y border-black/5 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-center justify-center gap-2.5 text-center">
              <div className="w-8 h-8 rounded-lg bg-[#1c1d1d] text-white flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#1c1d1d]">
                Motores y grupos electrógenos
              </h3>
            </div>

            <div className="w-full overflow-hidden">
              <div className="marquee-ltr">
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1}
                    className="flex items-center gap-10 sm:gap-20 pr-10 sm:pr-20 py-2 shrink-0"
                  >
                    {ENGINE_BRAND_ITEMS.map((brand, idx) =>
                      brand.logo ? (
                        <div
                          key={`${dup}-${brand.name}-${idx}`}
                          className="h-12 sm:h-16 min-w-[96px] sm:min-w-[120px] flex items-center justify-center shrink-0"
                        >
                          <img
                            src={encodeURI(brand.logo)}
                            alt={brand.name}
                            title={brand.name}
                            loading="eager"
                            className="max-h-full w-auto max-w-[140px] sm:max-w-[180px] object-contain block transition-transform duration-300 hover:scale-110"
                          />
                        </div>
                      ) : null
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cinta 2: Sistemas de control y automatización */}
          <div className="w-full py-4 border-b border-black/5 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-center justify-center gap-2.5 text-center">
              <div className="w-8 h-8 rounded-lg bg-[#bf1619] text-white flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#1c1d1d]">
                Sistemas de control y automatización
              </h3>
            </div>

            <div className="w-full overflow-hidden">
              <div className="marquee-rtl">
                {[0, 1].map((dup) => {
                  const logosOnly = CONTROL_BRAND_ITEMS.filter((b) => Boolean(b.logo));
                  const repeated = [...logosOnly, ...logosOnly];
                  return (
                    <div
                      key={dup}
                      aria-hidden={dup === 1}
                      className="flex items-center gap-12 sm:gap-24 pr-12 sm:pr-24 py-2 shrink-0"
                    >
                      {repeated.map((brand, idx) => (
                        <div
                          key={`${dup}-${brand.name}-${idx}`}
                          className="h-12 sm:h-16 min-w-[96px] sm:min-w-[120px] flex items-center justify-center shrink-0"
                        >
                          <img
                            src={encodeURI(brand.logo!)}
                            alt={brand.name}
                            title={brand.name}
                            loading="eager"
                            className="max-h-full w-auto max-w-[140px] sm:max-w-[200px] object-contain block transition-transform duration-300 hover:scale-110"
                          />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <p className="flex items-start gap-2 text-xs text-[#1c1d1d]/70 justify-center text-center leading-relaxed">
            <Info className="w-4 h-4 text-[#bf1619] shrink-0 mt-0.5" />
            <span>
              Las marcas indicadas corresponden a equipos y sistemas con los que contamos con
              experiencia técnica.
              <br />
              Su mención no implica representación oficial de los fabricantes.
            </span>
          </p>
        </div>
      </section>

      {/* Proyectos y Experiencia (marco fondo oscuro + animaciones direccionales continuas) */}
      <section
        id="experiencia"
        ref={expRef}
        className="py-16 sm:py-20 bg-[#bf1619] text-white overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`text-center max-w-2xl mx-auto mb-12 transition-all duration-[1500ms] ease-out ${
              expVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-14'
            }`}
          >
            <div className="inline-block bg-[#1c1d1d] px-8 sm:px-12 py-3.5 sm:py-4 border border-white/20 shadow-xl">
              <h2 className="font-title text-3xl sm:text-4xl font-extrabold text-white">
                Proyectos y Experiencia
              </h2>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 border-y border-white/25 divide-y lg:divide-y-0 lg:divide-x divide-white/25">
            {/* Lado izquierdo: Proyectos Destacados (izquierda -> derecha) */}
            <div
              onClick={() => setShowAllInstalaciones((prev) => !prev)}
              className={`lg:col-span-5 py-8 px-4 sm:px-6 lg:pr-8 cursor-pointer group hover:bg-[#1c1d1d] transition-[transform,opacity,background-color] duration-[1500ms] ease-out ${
                expVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-24'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-white group-hover:text-[#bf1619] transition-colors" />
                  Proyectos Destacados
                </h3>
                <ChevronDown
                  className={`w-5 h-5 text-white group-hover:text-[#bf1619] transition-all duration-200 ${
                    showAllInstalaciones ? 'rotate-180' : ''
                  }`}
                />
              </div>

              <ul className="divide-y divide-white/20">
                {visibleInstalaciones.map((client) => (
                  <li
                    key={client.id}
                    className="py-3.5 text-base font-bold text-white flex items-start gap-3"
                  >
                    <span className="w-2 h-2 rounded-full bg-white group-hover:bg-[#bf1619] shrink-0 mt-2 transition-colors" />
                    <span>{client.texto}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Lado derecho: Experiencia técnica destacada (derecha -> izquierda) */}
            <div
              onClick={() => setShowAllExperiencia((prev) => !prev)}
              className={`lg:col-span-7 py-8 px-4 sm:px-6 lg:pl-8 cursor-pointer group hover:bg-[#1c1d1d] transition-[transform,opacity,background-color] duration-[1500ms] ease-out ${
                expVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-24'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Experiencia técnica destacada
                </h3>
                <ChevronDown
                  className={`w-5 h-5 text-white group-hover:text-[#bf1619] transition-all duration-200 ${
                    showAllExperiencia ? 'rotate-180' : ''
                  }`}
                />
              </div>

              <ul
                className={`grid gap-x-8 divide-y divide-white/20 ${
                  showAllExperiencia ? 'sm:grid-cols-2 sm:divide-y-0 sm:gap-y-4' : ''
                }`}
              >
                {visibleExperiencias.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 sm:py-2 flex items-start gap-3 text-base font-semibold text-white"
                  >
                    <CheckCircle2 className="w-5 h-5 text-white group-hover:text-[#bf1619] shrink-0 mt-0.5 transition-colors" />
                    <span>{item.texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
