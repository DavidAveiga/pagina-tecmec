import React, { useEffect, useState } from 'react';
import { AboutSection } from '../components/AboutSection';
import { BrandsAndExperienceSection } from '../components/BrandsAndExperienceSection';
import { ContactAndFooter } from '../components/ContactAndFooter';
import { HeroAndPillars } from '../components/HeroAndPillars';
import { Navbar } from '../components/Navbar';
import { ServicesSection } from '../components/ServicesSection';
import { TrabajosSection } from '../components/TrabajosSection';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { SERVICES, type ServiceItem } from '../data/tecmecData';
import {
  DEFAULT_EXPERIENCE_ITEMS,
  fetchPublicExperiencia,
  fetchPublicServicios,
  serviceRecordToItem,
  type ExperienciaItem,
} from '../lib/cmsService';
import { isSupabaseConfigured, type Trabajo } from '../lib/supabase';
import { fetchPublishedTrabajos } from '../lib/trabajosService';

export const HomePage: React.FC = () => {
  const [missionVisionTab, setMissionVisionTab] = useState<'mision' | 'vision'>('mision');
  const [highlightedCategory, setHighlightedCategory] = useState<string | null>(null);
  const [navSelectedService, setNavSelectedService] = useState<ServiceItem | null>(null);
  const [navSelectedTrabajo, setNavSelectedTrabajo] = useState<Trabajo | null>(null);

  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [experienceItems, setExperienceItems] = useState<ExperienciaItem[]>(
    DEFAULT_EXPERIENCE_ITEMS
  );
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  const [trabajosLoading, setTrabajosLoading] = useState(true);
  const [trabajosError, setTrabajosError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      const cmsPromise = Promise.all([fetchPublicServicios(), fetchPublicExperiencia()])
        .then(([srvRecords, expItems]) => {
          if (active) {
            setServices(srvRecords.map(serviceRecordToItem));
            setExperienceItems(expItems);
          }
        })
        .catch(() => {
          // Mantiene los valores por defecto del PDF
        });

      const trabajosPromise = (async () => {
        if (!isSupabaseConfigured) {
          if (active) setTrabajosLoading(false);
          return;
        }
        try {
          setTrabajosLoading(true);
          const list = await fetchPublishedTrabajos();
          if (active) {
            setTrabajos(list);
            setTrabajosError(null);
          }
        } catch (err) {
          if (active) {
            setTrabajosError(
              err instanceof Error ? err.message : 'No se pudieron cargar los trabajos realizados.'
            );
          }
        } finally {
          if (active) setTrabajosLoading(false);
        }
      })();

      await Promise.all([cmsPromise, trabajosPromise]);
    }

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1c1d1d]">
      <Navbar
        services={services}
        trabajos={trabajos}
        onSelectMissionVision={(tab) => setMissionVisionTab(tab)}
        onSelectService={(srv) => setNavSelectedService(srv)}
        onSelectTrabajo={(trabajo) => setNavSelectedTrabajo(trabajo)}
      />
      <main className="flex-1">
        <HeroAndPillars onSelectPillar={(cat) => setHighlightedCategory(cat)} />
        <AboutSection
          activeTab={missionVisionTab}
          onChangeTab={(tab) => setMissionVisionTab(tab)}
        />
        <ServicesSection
          services={services}
          highlightedCategory={highlightedCategory}
          externalSelectedService={navSelectedService}
          onClearExternalSelection={() => setNavSelectedService(null)}
        />
        <TrabajosSection
          trabajos={trabajos}
          loading={trabajosLoading}
          errorMsg={trabajosError}
          externalSelectedTrabajo={navSelectedTrabajo}
          onClearExternalSelection={() => setNavSelectedTrabajo(null)}
        />
        <BrandsAndExperienceSection experienceItems={experienceItems} />
      </main>
      <ContactAndFooter />
      <WhatsAppFloat />
    </div>
  );
};
