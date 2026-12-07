export interface ServiceItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  itemsTitle: string;
  items: string[];
  image: string;
  extraNote?: {
    title: string;
    text: string;
  };
}

export interface ContactLink {
  id: string;
  label: string;
  displayValue: string;
  href: string;
  external?: boolean;
  type: 'phone' | 'whatsapp' | 'email' | 'instagram' | 'facebook' | 'tiktok';
}

export const COMPANY_INFO = {
  name: 'TEC-MEC H.R.',
  subtitle: 'Especialistas en mantenimiento, reparación y automatización de grupos electrógenos',
  slogan: 'Mantenimiento y reacondicionamiento de motores. Soluciones eléctricas de alto rendimiento',
  location: 'Quito, Ecuador',
  serviceArea: 'Quito y diferentes ciudades del Ecuador',
  activity:
    'Mantenimiento de grupos electrógenos, reparación de motores industriales, automatización eléctrica y sistemas de combustible.',
  heroHighlight:
    'Soluciones técnicas para centros comerciales, industrias, edificios, instalaciones empresariales y establecimientos residenciales.',
  aboutParagraphs: [
    'TEC-MEC H.R. es una empresa ecuatoriana dedicada al mantenimiento preventivo y correctivo de grupos electrógenos, reparación de motores diésel y gasolina, diagnóstico de sistemas eléctricos, automatización de tableros de transferencia y mantenimiento de sistemas de combustible.',
    'Brindamos soluciones técnicas para equipos de generación eléctrica de respaldo utilizados en centros comerciales, industrias, edificios, instalaciones empresariales y establecimientos residenciales.',
    'Contamos con personal especializado en mecánica, electricidad, electrónica y automatización, capacitado para realizar inspecciones, mantenimientos, reparaciones, programación de sistemas de control y pruebas de funcionamiento.',
    'Nuestro compromiso es ofrecer soluciones confiables, orientadas a conservar la disponibilidad operativa de los equipos, reducir el riesgo de fallas y prolongar la vida útil de sus componentes.',
  ],
  mission:
    'Brindar soluciones técnicas especializadas en mantenimiento, reparación y automatización de grupos electrógenos y motores industriales, mediante personal capacitado, procedimientos adecuados y un servicio responsable que contribuya a la continuidad operativa de nuestros clientes.',
  vision:
    'Consolidarnos como una empresa reconocida a nivel nacional por nuestra experiencia en mantenimiento de grupos electrógenos, reparación de motores industriales y automatización eléctrica, destacándonos por la calidad del servicio, innovación tecnológica, confiabilidad y compromiso con nuestros clientes.',
};

export const PILLARS = [
  {
    number: '01',
    title: 'Mantenimiento Preventivo y Correctivo',
    description:
      'Inspecciones programadas, reparación especializada de motores diésel y gasolina, pruebas con carga e informes técnicos.',
    image: '/images/card-mantenimiento.jpg',
    targetCategory: 'Mantenimiento',
  },
  {
    number: '02',
    title: 'Automatización y Tableros TTA',
    description:
      'Diseño, modernización y programación de módulos de control Deep Sea Electronics, transferencias automáticas y alternadores.',
    image: '/images/card-automatizacion.jpg',
    targetCategory: 'Automatización y Control',
  },
  {
    number: '03',
    title: 'Combustible, Inyección y Repuestos',
    description:
      'Limpieza y dialización de tanques diésel, sistemas de inyección, radiadores y suministro de repuestos especializados.',
    image: '/images/card-combustible.jpg',
    targetCategory: 'Limpieza y Combustible',
  },
];

export const SERVICE_CATEGORIES = [
  'Mantenimiento',
  'Limpieza y Combustible',
  'Automatización y Control',
  'Calibración y Pruebas',
  'Repuestos',
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'mantenimiento-preventivo',
    category: 'Mantenimiento',
    title: 'Preventivo de grupos electrógenos',
    summary:
      'Realizamos mantenimientos programados para conservar las condiciones operativas de los grupos electrógenos y prevenir inconvenientes durante su funcionamiento.',
    itemsTitle: 'Actividades principales',
    image: '/images/card-mantenimiento.jpg',
    items: [
      'Cambio de aceite lubricante.',
      'Reemplazo de filtros de aceite, combustible y aire.',
      'Cambio de refrigerante y aditivos.',
      'Inspección de sistemas de lubricación, combustible y refrigeración.',
      'Revisión de bandas, mangueras y abrazaderas.',
      'Verificación de presión de aceite y temperatura del motor.',
      'Limpieza del alternador y componentes eléctricos.',
      'Limpieza de tableros de control.',
      'Análisis del estado de baterías.',
      'Revisión de cargadores y mantenedores de baterías.',
      'Verificación de voltajes y frecuencia de generación.',
      'Pruebas de funcionamiento en vacío y con carga.',
      'Elaboración de informes técnicos de mantenimiento.',
    ],
  },
  {
    id: 'mantenimiento-correctivo',
    category: 'Mantenimiento',
    title: 'Correctivo de grupos electrógenos',
    summary:
      'Realizamos inspecciones, diagnósticos y reparaciones de componentes mecánicos y eléctricos que presentan novedades durante la operación.',
    itemsTitle: 'Trabajos especializados',
    image: '/images/card-mantenimiento.jpg',
    items: [
      'Corrección de fugas de aceite lubricante.',
      'Reemplazo de retenes delanteros y posteriores del cigüeñal.',
      'Sustitución de empaques y juntas de motores.',
      'Mantenimiento y reparación de cabezotes.',
      'Revisión y reparación de sistemas de refrigeración.',
      'Sustitución de mangueras, bandas y componentes auxiliares.',
      'Diagnóstico de problemas de arranque.',
      'Corrección de fugas de combustible.',
      'Revisión de sistemas de lubricación.',
      'Diagnóstico de anomalías eléctricas y mecánicas.',
      'Reparaciones especializadas de motores diésel y gasolina.',
    ],
  },
  {
    id: 'inyeccion-diesel',
    category: 'Mantenimiento',
    title: 'Sistemas de inyección diésel',
    summary:
      'Realizamos la inspección y coordinación de trabajos especializados para conservar el funcionamiento de los sistemas de combustible de motores industriales.',
    itemsTitle: 'Servicios',
    image: '/images/card-combustible.jpg',
    items: [
      'Revisión de bombas de inyección mecánicas.',
      'Desmontaje y montaje de inyectores.',
      'Evaluación del funcionamiento del sistema de inyección.',
      'Revisión de tuberías de combustible.',
      'Diagnóstico de problemas de alimentación de diésel.',
      'Inspección y mantenimiento de bombas de transferencia.',
      'Coordinación de pruebas y calibraciones especializadas de componentes de inyección.',
    ],
  },
  {
    id: 'radiadores-refrigeracion',
    category: 'Mantenimiento',
    title: 'Radiadores y sistemas de refrigeración',
    summary:
      'Limpieza externa e interna de radiadores y atención integral del sistema de enfriamiento del motor.',
    itemsTitle: 'Actividades principales',
    image: '/images/card-mantenimiento.jpg',
    items: [
      'Limpieza externa e interna de radiadores, según el procedimiento requerido.',
      'Lavado de paneles de refrigeración.',
      'Revisión de precalentadores.',
      'Sustitución de mangueras y abrazaderas.',
      'Reemplazo de refrigerante y aditivos.',
      'Inspección de bombas de agua.',
      'Verificación de temperatura del motor.',
      'Corrección de fugas de refrigerante.',
      'Inspección de bandas y ventiladores.',
    ],
  },
  {
    id: 'dializacion-tanques',
    category: 'Limpieza y Combustible',
    title: 'Limpieza y dialización de tanques diésel',
    summary:
      'Ofrecemos servicios de limpieza, filtración y dialización de combustible para sistemas de almacenamiento y alimentación de grupos electrógenos.',
    itemsTitle: 'Actividades principales',
    image: '/images/card-combustible.jpg',
    items: [
      'Limpieza interna de tanques de almacenamiento de diésel.',
      'Dialización y filtración de combustible.',
      'Separación de agua y partículas contaminantes mediante equipos adecuados.',
      'Retiro de sedimentos y residuos acumulados.',
      'Limpieza de tanques principales y tanques diarios.',
      'Inspección de líneas de alimentación y retorno.',
      'Revisión de mangueras, tuberías y conexiones.',
      'Verificación de las condiciones generales del combustible.',
      'Inspección de componentes del sistema de suministro de diésel.',
    ],
    extraNote: {
      title: 'Beneficios del servicio',
      text: 'La limpieza y dialización permiten reducir la presencia de contaminantes en el combustible, disminuir el riesgo de saturación prematura de filtros y contribuir a proteger las bombas e inyectores del motor.',
    },
  },
  {
    id: 'automatizacion-tta',
    category: 'Automatización y Control',
    title: 'Tableros de transferencia automática (TTA)',
    summary:
      'Diseñamos, instalamos, mantenemos y modernizamos sistemas de control de transferencia automática para grupos electrógenos.',
    itemsTitle: 'Trabajos principales',
    image: '/images/card-automatizacion.jpg',
    items: [
      'Modernización de tableros de transferencia automática.',
      'Instalación de módulos electrónicos de control.',
      'Programación de controladores Deep Sea Electronics.',
      'Adecuación de circuitos de mando y control.',
      'Reemplazo de relés, temporizadores y protecciones auxiliares.',
      'Revisión de contactores y disyuntores motorizados.',
      'Diagnóstico de fallas de transferencia.',
      'Configuración de arranque y parada automática.',
      'Revisión de enclavamientos eléctricos y mecánicos.',
      'Programación de secuencias de transferencia y retorno a la red comercial.',
      'Pruebas de funcionamiento manual y automático.',
    ],
  },
  {
    id: 'modulos-control',
    category: 'Automatización y Control',
    title: 'Programación y diagnóstico de módulos',
    summary:
      'Contamos con experiencia técnica en configuración, diagnóstico y mantenimiento de controladores electrónicos para grupos electrógenos.',
    itemsTitle: 'Servicios',
    image: '/images/card-automatizacion.jpg',
    items: [
      'Programación de módulos de control.',
      'Configuración de parámetros de funcionamiento.',
      'Ajuste de temporizaciones.',
      'Revisión de alarmas y protecciones.',
      'Diagnóstico de fallas de arranque automático.',
      'Verificación de señales eléctricas.',
      'Configuración de supervisión de red y generación.',
      'Pruebas y verificaciones funcionales.',
    ],
  },
  {
    id: 'alternadores-electricos',
    category: 'Automatización y Control',
    title: 'Diagnóstico y mantenimiento de alternadores',
    summary:
      'Realizamos inspecciones y verificaciones de los sistemas de generación eléctrica.',
    itemsTitle: 'Actividades',
    image: '/images/card-automatizacion.jpg',
    items: [
      'Medición de voltajes y frecuencia.',
      'Revisión de reguladores automáticos de voltaje (AVR).',
      'Diagnóstico de inestabilidad de tensión.',
      'Revisión de conexiones de fuerza.',
      'Inspección de terminales eléctricos.',
      'Limpieza técnica del alternador.',
      'Verificación de parámetros eléctricos bajo carga.',
      'Evaluación de componentes del sistema de excitación.',
      'Diagnóstico de anomalías en la generación eléctrica.',
    ],
  },
  {
    id: 'calibracion-valvulas',
    category: 'Calibración y Pruebas',
    title: 'Calibración de válvulas de motores diésel',
    summary:
      'Realizamos controles y ajustes de holguras de válvulas conforme a los procedimientos establecidos por los fabricantes.',
    itemsTitle: 'Actividades',
    image: '/images/card-mantenimiento.jpg',
    items: [
      'Desmontaje de tapas de válvulas.',
      'Inspección de balancines y componentes asociados.',
      'Medición de holguras de admisión y escape.',
      'Ajuste conforme a especificaciones técnicas.',
      'Revisión y montaje de componentes.',
      'Pruebas posteriores de funcionamiento.',
    ],
  },
  {
    id: 'pruebas-diagnostico',
    category: 'Calibración y Pruebas',
    title: 'Pruebas y diagnóstico de grupos electrógenos',
    summary:
      'Evaluación completa de parámetros mecánicos y eléctricos en vacío y bajo carga para garantizar confiabilidad operativa.',
    itemsTitle: 'Actividades principales',
    image: '/images/card-mantenimiento.jpg',
    items: [
      'Pruebas de arranque y parada.',
      'Pruebas de funcionamiento en vacío.',
      'Pruebas de funcionamiento con carga.',
      'Verificación de potencia entregada.',
      'Control de voltajes y frecuencia.',
      'Verificación de velocidad del motor.',
      'Evaluación de presión de aceite y temperatura.',
      'Diagnóstico de anomalías durante la toma de carga.',
      'Elaboración de informes técnicos y recomendaciones.',
    ],
  },
  {
    id: 'suministro-repuestos',
    category: 'Repuestos',
    title: 'Suministro de repuestos y accesorios',
    summary:
      'Gestionamos el suministro de repuestos y componentes para grupos electrógenos, de acuerdo con las características y necesidades de cada equipo.',
    itemsTitle: 'Productos',
    image: '/images/card-combustible.jpg',
    items: [
      'Filtros de aceite, aire y combustible.',
      'Retenes y empaquetaduras.',
      'Mangueras y accesorios de refrigeración.',
      'Bandas y componentes auxiliares.',
      'Baterías y accesorios eléctricos.',
      'Bombas de transferencia de combustible.',
      'Módulos de control.',
      'Relés, contactores y protecciones eléctricas.',
      'Sensores y elementos de instrumentación.',
      'Repuestos especializados bajo pedido.',
    ],
  },
];

export interface BrandItem {
  name: string;
  logo?: string;
}

export const ENGINE_BRAND_ITEMS: BrandItem[] = [
  { name: 'Cummins', logo: '/Imagenes/Cummis.png' },
  { name: 'Perkins', logo: '/Imagenes/Perkins.webp' },
  { name: 'FG Wilson', logo: '/Imagenes/FG Wilson.png' },
  { name: 'Detroit Diesel', logo: '/Imagenes/Detroit Diesel.webp' },
  { name: 'Kohler', logo: '/Imagenes/Kohler.jpg' },
  { name: 'John Deere', logo: '/Imagenes/John Deere.png' },
  { name: 'Scania', logo: '/Imagenes/Scania.jpg' },
  { name: 'Doosan', logo: '/Imagenes/Doosan.webp' },
  { name: 'MTU', logo: '/Imagenes/MTU.jpg' },
  { name: 'Stamford', logo: '/Imagenes/Stamford.webp' },
];

export const CONTROL_BRAND_ITEMS: BrandItem[] = [
  {
    name: 'Deep Sea Electronics (DSE)',
    logo: '/Imagenes/Automatizacion/Deep Sea Electronics (DSE).webp',
  },
  { name: 'Siemens LOGO!', logo: '/Imagenes/Automatizacion/Siemens.png' },
  { name: 'Power Wizard' },
  { name: 'Mebay', logo: '/Imagenes/Automatizacion/Mebay.avif' },
  { name: 'LIXiSE', logo: '/Imagenes/Automatizacion/LIXiSE.png' },
];

export const ENGINE_BRANDS = ENGINE_BRAND_ITEMS.map((b) => b.name);

export const CONTROL_BRANDS = CONTROL_BRAND_ITEMS.map((b) => b.name);

export const BRANDS_DISCLAIMER =
  'Las marcas indicadas corresponden a equipos y sistemas con los que contamos con experiencia técnica. Su mención no implica representación oficial de los fabricantes.';

export const EXPERIENCE_CLIENTS = [
  'Centro Comercial El Recreo – Quito',
  'Edificio Niza – Quito',
  'Instalaciones de PRONACA',
  'Proyectos vinculados con CELEC',
  'Instalaciones de telecomunicaciones de TELCONET',
  'Trabajos gestionados mediante SDMEL',
  'Instalaciones comerciales, industriales y edificios privados',
];

export const EXPERIENCE_HIGHLIGHTS = [
  'Mantenimiento de grupos electrógenos de diferentes potencias.',
  'Diagnóstico y reparación de motores industriales.',
  'Modernización de sistemas de transferencia automática.',
  'Programación de controladores electrónicos.',
  'Limpieza y dialización de tanques de combustible.',
  'Mantenimiento de radiadores industriales.',
  'Revisión de sistemas de inyección.',
  'Diagnóstico de generadores con anomalías durante pruebas con carga.',
];

export const CONTACTS: ContactLink[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    displayValue: '0987978232',
    href: 'https://wa.me/593987978232?text=Hola%20TEC-MEC%20H.R.%2C%20solicito%20informaci%C3%B3n%20sobre%20sus%20servicios%20t%C3%A9cnicos.',
    external: true,
    type: 'whatsapp',
  },
  {
    id: 'phone-2',
    label: 'Teléfono',
    displayValue: '099-2297 071',
    href: '',
    type: 'phone',
  },
  {
    id: 'email',
    label: 'Correo',
    displayValue: 'tecnimechr_engine@hotmail.com',
    href: '',
    type: 'email',
  },
];

export const SOCIAL_LINKS: ContactLink[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    displayValue: '@tecmechr',
    href: 'https://www.instagram.com/tecmechr/',
    external: true,
    type: 'instagram',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    displayValue: 'Tecmec HR',
    href: 'https://www.facebook.com/tecmec.hr',
    external: true,
    type: 'facebook',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    displayValue: '@tecmec.hr',
    href: 'https://www.tiktok.com/@tecmec.hr',
    external: true,
    type: 'tiktok',
  },
];
