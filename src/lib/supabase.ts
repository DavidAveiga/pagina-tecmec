import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface MediaLinkItem {
  url: string;
  caption?: string;
}

export interface Trabajo {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  ubicacion: string | null;
  fecha_trabajo: string | null;
  fotos: MediaLinkItem[];
  videos: MediaLinkItem[];
  publicado: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrabajoInput {
  titulo: string;
  descripcion: string;
  categoria: string;
  ubicacion: string;
  fecha_trabajo: string;
  fotos: MediaLinkItem[];
  videos: MediaLinkItem[];
  publicado: boolean;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('tu-proyecto.supabase.co') &&
    !supabaseAnonKey.includes('tu-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;
