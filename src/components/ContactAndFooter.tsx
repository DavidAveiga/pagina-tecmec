import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO, CONTACTS, SOCIAL_LINKS, type ContactLink } from '../data/tecmecData';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

export const ContactAndFooter: React.FC = () => {
  const contactRef = useRef<HTMLElement | null>(null);
  const [contactVisible, setContactVisible] = useState(true);

  useEffect(() => {
    const el = contactRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setContactVisible(entry.isIntersecting);
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const renderIcon = (type: ContactLink['type']) => {
    switch (type) {
      case 'whatsapp':
        return <WhatsAppIcon className="w-6 h-6" />;
      case 'phone':
        return <Phone className="w-6 h-6" />;
      case 'email':
        return <Mail className="w-6 h-6" />;
      case 'instagram':
        return <InstagramIcon className="w-5 h-5" />;
      case 'facebook':
        return <FacebookIcon className="w-5 h-5" />;
      case 'tiktok':
        return <TikTokIcon className="w-5 h-5" />;
    }
  };

  const whatsappContact = CONTACTS.find((c) => c.type === 'whatsapp')!;
  const phoneContact = CONTACTS.find((c) => c.type === 'phone')!;
  const emailContact = CONTACTS.find((c) => c.type === 'email')!;

  const getSocialHoverClass = (type: ContactLink['type']) => {
    switch (type) {
      case 'instagram':
        return 'hover:bg-gradient-to-tr hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737] hover:text-white hover:border-transparent';
      case 'facebook':
        return 'hover:bg-[#1877F2] hover:text-white hover:border-transparent';
      case 'tiktok':
        return 'hover:bg-[#000000] hover:text-white hover:border-transparent';
      default:
        return 'hover:bg-[#bf1619] hover:text-white';
    }
  };

  return (
    <>
      {/* Sección Contactos: diseño editorial abierto con animaciones de aparición */}
      <section
        id="contacto"
        ref={contactRef}
        className="py-16 sm:py-20 bg-[#f7f7f8] overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div
            className={`text-center max-w-2xl mx-auto transition-all duration-[1500ms] ease-out ${
              contactVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-12'
            }`}
          >
            <h2 className="font-title text-3xl sm:text-4xl font-extrabold text-[#1c1d1d]">
              Contactos
            </h2>
          </div>

          {/* 3 canales principales en franja horizontal dividida */}
          <div className="grid sm:grid-cols-3 border-y border-black/15 divide-y sm:divide-y-0 sm:divide-x divide-black/15">
            {/* 1. WhatsApp interactivo */}
            <a
              href={whatsappContact.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`group py-8 px-6 flex items-center justify-between gap-4 hover:bg-white transition-all duration-[1500ms] ease-out ${
                contactVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#bf1619] group-hover:bg-[#1c1d1d] text-white flex items-center justify-center shrink-0 transition-colors">
                  <WhatsAppIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1c1d1d]/55">
                    WhatsApp
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-[#1c1d1d] group-hover:text-[#bf1619] transition-colors">
                    {whatsappContact.displayValue}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#1c1d1d]/35 group-hover:text-[#bf1619] shrink-0" />
            </a>

            {/* 2. Teléfono 099-2297 071 (sin acción al clic) */}
            <div
              className={`py-8 px-6 flex items-center gap-4 transition-all duration-[1500ms] delay-200 ease-out ${
                contactVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#1c1d1d] text-white flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1c1d1d]/55">
                  Teléfono
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-[#1c1d1d]">
                  {phoneContact.displayValue}
                </p>
              </div>
            </div>

            {/* 3. Correo (sin acción al clic) */}
            <div
              className={`py-8 px-6 flex items-center gap-4 min-w-0 transition-all duration-[1500ms] delay-300 ease-out ${
                contactVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#1c1d1d] text-white flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1c1d1d]/55">
                  Correo
                </p>
                <p className="mt-0.5 text-base font-extrabold text-[#1c1d1d] break-all">
                  {emailContact.displayValue}
                </p>
              </div>
            </div>
          </div>

          {/* Redes Sociales + Cobertura Ecuador */}
          <div className="grid lg:grid-cols-12 gap-10 items-center pt-2">
            <div
              className={`lg:col-span-7 space-y-4 transition-all duration-[1500ms] ease-out ${
                contactVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-20'
              }`}
            >
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#1c1d1d]/70">
                Redes Sociales Oficiales
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group inline-flex items-center gap-3 px-5 py-3.5 rounded-full bg-white border border-black/15 text-[#1c1d1d] transition-all duration-200 ${getSocialHoverClass(
                      social.type
                    )}`}
                  >
                    {renderIcon(social.type)}
                    <div className="text-left">
                      <span className="block text-[10px] font-bold uppercase opacity-70 leading-none">
                        {social.label}
                      </span>
                      <span className="text-sm font-extrabold">{social.displayValue}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div
              className={`lg:col-span-5 border-l-4 border-[#bf1619] pl-6 py-2 transition-all duration-[1500ms] ease-out ${
                contactVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'
              }`}
            >
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#bf1619]">
                <MapPin className="w-4 h-4" />
                <span>Cobertura</span>
              </div>
              <h3 className="font-title mt-1 text-2xl font-extrabold text-[#1c1d1d]">Ecuador</h3>
              <p className="mt-2 text-sm text-[#1c1d1d]/80 leading-relaxed">
                Atención técnica en Quito y diferentes ciudades del Ecuador, diagnóstico,
                mantenimiento, reparación y automatización de grupos electrógenos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer oscuro (#1c1d1d) */}
      <footer className="bg-[#1c1d1d] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <img src="/LOGO_CLARO.svg" alt="TEC-MEC H.R." className="h-12 w-auto" />
              <div className="text-sm text-white/75 leading-relaxed space-y-0.5">
                <p>Mantenimiento y reacondicionamiento de motores.</p>
                <p>Soluciones eléctricas de alto rendimiento.</p>
              </div>
              <p className="text-xs text-white/60">{COMPANY_INFO.serviceArea}</p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Navegación
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <a href="#inicio" className="hover:text-[#bf1619] transition-colors">
                    Inicio
                  </a>
                </li>
                <li>
                  <a href="#nosotros" className="hover:text-[#bf1619] transition-colors">
                    Nosotros
                  </a>
                </li>
                <li>
                  <a href="#servicios" className="hover:text-[#bf1619] transition-colors">
                    Nuestros Servicios
                  </a>
                </li>
                <li>
                  <a href="#trabajos" className="hover:text-[#bf1619] transition-colors">
                    Trabajos Realizados
                  </a>
                </li>
                <li>
                  <a href="#marcas" className="hover:text-[#bf1619] transition-colors">
                    Marcas y Proyectos
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Contactos y Redes
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <a
                    href={whatsappContact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#bf1619] transition-colors inline-flex items-center gap-2"
                  >
                    <span className="font-semibold text-white/90">WhatsApp:</span>
                    <span>{whatsappContact.displayValue}</span>
                  </a>
                </li>
                <li className="inline-flex items-center gap-2">
                  <span className="font-semibold text-white/90">Teléfono:</span>
                  <span>{phoneContact.displayValue}</span>
                </li>
                <li className="inline-flex items-center gap-2 break-all">
                  <span className="font-semibold text-white/90">Correo:</span>
                  <span>{emailContact.displayValue}</span>
                </li>
              </ul>

              <div className="pt-2">
                <div
                  id="footer-social-dock"
                  data-docked="false"
                  className="inline-flex items-center gap-2.5 data-[docked=false]:opacity-0 data-[docked=false]:pointer-events-none"
                >
                  {SOCIAL_LINKS.map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${s.label}: ${s.displayValue}`}
                      className={`w-9 h-9 rounded-full bg-white/10 flex items-center justify-center transition-all ${getSocialHoverClass(
                        s.type
                      )}`}
                    >
                      {renderIcon(s.type)}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>
              © 2026 {COMPANY_INFO.name} — Todos los derechos reservados — Desarrollado por{' '}
              <a
                href="https://wa.me/593969288780"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-white/85 hover:text-white underline underline-offset-4 transition-colors"
              >
                42STD
              </a>
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-white/65 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Acceso Administrador</span>
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
};
