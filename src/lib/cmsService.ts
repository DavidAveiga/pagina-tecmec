import {
  EXPERIENCE_CLIENTS,
  EXPERIENCE_HIGHLIGHTS,
  SERVICES,
  type ServiceItem,
} from '../data/tecmecData';
import { supabase } from './supabase';

export interface ExperienciaItem {
  id: string;
  tipo: 'instalacion' | 'experiencia';
  texto: string;
  orden: number;
  publicado: boolean;
}

export interface ServicioRecord {
  id: string;
  categoria: string;
  titulo: string;
  resumen: string;
  items_titulo: string;
  items: string[];
  nota_titulo: string | null;
  nota_texto: string | null;
  imagen_url: string | null;
  orden: number;
  publicado: boolean;
}

export interface ServicioInput {
  categoria: string;
  titulo: string;
  resumen: string;
  items_titulo: string;
  items: string[];
  nota_titulo: string;
  nota_texto: string;
  imagen_url: string;
  orden: number;
  publicado: boolean;
}

export const DEFAULT_SERVICES_AS_RECORDS: ServicioRecord[] = SERVICES.map((s, idx) => ({
  id: s.id,
  categoria: s.category,
  titulo: s.title,
  resumen: s.summary,
  items_titulo: s.itemsTitle,
  items: s.items,
  nota_titulo: s.extraNote?.title ?? null,
  nota_texto: s.extraNote?.text ?? null,
  imagen_url: s.image,
  orden: idx + 1,
  publicado: true,
}));

export const DEFAULT_EXPERIENCE_ITEMS: ExperienciaItem[] = [
  ...EXPERIENCE_CLIENTS.map((texto, idx) => ({
    id: `default-inst-${idx}`,
    tipo: 'instalacion' as const,
    texto,
    orden: idx + 1,
    publicado: true,
  })),
  ...EXPERIENCE_HIGHLIGHTS.map((texto, idx) => ({
    id: `default-exp-${idx}`,
    tipo: 'experiencia' as const,
    texto,
    orden: idx + 1,
    publicado: true,
  })),
];

export function serviceRecordToItem(r: ServicioRecord): ServiceItem {
  return {
    id: r.id,
    category: r.categoria,
    title: r.titulo,
    summary: r.resumen,
    itemsTitle: r.items_titulo || 'Actividades principales',
    items: r.items,
    image: r.imagen_url || '/images/card-mantenimiento.png',
    extraNote:
      r.nota_texto && r.nota_texto.trim()
        ? { title: r.nota_titulo || 'Beneficios del servicio', text: r.nota_texto }
        : undefined,
  };
}

export async function fetchPublicServicios(): Promise<ServicioRecord[]> {
  if (!supabase) return DEFAULT_SERVICES_AS_RECORDS;

  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .eq('publicado', true)
    .order('orden', { ascending: true })
    .order('created_at', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_SERVICES_AS_RECORDS;
  }

  return data.map((row) => ({
    id: String(row.id),
    categoria: String(row.categoria ?? 'Mantenimiento'),
    titulo: String(row.titulo ?? ''),
    resumen: String(row.resumen ?? ''),
    items_titulo: String(row.items_titulo ?? 'Actividades principales'),
    items: Array.isArray(row.items) ? row.items.map(String) : [],
    nota_titulo: typeof row.nota_titulo === 'string' ? row.nota_titulo : null,
    nota_texto: typeof row.nota_texto === 'string' ? row.nota_texto : null,
    imagen_url: typeof row.imagen_url === 'string' ? row.imagen_url : null,
    orden: Number(row.orden ?? 0),
    publicado: Boolean(row.publicado),
  }));
}

export async function fetchAdminServicios(): Promise<{
  items: ServicioRecord[];
  tableMissing: boolean;
}> {
  if (!supabase) return { items: [], tableMissing: false };

  const { data, error } = await supabase
    .from('servicios')
    .select('*')
    .order('orden', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    return { items: [], tableMissing: true };
  }

  return {
    tableMissing: false,
    items: (data ?? []).map((row) => ({
      id: String(row.id),
      categoria: String(row.categoria ?? 'Mantenimiento'),
      titulo: String(row.titulo ?? ''),
      resumen: String(row.resumen ?? ''),
      items_titulo: String(row.items_titulo ?? 'Actividades principales'),
      items: Array.isArray(row.items) ? row.items.map(String) : [],
      nota_titulo: typeof row.nota_titulo === 'string' ? row.nota_titulo : null,
      nota_texto: typeof row.nota_texto === 'string' ? row.nota_texto : null,
      imagen_url: typeof row.imagen_url === 'string' ? row.imagen_url : null,
      orden: Number(row.orden ?? 0),
      publicado: Boolean(row.publicado),
    })),
  };
}

export async function seedDefaultServicios(): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const payload = DEFAULT_SERVICES_AS_RECORDS.map((s) => ({
    categoria: s.categoria,
    titulo: s.titulo,
    resumen: s.resumen,
    items_titulo: s.items_titulo,
    items: s.items,
    nota_titulo: s.nota_titulo,
    nota_texto: s.nota_texto,
    imagen_url: s.imagen_url,
    orden: s.orden,
    publicado: s.publicado,
  }));
  const { error } = await supabase.from('servicios').insert(payload);
  if (error) throw new Error(error.message);
}

export async function createServicio(input: ServicioInput): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase.from('servicios').insert({
    categoria: input.categoria.trim(),
    titulo: input.titulo.trim(),
    resumen: input.resumen.trim(),
    items_titulo: input.items_titulo.trim() || 'Actividades principales',
    items: input.items.filter((i) => i.trim() !== ''),
    nota_titulo: input.nota_titulo.trim() || null,
    nota_texto: input.nota_texto.trim() || null,
    imagen_url: input.imagen_url.trim() || null,
    orden: input.orden,
    publicado: input.publicado,
  });
  if (error) throw new Error(error.message);
}

export async function updateServicio(id: string, input: ServicioInput): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase
    .from('servicios')
    .update({
      categoria: input.categoria.trim(),
      titulo: input.titulo.trim(),
      resumen: input.resumen.trim(),
      items_titulo: input.items_titulo.trim() || 'Actividades principales',
      items: input.items.filter((i) => i.trim() !== ''),
      nota_titulo: input.nota_titulo.trim() || null,
      nota_texto: input.nota_texto.trim() || null,
      imagen_url: input.imagen_url.trim() || null,
      orden: input.orden,
      publicado: input.publicado,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteServicio(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase.from('servicios').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchPublicExperiencia(): Promise<ExperienciaItem[]> {
  if (!supabase) return DEFAULT_EXPERIENCE_ITEMS;

  const { data, error } = await supabase
    .from('experiencia_items')
    .select('*')
    .eq('publicado', true)
    .order('orden', { ascending: true })
    .order('created_at', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_EXPERIENCE_ITEMS;
  }

  return data.map((row) => ({
    id: String(row.id),
    tipo: row.tipo === 'experiencia' ? 'experiencia' : 'instalacion',
    texto: String(row.texto ?? ''),
    orden: Number(row.orden ?? 0),
    publicado: Boolean(row.publicado),
  }));
}

export async function fetchAdminExperiencia(): Promise<{
  items: ExperienciaItem[];
  tableMissing: boolean;
}> {
  if (!supabase) return { items: [], tableMissing: false };

  const { data, error } = await supabase
    .from('experiencia_items')
    .select('*')
    .order('tipo', { ascending: true })
    .order('orden', { ascending: true });

  if (error) {
    return { items: [], tableMissing: true };
  }

  return {
    tableMissing: false,
    items: (data ?? []).map((row) => ({
      id: String(row.id),
      tipo: row.tipo === 'experiencia' ? 'experiencia' : 'instalacion',
      texto: String(row.texto ?? ''),
      orden: Number(row.orden ?? 0),
      publicado: Boolean(row.publicado),
    })),
  };
}

export async function seedDefaultExperiencia(): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const payload = DEFAULT_EXPERIENCE_ITEMS.map((item) => ({
    tipo: item.tipo,
    texto: item.texto,
    orden: item.orden,
    publicado: true,
  }));
  const { error } = await supabase.from('experiencia_items').insert(payload);
  if (error) throw new Error(error.message);
}

export async function createExperienciaItem(
  tipo: 'instalacion' | 'experiencia',
  texto: string,
  orden = 0
): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase.from('experiencia_items').insert({
    tipo,
    texto: texto.trim(),
    orden,
    publicado: true,
  });
  if (error) throw new Error(error.message);
}

export async function updateExperienciaItem(
  id: string,
  texto: string,
  publicado: boolean
): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase
    .from('experiencia_items')
    .update({ texto: texto.trim(), publicado })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteExperienciaItem(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase no configurado.');
  const { error } = await supabase.from('experiencia_items').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
