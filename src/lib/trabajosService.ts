import { supabase, type MediaLinkItem, type Trabajo, type TrabajoInput } from './supabase';

function normalizeMediaArray(value: unknown): MediaLinkItem[] {
  if (!Array.isArray(value)) return [];
  const result: MediaLinkItem[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim()) {
      result.push({ url: item.trim(), caption: '' });
    } else if (item && typeof item === 'object' && 'url' in item) {
      const obj = item as { url?: unknown; caption?: unknown };
      if (typeof obj.url === 'string' && obj.url.trim()) {
        result.push({
          url: obj.url.trim(),
          caption: typeof obj.caption === 'string' ? obj.caption : '',
        });
      }
    }
  }
  return result;
}

function mapRow(row: Record<string, unknown>): Trabajo {
  return {
    id: String(row.id ?? ''),
    titulo: String(row.titulo ?? ''),
    descripcion: String(row.descripcion ?? ''),
    categoria: String(row.categoria ?? ''),
    ubicacion: typeof row.ubicacion === 'string' ? row.ubicacion : null,
    fecha_trabajo: typeof row.fecha_trabajo === 'string' ? row.fecha_trabajo : null,
    fotos: normalizeMediaArray(row.fotos),
    videos: normalizeMediaArray(row.videos),
    publicado: Boolean(row.publicado),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

export async function fetchPublishedTrabajos(): Promise<Trabajo[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('trabajos')
    .select('*')
    .eq('publicado', true)
    .order('fecha_trabajo', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => mapRow(row as Record<string, unknown>));
}

export async function fetchAllTrabajosAdmin(): Promise<Trabajo[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('trabajos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => mapRow(row as Record<string, unknown>));
}

export async function createTrabajo(input: TrabajoInput): Promise<Trabajo> {
  if (!supabase) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }

  const payload = {
    titulo: input.titulo.trim(),
    descripcion: input.descripcion.trim(),
    categoria: input.categoria.trim(),
    ubicacion: input.ubicacion.trim() || null,
    fecha_trabajo: input.fecha_trabajo || null,
    fotos: input.fotos.filter((f) => f.url.trim()),
    videos: input.videos.filter((v) => v.url.trim()),
    publicado: input.publicado,
  };

  const { data, error } = await supabase.from('trabajos').insert(payload).select('*').single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRow(data as Record<string, unknown>);
}

export async function updateTrabajo(id: string, input: TrabajoInput): Promise<Trabajo> {
  if (!supabase) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }

  const payload = {
    titulo: input.titulo.trim(),
    descripcion: input.descripcion.trim(),
    categoria: input.categoria.trim(),
    ubicacion: input.ubicacion.trim() || null,
    fecha_trabajo: input.fecha_trabajo || null,
    fotos: input.fotos.filter((f) => f.url.trim()),
    videos: input.videos.filter((v) => v.url.trim()),
    publicado: input.publicado,
  };

  const { data, error } = await supabase
    .from('trabajos')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRow(data as Record<string, unknown>);
}

export async function deleteTrabajo(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }

  const { error } = await supabase.from('trabajos').delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}
