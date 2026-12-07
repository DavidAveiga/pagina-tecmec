import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Mail, Menu, X } from 'lucide-react';
import { CONTACTS, SOCIAL_LINKS, type ServiceItem } from '../data/tecmecData';
import type { Trabajo } from '../lib/supabase';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

interface NavbarProps {
  services: ServiceItem[];
  trabajos: Trabajo[];
  onSelectMissionVision?: (tab: 'mision' | 'vision') => void;
  onSelectService?: (service: ServiceItem) => void;
  onSelectTrabajo?: (trabajo: Trabajo) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  services,
  trabajos,
  onSelectMissionVision,
  onSelectService,
  onSelectTrabajo,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const whatsapp = CONTACTS.find((c) => c.id === 'whatsapp')!;
  const email = CONTACTS.find((c) => c.id === 'email')!;

  const categories = Array.from(new Set(services.map((s) => s.category)));
  const activeCategory =
    hoveredCategory && categories.includes(hoveredCategory) ? hoveredCategory : null;

  const categoryServices = activeCategory
    ? services.filter((s) => s.category === activeCategory)
    : [];

  const renderSocialIcon = (type: string, className = 'w-4 h-4') => {
    switch (type) {
      case 'instagram':
        return <InstagramIcon className={className} />;
      case 'facebook':
        return <FacebookIcon className={className} />;
      case 'tiktok':
        return <TikTokIcon className={className} />;
      default:
        return null;
    }
  };

  const scrollToSection = (id: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Navegación principal estilo Liquid Crystal (fondo aislado para no anular backdrop-filter de desplegables) */}
      <nav
        className="relative"
        onMouseLeave={() => {
          setOpenMenu(null);
          setHoveredCategory(null);
        }}
      >
        <div
          aria-hidden="true"
          className="liquid-crystal-dropdown absolute inset-0 border-b border-white/40 pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            className="flex items-center shrink-0 transition-transform hover:scale-105"
            aria-label="TEC-MEC H.R. Inicio"
          >
            <img src="/LOGO_OBSCURO.svg" alt="TEC-MEC H.R." className="h-12 sm:h-14 w-auto" />
          </a>

          {/* Enlaces Desktop con desplegables */}
          <div className="hidden lg:flex items-center gap-6">
            <a
              href="#inicio"
              onMouseEnter={() => {
                setOpenMenu(null);
                setHoveredCategory(null);
              }}
              className="text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
            >
              Inicio
            </a>

            {/* Nosotros -> Misión y Visión */}
            <div
              className="relative"
              onMouseEnter={() => {
                setOpenMenu('nosotros');
                setHoveredCategory(null);
              }}
            >
              <a
                href="#nosotros"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
              >
                <span>Nosotros</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </a>

              {openMenu === 'nosotros' && (
                <div className="absolute left-0 top-full pt-2 w-52 z-50">
                  <div className="liquid-crystal-dropdown animate-slide-down rounded-md p-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMissionVision?.('mision');
                        scrollToSection('nosotros');
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded text-sm font-bold text-[#1c1d1d] hover:bg-[#bf1619] hover:text-white transition-colors cursor-pointer"
                    >
                      Misión
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMissionVision?.('vision');
                        scrollToSection('nosotros');
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded text-sm font-bold text-[#1c1d1d] hover:bg-[#bf1619] hover:text-white transition-colors cursor-pointer"
                    >
                      Visión
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Servicios -> Categorías + sub-barra lateral al pasar el cursor */}
            <div
              className="relative"
              onMouseEnter={() => {
                setOpenMenu('servicios');
                setHoveredCategory(null);
              }}
            >
              <a
                href="#servicios"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
              >
                <span>Servicios</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </a>

              {openMenu === 'servicios' && (
                <div className="absolute left-0 top-full pt-2 z-50 flex items-start">
                  {/* Panel izquierdo: Categorías */}
                  <div className="liquid-crystal-dropdown animate-slide-down rounded-md p-2 w-60 space-y-1 shrink-0">
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#bf1619]">
                      Categorías
                    </p>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onMouseEnter={() => setHoveredCategory(cat)}
                        onClick={() => scrollToSection('servicios')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-bold text-left transition-colors cursor-pointer ${
                          activeCategory === cat
                            ? 'bg-[#bf1619] text-white'
                            : 'text-[#1c1d1d] hover:bg-black/5'
                        }`}
                      >
                        <span>{cat}</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    ))}
                  </div>

                  {/* Panel derecho independiente: Sub-servicios al pasar el cursor por una categoría */}
                  {activeCategory && (
                    <div className="pl-2">
                      <div
                        key={activeCategory}
                        className="liquid-crystal-dropdown animate-slide-down rounded-md p-2 w-72 max-h-80 overflow-y-auto space-y-1"
                      >
                        <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1c1d1d]/65">
                          {activeCategory}
                        </p>
                        {categoryServices.map((srv) => (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              setHoveredCategory(null);
                              onSelectService?.(srv);
                              document
                                .getElementById('servicios')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="w-full text-left px-3 py-2 rounded text-xs font-semibold text-[#1c1d1d] hover:bg-[#1c1d1d] hover:text-white transition-colors cursor-pointer"
                          >
                            {srv.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Trabajos -> Desplegable con trabajos realizados */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('trabajos')}
            >
              <a
                href="#trabajos"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
              >
                <span>Trabajos</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </a>

              {openMenu === 'trabajos' && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="liquid-crystal-dropdown animate-slide-down rounded-md p-2 max-h-80 overflow-y-auto space-y-1">
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#bf1619]">
                      Trabajos Realizados
                    </p>
                    {trabajos.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => scrollToSection('trabajos')}
                        className="w-full text-left px-3 py-2.5 rounded text-xs font-semibold text-[#1c1d1d]/70 hover:bg-black/5 cursor-pointer"
                      >
                        Ver galería de trabajos
                      </button>
                    ) : (
                      trabajos.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            onSelectTrabajo?.(t);
                            document
                              .getElementById('trabajos')
                              ?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="w-full text-left px-3 py-2.5 rounded text-xs font-bold text-[#1c1d1d] hover:bg-[#bf1619] hover:text-white transition-colors truncate cursor-pointer"
                        >
                          {t.titulo}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <a
              href="#marcas"
              onMouseEnter={() => setOpenMenu(null)}
              className="text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
            >
              Marcas
            </a>

            {/* Contacto -> Orden exacto: WhatsApp, Correo, Redes sociales */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('contacto')}
            >
              <a
                href="#contacto"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#1c1d1d] hover:text-[#bf1619] transition-colors py-2"
              >
                <span>Contacto</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </a>

              {openMenu === 'contacto' && (
                <div className="absolute right-0 top-full pt-2 w-72 z-50">
                  <div className="liquid-crystal-dropdown animate-slide-down rounded-md p-3 space-y-2">
                    {/* 1. WhatsApp */}
                    <a
                      href={whatsapp.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-3 py-2.5 rounded bg-[#bf1619] text-white hover:bg-[#9c1114] transition-colors"
                    >
                      <WhatsAppIcon className="w-5 h-5 shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase font-bold opacity-85">WhatsApp</p>
                        <p className="text-xs font-extrabold">{whatsapp.displayValue}</p>
                      </div>
                    </a>

                    {/* 2. Correo */}
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded bg-black/5 text-[#1c1d1d]">
                      <Mail className="w-5 h-5 text-[#bf1619] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase font-bold text-[#1c1d1d]/60">Correo</p>
                        <p className="text-xs font-bold truncate">{email.displayValue}</p>
                      </div>
                    </div>

                    {/* 3. Redes sociales abajo */}
                    <div className="pt-1 border-t border-black/10 space-y-1">
                      <p className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-[#1c1d1d]/55">
                        Redes sociales
                      </p>
                      {SOCIAL_LINKS.map((s) => (
                        <a
                          key={s.id}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold text-[#1c1d1d] hover:bg-[#1c1d1d] hover:text-white transition-colors"
                        >
                          {renderSocialIcon(s.type, 'w-4 h-4')}
                          <span>
                            {s.label}: {s.displayValue}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 bg-[#bf1619] hover:bg-[#9c1114] text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Cotizar Ahora</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-[#1c1d1d] hover:bg-black/5 transition-colors cursor-pointer"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-black/10 bg-white/95 backdrop-blur-md px-4 py-4 space-y-2">
            {[
              { label: 'Inicio', href: '#inicio' },
              { label: 'Nosotros (Misión y Visión)', href: '#nosotros' },
              { label: 'Servicios', href: '#servicios' },
              { label: 'Trabajos Realizados', href: '#trabajos' },
              { label: 'Marcas', href: '#marcas' },
              { label: 'Contactos', href: '#contacto' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-bold text-[#1c1d1d] hover:bg-[#bf1619]/10 hover:text-[#bf1619]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 bg-[#bf1619] text-white text-sm font-bold px-4 py-3 rounded-xl"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Cotizar por WhatsApp</span>
            </a>
          </div>
        )}
      </nav>
    </header>
  );
};
