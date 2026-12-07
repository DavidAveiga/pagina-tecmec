import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  Cpu,
  Droplets,
  Gauge,
  Package,
  Search,
  Settings,
  Sliders,
  Thermometer,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { type ServiceItem } from '../data/tecmecData';
import { isValidGoogleDriveLink } from '../lib/drive';
import { DriveImage } from './DriveImage';
import { WhatsAppIcon } from './SocialIcons';

interface ServicesSectionProps {
  services: ServiceItem[];
  highlightedCategory?: string | null;
  externalSelectedService?: ServiceItem | null;
  onClearExternalSelection?: () => void;
}

const getServiceIcon = (category: string, id: string) => {
  if (id.includes('preventivo')) return Wrench;
  if (id.includes('correctivo')) return Settings;
  if (id.includes('dializacion') || category.toLowerCase().includes('limpieza')) return Droplets;
  if (id.includes('inyeccion')) return Gauge;
  if (id.includes('tta')) return Cpu;
  if (id.includes('modulos')) return Sliders;
  if (id.includes('alternadores')) return Zap;
  if (id.includes('radiadores')) return Thermometer;
  if (id.includes('repuestos') || category.toLowerCase().includes('repuesto')) return Package;
  if (category.toLowerCase().includes('automat')) return Cpu;
  return Activity;
};

const AnimatedServiceCategory: React.FC<{
  index: number;
  children: React.ReactNode;
}> = ({ index, children }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fromLeft = index % 2 === 0;
  const hiddenTransform = fromLeft ? '-translate-x-20' : 'translate-x-20';

  return (
    <div
      ref={ref}
      className={`space-y-6 transition-all duration-[1500ms] ease-out ${
        visible ? 'opacity-100 translate-x-0' : `opacity-0 ${hiddenTransform}`
      }`}
    >
      {children}
    </div>
  );
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  highlightedCategory,
  externalSelectedService,
  onClearExternalSelection,
}) => {
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedSearchCat, setExpandedSearchCat] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (externalSelectedService) {
      setSelectedService(externalSelectedService);
      onClearExternalSelection?.();
    }
  }, [externalSelectedService, onClearExternalSelection]);

  useEffect(() => {
    if (!highlightedCategory) return;
    const match = services.find((s) => s.category === highlightedCategory);
    if (match) {
      setSelectedService(match);
    }
  }, [highlightedCategory, services]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const query = search.trim().toLowerCase();
  const matchingServices = services.filter((service) => {
    if (!query) return true;
    return (
      service.title.toLowerCase().includes(query) ||
      service.category.toLowerCase().includes(query) ||
      service.summary.toLowerCase().includes(query) ||
      service.items.some((item) => item.toLowerCase().includes(query))
    );
  });

  const categories = Array.from(new Set(matchingServices.map((s) => s.category)));

  const buildWhatsappUrl = (serviceTitle: string) =>
    `https://wa.me/593987978232?text=${encodeURIComponent(
      `Hola TEC-MEC H.R., necesito información y cotización sobre el servicio: ${serviceTitle}`
    )}`;

  const renderServiceHeaderImage = (srv: ServiceItem) => {
    const imgSrc = srv.image || '/images/card-mantenimiento.jpg';
    if (isValidGoogleDriveLink(imgSrc)) {
      return <DriveImage url={imgSrc} alt={srv.title} className="w-full h-full object-cover" />;
    }
    return <img src={imgSrc} alt={srv.title} className="w-full h-full object-cover" />;
  };

  return (
    <section id="servicios" className="py-16 sm:py-20 bg-[#f7f7f8] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <h2 className="font-title text-3xl sm:text-4xl font-extrabold text-[#1c1d1d]">
            Nuestros Servicios
          </h2>

          {/* Buscador con lista desplegable categorizada hacia abajo */}
          <div ref={searchBoxRef} className="relative w-full md:w-96 z-20">
            <div className="relative">
              <Search className="w-4 h-4 text-[#1c1d1d]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Buscar servicio o categoría..."
                className="w-full pl-10 pr-4 py-3 liquid-glass-light rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
              />
            </div>

            {searchOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 liquid-crystal-dropdown rounded-md max-h-80 overflow-y-auto p-3 space-y-1.5 animate-slide-down">
                {categories.length === 0 ? (
                  <p className="text-xs text-[#1c1d1d]/65 px-2 py-2">
                    No se encontraron servicios para “{search}”.
                  </p>
                ) : (
                  categories.map((cat) => {
                    const isCatExpanded = expandedSearchCat === cat;
                    const catItems = matchingServices.filter((s) => s.category === cat);
                    return (
                      <div key={cat} className="space-y-1">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSearchCat((prev) => (prev === cat ? null : cat))
                          }
                          className={`w-full flex items-center justify-between px-3 py-2 rounded text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                            isCatExpanded
                              ? 'bg-[#bf1619] text-white'
                              : 'text-[#bf1619] hover:bg-black/5'
                          }`}
                        >
                          <span>{cat}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isCatExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isCatExpanded && (
                          <div className="pl-2 space-y-0.5 animate-subpanel-fade">
                            {catItems.map((srv) => (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => {
                                  setSelectedService(srv);
                                  setSearchOpen(false);
                                  setExpandedSearchCat(null);
                                }}
                                className="w-full text-left px-3 py-2 rounded text-xs font-bold text-[#1c1d1d] hover:bg-[#1c1d1d] hover:text-white transition-colors flex items-center justify-between cursor-pointer"
                              >
                                <span>{srv.title}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bloques abiertos por categoría (sin cajas/galletas repetitivas) */}
        {categories.length === 0 ? (
          <div className="py-10 text-center border-y border-black/10">
            <p className="text-sm text-[#1c1d1d]/75">
              No se encontraron servicios que coincidan con “{search}”.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-3 text-sm font-bold text-[#bf1619] hover:underline cursor-pointer"
            >
              Ver todos los servicios
            </button>
          </div>
        ) : (
          <div className="space-y-14">
            {categories.map((category, catIdx) => {
              const itemsInCat = matchingServices.filter((s) => s.category === category);
              return (
                <AnimatedServiceCategory key={category} index={catIdx}>
                  <div className="flex items-center justify-center gap-4">
                    <div className="h-[2px] flex-1 bg-gradient-to-l from-[#bf1619] to-transparent" />
                    <h3 className="font-title text-2xl sm:text-3xl font-extrabold text-[#1c1d1d] text-center">
                      {category}
                    </h3>
                    <div className="h-[2px] flex-1 bg-gradient-to-r from-[#bf1619] to-transparent" />
                  </div>

                  {/* Grilla arquitectónica abierta separada por líneas sutiles */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-black/10">
                    {itemsInCat.map((service) => {
                      const Icon = getServiceIcon(service.category, service.id);

                      return (
                        <article
                          key={service.id}
                          onClick={() => setSelectedService(service)}
                          className="group p-6 sm:p-7 border-b border-black/10 sm:odd:border-r lg:odd:border-r-0 lg:border-r lg:last:border-r-0 hover:bg-white/80 transition-colors flex flex-col justify-between cursor-pointer"
                        >
                          <div>
                            <div className="flex items-center gap-3 mb-4">
                              <Icon className="w-6 h-6 text-[#bf1619] shrink-0" />
                              <h4 className="text-lg font-extrabold text-[#1c1d1d] group-hover:text-[#bf1619] transition-colors">
                                {service.title}
                              </h4>
                            </div>
                            <p className="text-sm text-[#1c1d1d]/75 leading-relaxed line-clamp-3">
                              {service.summary}
                            </p>
                          </div>

                          <div className="mt-5 pt-3 flex items-center justify-between text-xs font-bold">
                            <span className="text-[#1c1d1d]/55">
                              {service.items.length} ítems incluidos
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#bf1619] group-hover:translate-x-1 transition-transform">
                              Ver detalle <ChevronRight className="w-4 h-4" />
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </AnimatedServiceCategory>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Pop-Up dinámico con imagen referencial arriba y detalle limpio abajo */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="animate-popup bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 sm:h-56 bg-[#1c1d1d] shrink-0 overflow-hidden">
              {renderServiceHeaderImage(selectedService)}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1c1d1d] via-[#1c1d1d]/55 to-black/25"
                aria-hidden="true"
              />

              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="absolute top-4 right-4 p-2 rounded-full liquid-glass text-white hover:bg-[#bf1619] transition-colors cursor-pointer"
                aria-label="Cerrar detalle"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="inline-block bg-[#bf1619] text-white px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                  {selectedService.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold drop-shadow-md">
                  {selectedService.title}
                </h3>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm sm:text-base text-[#1c1d1d]/85 leading-relaxed">
                {selectedService.summary}
              </p>

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1c1d1d] mb-3">
                  {selectedService.itemsTitle}:
                </h4>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 border-t border-black/10 pt-3">
                  {selectedService.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#1c1d1d]/85"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#bf1619] shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedService.extraNote && (
                <div className="border-l-4 border-[#bf1619] pl-4 py-1">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#bf1619]">
                    {selectedService.extraNote.title}
                  </p>
                  <p className="mt-1 text-sm text-[#1c1d1d]/85">{selectedService.extraNote.text}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#f7f7f8] border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 text-sm font-semibold text-[#1c1d1d]/75 hover:text-[#1c1d1d] cursor-pointer"
              >
                Cerrar
              </button>
              <a
                href={buildWhatsappUrl(selectedService.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#bf1619] hover:bg-[#9c1114] text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Solicitar este servicio</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
