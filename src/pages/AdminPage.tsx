import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Wrench,
} from 'lucide-react';
import { DriveImage } from '../components/DriveImage';
import { VideoPlayer } from '../components/VideoPlayer';
import { SERVICE_CATEGORIES } from '../data/tecmecData';
import {
  createExperienciaItem,
  createServicio,
  deleteExperienciaItem,
  deleteServicio,
  fetchAdminExperiencia,
  fetchAdminServicios,
  seedDefaultExperiencia,
  seedDefaultServicios,
  updateExperienciaItem,
  updateServicio,
  type ExperienciaItem,
  type ServicioInput,
  type ServicioRecord,
} from '../lib/cmsService';
import { isValidMediaUrl } from '../lib/drive';
import {
  isSupabaseConfigured,
  supabase,
  type MediaLinkItem,
  type Trabajo,
  type TrabajoInput,
} from '../lib/supabase';
import {
  createTrabajo,
  deleteTrabajo,
  fetchAllTrabajosAdmin,
  updateTrabajo,
} from '../lib/trabajosService';

type AdminTab = 'trabajos' | 'servicios' | 'experiencia';

const EMPTY_TRABAJO_FORM: TrabajoInput = {
  titulo: '',
  descripcion: '',
  categoria: 'General',
  ubicacion: '',
  fecha_trabajo: '',
  fotos: [{ url: '', caption: '' }],
  videos: [],
  publicado: true,
};

const EMPTY_SERVICIO_FORM: ServicioInput = {
  categoria: SERVICE_CATEGORIES[0],
  titulo: '',
  resumen: '',
  items_titulo: 'Actividades principales',
  items: [''],
  nota_titulo: '',
  nota_texto: '',
  imagen_url: '/images/card-mantenimiento.jpg',
  orden: 1,
  publicado: true,
};

const DEFAULT_IMAGE_OPTIONS = [
  { label: 'Imagen Mantenimiento', value: '/images/card-mantenimiento.jpg' },
  { label: 'Imagen Automatización / Control', value: '/images/card-automatizacion.jpg' },
  { label: 'Imagen Combustible / Repuestos', value: '/images/card-combustible.jpg' },
];

export const AdminPage: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('trabajos');

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Feedback global
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // --- Estado: Trabajos (sin categorías ni fecha visible) ---
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  const [trabajosLoading, setTrabajosLoading] = useState(false);
  const [editingTrabajoId, setEditingTrabajoId] = useState<string | null>(null);
  const [trabajoForm, setTrabajoForm] = useState<TrabajoInput>(EMPTY_TRABAJO_FORM);
  const [savingTrabajo, setSavingTrabajo] = useState(false);
  const [previewVideoIdx, setPreviewVideoIdx] = useState<number | null>(null);

  // --- Estado: Servicios ---
  const [servicios, setServicios] = useState<ServicioRecord[]>([]);
  const [serviciosTableMissing, setServiciosTableMissing] = useState(false);
  const [editingServicioId, setEditingServicioId] = useState<string | null>(null);
  const [servicioForm, setServicioForm] = useState<ServicioInput>(EMPTY_SERVICIO_FORM);
  const [savingServicio, setSavingServicio] = useState(false);

  // --- Estado: Proyectos y Experiencia ---
  const [expItems, setExpItems] = useState<ExperienciaItem[]>([]);
  const [expTableMissing, setExpTableMissing] = useState(false);
  const [newInstText, setNewInstText] = useState('');
  const [newExpText, setNewExpText] = useState('');
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editingExpText, setEditingExpText] = useState('');

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadTrabajos = async () => {
    try {
      setTrabajosLoading(true);
      const data = await fetchAllTrabajosAdmin();
      setTrabajos(data);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al cargar los trabajos.',
      });
    } finally {
      setTrabajosLoading(false);
    }
  };

  const loadServicios = async () => {
    const res = await fetchAdminServicios();
    setServicios(res.items);
    setServiciosTableMissing(res.tableMissing);
  };

  const loadExperiencia = async () => {
    const res = await fetchAdminExperiencia();
    setExpItems(res.items);
    setExpTableMissing(res.tableMissing);
  };

  useEffect(() => {
    if (session) {
      loadTrabajos();
      loadServicios();
      loadExperiencia();
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginError(null);
    setLoggingIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Credenciales inválidas.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setTrabajos([]);
    setServicios([]);
    setExpItems([]);
  };

  // --- Handlers Trabajos ---
  const updateMediaList = (
    field: 'fotos' | 'videos',
    idx: number,
    key: keyof MediaLinkItem,
    val: string
  ) => {
    setTrabajoForm((prev) => {
      const next = [...prev[field]];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, [field]: next };
    });
  };

  const addMediaRow = (field: 'fotos' | 'videos') => {
    setTrabajoForm((prev) => ({
      ...prev,
      [field]: [...prev[field], { url: '', caption: '' }],
    }));
  };

  const removeMediaRow = (field: 'fotos' | 'videos', idx: number) => {
    setTrabajoForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
    if (field === 'videos' && previewVideoIdx === idx) setPreviewVideoIdx(null);
  };

  const resetTrabajoForm = () => {
    setEditingTrabajoId(null);
    setTrabajoForm(EMPTY_TRABAJO_FORM);
    setPreviewVideoIdx(null);
  };

  const startEditTrabajo = (item: Trabajo) => {
    setEditingTrabajoId(item.id);
    setTrabajoForm({
      titulo: item.titulo,
      descripcion: item.descripcion,
      categoria: 'General',
      ubicacion: item.ubicacion ?? '',
      fecha_trabajo: '',
      fotos: item.fotos.length > 0 ? item.fotos : [{ url: '', caption: '' }],
      videos: item.videos,
      publicado: item.publicado,
    });
    setFeedback(null);
    setPreviewVideoIdx(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitTrabajo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!trabajoForm.titulo.trim() || !trabajoForm.descripcion.trim()) {
      setFeedback({ type: 'err', text: 'El nombre del trabajo y la información son obligatorios.' });
      return;
    }

    const cleanFotos = trabajoForm.fotos.filter((f) => f.url.trim() !== '');
    const cleanVideos = trabajoForm.videos.filter((v) => v.url.trim() !== '');

    const invalidFoto = cleanFotos.find((f) => !isValidMediaUrl(f.url));
    if (invalidFoto) {
      setFeedback({
        type: 'err',
        text: `El enlace de foto no es una URL válida: ${invalidFoto.url}`,
      });
      return;
    }

    const invalidVideo = cleanVideos.find((v) => !isValidMediaUrl(v.url));
    if (invalidVideo) {
      setFeedback({
        type: 'err',
        text: `El enlace de video no es una URL válida: ${invalidVideo.url}`,
      });
      return;
    }

    setSavingTrabajo(true);
    try {
      const payload: TrabajoInput = {
        ...trabajoForm,
        categoria: 'General',
        fecha_trabajo: '',
        fotos: cleanFotos,
        videos: cleanVideos,
      };

      if (editingTrabajoId) {
        await updateTrabajo(editingTrabajoId, payload);
        setFeedback({ type: 'ok', text: 'Trabajo actualizado correctamente.' });
      } else {
        await createTrabajo(payload);
        setFeedback({ type: 'ok', text: 'Nuevo trabajo publicado correctamente.' });
      }
      resetTrabajoForm();
      await loadTrabajos();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo guardar el trabajo.',
      });
    } finally {
      setSavingTrabajo(false);
    }
  };

  const handleToggleTrabajo = async (item: Trabajo) => {
    try {
      await updateTrabajo(item.id, {
        titulo: item.titulo,
        descripcion: item.descripcion,
        categoria: 'General',
        ubicacion: item.ubicacion ?? '',
        fecha_trabajo: '',
        fotos: item.fotos,
        videos: item.videos,
        publicado: !item.publicado,
      });
      await loadTrabajos();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo cambiar el estado.',
      });
    }
  };

  const handleDeleteTrabajo = async (item: Trabajo) => {
    if (!window.confirm(`¿Eliminar permanentemente "${item.titulo}"?`)) return;
    try {
      await deleteTrabajo(item.id);
      if (editingTrabajoId === item.id) resetTrabajoForm();
      setFeedback({ type: 'ok', text: 'Trabajo eliminado.' });
      await loadTrabajos();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo eliminar el trabajo.',
      });
    }
  };

  // --- Handlers Servicios ---
  const handleSeedServicios = async () => {
    setFeedback(null);
    try {
      await seedDefaultServicios();
      await loadServicios();
      setFeedback({ type: 'ok', text: 'Servicios base importados correctamente.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al importar servicios.',
      });
    }
  };

  const resetServicioForm = () => {
    setEditingServicioId(null);
    setServicioForm({ ...EMPTY_SERVICIO_FORM, orden: servicios.length + 1 });
  };

  const startEditServicio = (s: ServicioRecord) => {
    setEditingServicioId(s.id);
    setServicioForm({
      categoria: s.categoria,
      titulo: s.titulo,
      resumen: s.resumen,
      items_titulo: s.items_titulo,
      items: s.items.length > 0 ? s.items : [''],
      nota_titulo: s.nota_titulo ?? '',
      nota_texto: s.nota_texto ?? '',
      imagen_url: s.imagen_url || '/images/card-mantenimiento.jpg',
      orden: s.orden,
      publicado: s.publicado,
    });
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitServicio = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!servicioForm.titulo.trim() || !servicioForm.resumen.trim()) {
      setFeedback({ type: 'err', text: 'Título y descripción del servicio son obligatorios.' });
      return;
    }

    setSavingServicio(true);
    try {
      if (editingServicioId) {
        await updateServicio(editingServicioId, servicioForm);
        setFeedback({ type: 'ok', text: 'Servicio actualizado correctamente.' });
      } else {
        await createServicio(servicioForm);
        setFeedback({ type: 'ok', text: 'Nuevo servicio agregado correctamente.' });
      }
      resetServicioForm();
      await loadServicios();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar el servicio.',
      });
    } finally {
      setSavingServicio(false);
    }
  };

  const handleDeleteServicio = async (s: ServicioRecord) => {
    if (!window.confirm(`¿Eliminar el servicio "${s.titulo}"?`)) return;
    try {
      await deleteServicio(s.id);
      if (editingServicioId === s.id) resetServicioForm();
      setFeedback({ type: 'ok', text: 'Servicio eliminado.' });
      await loadServicios();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al eliminar servicio.',
      });
    }
  };

  // --- Handlers Proyectos & Experiencia ---
  const handleSeedExperiencia = async () => {
    setFeedback(null);
    try {
      await seedDefaultExperiencia();
      await loadExperiencia();
      setFeedback({ type: 'ok', text: 'Instalaciones y experiencia base importadas.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al importar experiencia.',
      });
    }
  };

  const handleAddExp = async (tipo: 'instalacion' | 'experiencia') => {
    const text = tipo === 'instalacion' ? newInstText : newExpText;
    if (!text.trim()) return;
    setFeedback(null);
    try {
      const nextOrder = expItems.filter((i) => i.tipo === tipo).length + 1;
      await createExperienciaItem(tipo, text, nextOrder);
      if (tipo === 'instalacion') setNewInstText('');
      else setNewExpText('');
      await loadExperiencia();
      setFeedback({ type: 'ok', text: 'Elemento agregado correctamente.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al agregar elemento.',
      });
    }
  };

  const handleSaveExpEdit = async (item: ExperienciaItem) => {
    if (!editingExpText.trim()) return;
    try {
      await updateExperienciaItem(item.id, editingExpText, item.publicado);
      setEditingExpId(null);
      setEditingExpText('');
      await loadExperiencia();
      setFeedback({ type: 'ok', text: 'Elemento actualizado.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al actualizar.',
      });
    }
  };

  const handleDeleteExp = async (id: string) => {
    if (!window.confirm('¿Eliminar este elemento?')) return;
    try {
      await deleteExperienciaItem(id);
      await loadExperiencia();
      setFeedback({ type: 'ok', text: 'Elemento eliminado.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al eliminar.',
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#1c1d1d] text-white flex items-center justify-center">
        <p className="text-sm font-semibold">Cargando panel...</p>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#1c1d1d] text-white flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white text-[#1c1d1d] rounded-2xl p-8 shadow-2xl space-y-5">
          <img src="/LOGO_OBSCURO.svg" alt="TEC-MEC H.R." className="h-10 w-auto" />
          <div className="flex items-start gap-3 bg-[#bf1619]/10 text-[#bf1619] p-4 rounded-xl">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-extrabold">Falta configurar Supabase</p>
              <p className="mt-1 text-[#1c1d1d]/80">
                Configura <code className="bg-black/5 px-1.5 py-0.5 rounded">.env</code> y ejecuta{' '}
                <code className="bg-black/5 px-1.5 py-0.5 rounded">supabase/schema.sql</code>.
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#bf1619] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Volver a la página principal
          </Link>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#1c1d1d] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <img src="/LOGO_OBSCURO.svg" alt="TEC-MEC H.R." className="h-10 w-auto" />
            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#bf1619] bg-[#bf1619]/10 px-2.5 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              Admin
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-[#1c1d1d]">Panel de Administración</h1>
          </div>

          {loginError && (
            <div className="bg-[#bf1619]/10 border border-[#bf1619]/30 text-[#bf1619] text-sm font-medium p-3 rounded-xl">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1c1d1d]/75 mb-1.5">
                Correo
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1c1d1d]/75 mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#bf1619] hover:bg-[#9c1114] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              {loggingIn ? 'Ingresando...' : 'Ingresar al Panel'}
            </button>
          </form>

          <div className="pt-2 border-t border-black/10 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1c1d1d]/70 hover:text-[#bf1619]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al sitio público
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const instalaciones = expItems.filter((i) => i.tipo === 'instalacion');
  const experiencias = expItems.filter((i) => i.tipo === 'experiencia');

  return (
    <div className="min-h-screen bg-[#f7f7f8] text-[#1c1d1d]">
      {/* Topbar Admin */}
      <header className="bg-[#1c1d1d] text-white sticky top-0 z-30 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/LOGO_CLARO.svg" alt="TEC-MEC H.R." className="h-9 w-auto" />
            <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider bg-[#bf1619] px-2.5 py-1 rounded-md">
              Administrador
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-white/70">{session.user.email}</span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#bf1619] hover:bg-[#9c1114] px-3 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>

        {/* Pestañas de administración */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 pb-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('trabajos');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              activeTab === 'trabajos'
                ? 'bg-[#bf1619] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Trabajos Realizados
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('servicios');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              activeTab === 'servicios'
                ? 'bg-[#bf1619] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Wrench className="w-4 h-4" />
            Servicios
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('experiencia');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              activeTab === 'experiencia'
                ? 'bg-[#bf1619] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Proyectos y Experiencia
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-sm font-semibold flex items-start gap-2.5 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-[#bf1619]/10 text-[#bf1619] border border-[#bf1619]/30'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* ==================== PESTAÑA 1: TRABAJOS ==================== */}
        {activeTab === 'trabajos' && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <section className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-black/10 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold">
                    {editingTrabajoId ? 'Editar Trabajo Realizado' : 'Cargar Nuevo Trabajo Realizado'}
                  </h1>
                  <p className="text-xs text-[#1c1d1d]/65 mt-0.5">
                    Sin categorías ni fecha: solo nombre del trabajo, información, fotos y videos.
                  </p>
                </div>
                {editingTrabajoId && (
                  <button
                    type="button"
                    onClick={resetTrabajoForm}
                    className="text-xs font-bold text-[#bf1619] hover:underline cursor-pointer"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitTrabajo} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">
                    Nombre del trabajo *
                  </label>
                  <input
                    type="text"
                    required
                    value={trabajoForm.titulo}
                    onChange={(e) => setTrabajoForm({ ...trabajoForm, titulo: e.target.value })}
                    placeholder="Ej. Mantenimiento preventivo grupo electrógeno Cummins 250 kVA"
                    className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">
                      Ubicación (opcional)
                    </label>
                    <input
                      type="text"
                      value={trabajoForm.ubicacion}
                      onChange={(e) =>
                        setTrabajoForm({ ...trabajoForm, ubicacion: e.target.value })
                      }
                      placeholder="Ej. Quito — Sector Norte"
                      className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 pt-5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={trabajoForm.publicado}
                      onChange={(e) =>
                        setTrabajoForm({ ...trabajoForm, publicado: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#bf1619]"
                    />
                    <span className="text-sm font-bold">Visible para el público (Publicado)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">
                    Información del trabajo *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={trabajoForm.descripcion}
                    onChange={(e) =>
                      setTrabajoForm({ ...trabajoForm, descripcion: e.target.value })
                    }
                    placeholder="Describe las actividades realizadas, mediciones, repuestos o pruebas ejecutadas..."
                    className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#bf1619]"
                  />
                </div>

                {/* Fotos */}
                <div className="space-y-3 pt-2 border-t border-black/10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#bf1619]" />
                      Fotos
                    </h2>
                    <button
                      type="button"
                      onClick={() => addMediaRow('fotos')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#bf1619] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar foto
                    </button>
                  </div>

                  {trabajoForm.fotos.map((foto, idx) => {
                    const valid = foto.url.trim() === '' || isValidMediaUrl(foto.url);
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#f7f7f8] border border-black/10 space-y-2.5"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 space-y-2">
                            <input
                              type="url"
                              value={foto.url}
                              onChange={(e) => updateMediaList('fotos', idx, 'url', e.target.value)}
                              placeholder="https://... (enlace de imagen o Drive)"
                              className={`w-full px-3 py-2 bg-white border rounded-lg text-xs focus:outline-none focus:ring-2 ${
                                valid
                                  ? 'border-black/20 focus:ring-[#bf1619]'
                                  : 'border-[#bf1619] focus:ring-[#bf1619]'
                              }`}
                            />
                            <input
                              type="text"
                              value={foto.caption ?? ''}
                              onChange={(e) =>
                                updateMediaList('fotos', idx, 'caption', e.target.value)
                              }
                              placeholder="Descripción breve de la foto (opcional)"
                              className="w-full px-3 py-1.5 bg-white border border-black/15 rounded-lg text-xs"
                            />
                          </div>

                          {foto.url.trim() && valid && (
                            <div className="w-20 h-16 rounded-lg overflow-hidden bg-black/10 shrink-0 border border-black/10">
                              <DriveImage url={foto.url} alt={`Vista ${idx + 1}`} width={320} />
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => removeMediaRow('fotos', idx)}
                            className="p-1.5 text-[#1c1d1d]/50 hover:text-[#bf1619] cursor-pointer"
                            title="Quitar foto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Videos */}
                <div className="space-y-3 pt-2 border-t border-black/10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold flex items-center gap-2">
                      <Film className="w-4 h-4 text-[#bf1619]" />
                      Videos
                    </h2>
                    <button
                      type="button"
                      onClick={() => addMediaRow('videos')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#bf1619] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar video
                    </button>
                  </div>

                  {trabajoForm.videos.map((video, idx) => {
                    const valid = video.url.trim() === '' || isValidMediaUrl(video.url);
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#f7f7f8] border border-black/10 space-y-2.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="flex-1 space-y-2">
                            <input
                              type="url"
                              value={video.url}
                              onChange={(e) =>
                                updateMediaList('videos', idx, 'url', e.target.value)
                              }
                              placeholder="https://... (YouTube, TikTok, Facebook, Drive, etc.)"
                              className={`w-full px-3 py-2 bg-white border rounded-lg text-xs focus:outline-none focus:ring-2 ${
                                valid
                                  ? 'border-black/20 focus:ring-[#bf1619]'
                                  : 'border-[#bf1619] focus:ring-[#bf1619]'
                              }`}
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={video.caption ?? ''}
                                onChange={(e) =>
                                  updateMediaList('videos', idx, 'caption', e.target.value)
                                }
                                placeholder="Título o descripción del video (opcional)"
                                className="flex-1 px-3 py-1.5 bg-white border border-black/15 rounded-lg text-xs"
                              />
                              {video.url.trim() && valid && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewVideoIdx((prev) => (prev === idx ? null : idx))
                                  }
                                  className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#1c1d1d] text-white cursor-pointer"
                                >
                                  {previewVideoIdx === idx ? 'Ocultar' : 'Probar video'}
                                </button>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeMediaRow('videos', idx)}
                            className="p-1.5 text-[#1c1d1d]/50 hover:text-[#bf1619] cursor-pointer"
                            title="Quitar video"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {previewVideoIdx === idx && video.url.trim() && valid && (
                          <div className="rounded-lg overflow-hidden bg-black">
                            <VideoPlayer
                              url={video.url}
                              title={`Vista previa video ${idx + 1}`}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  disabled={savingTrabajo}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#bf1619] hover:bg-[#9c1114] disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {savingTrabajo
                      ? 'Guardando...'
                      : editingTrabajoId
                      ? 'Guardar Cambios'
                      : 'Publicar Trabajo Realizado'}
                  </span>
                </button>
              </form>
            </section>

            <section className="lg:col-span-5 space-y-4">
              <h2 className="text-lg font-extrabold">Trabajos Registrados ({trabajos.length})</h2>
              {trabajosLoading ? (
                <div className="bg-white rounded-2xl p-6 text-sm text-[#1c1d1d]/60 border border-black/10">
                  Cargando listado...
                </div>
              ) : trabajos.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center border border-black/10">
                  <p className="text-sm font-semibold text-[#1c1d1d]/70">
                    Todavía no has cargado ningún trabajo.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {trabajos.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-2xl p-4 border border-black/10 shadow-2xs space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        {item.fotos[0]?.url ? (
                          <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-[#1c1d1d]">
                            <DriveImage url={item.fotos[0].url} alt={item.titulo} width={320} />
                          </div>
                        ) : (
                          <div className="w-20 h-16 rounded-lg shrink-0 bg-[#1c1d1d] text-white flex items-center justify-center">
                            <Film className="w-5 h-5" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                item.publicado
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.publicado ? 'Publicado' : 'Oculto'}
                            </span>
                            <span className="text-[11px] text-[#1c1d1d]/60">
                              {item.fotos.length} foto(s) · {item.videos.length} video(s)
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-extrabold truncate">{item.titulo}</h3>
                          <p className="text-xs text-[#1c1d1d]/70 line-clamp-2 mt-0.5">
                            {item.descripcion}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-black/10 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTrabajo(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#f7f7f8] hover:bg-black/10 cursor-pointer"
                        >
                          {item.publicado ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Ocultar
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Publicar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditTrabajo(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#1c1d1d] text-white hover:bg-black cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTrabajo(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#bf1619]/10 text-[#bf1619] hover:bg-[#bf1619] hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Eliminar
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== PESTAÑA 2: SERVICIOS ==================== */}
        {activeTab === 'servicios' && (
          <div className="space-y-6">
            {serviciosTableMissing ? (
              <div className="bg-white rounded-2xl p-6 border border-[#bf1619]/30 space-y-3">
                <div className="flex items-center gap-2 text-[#bf1619] font-extrabold">
                  <Database className="w-5 h-5" />
                  <span>Actualiza tu SQL en Supabase para habilitar edición de Servicios</span>
                </div>
                <p className="text-sm text-[#1c1d1d]/80">
                  Ejecuta el nuevo contenido de{' '}
                  <code className="bg-black/5 px-1.5 py-0.5 rounded">supabase/schema.sql</code> en
                  el SQL Editor de Supabase para crear la tabla{' '}
                  <code className="bg-black/5 px-1.5 py-0.5 rounded">servicios</code>. Mientras
                  tanto el sitio público muestra los 11 servicios base.
                </p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                <section className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-black/10 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-black/10 pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold">
                        {editingServicioId ? 'Editar Servicio' : 'Agregar Nuevo Servicio'}
                      </h2>
                      <p className="text-xs text-[#1c1d1d]/65">
                        Los cambios se reflejan en las tarjetas, buscador y barra superior.
                      </p>
                    </div>
                    {editingServicioId && (
                      <button
                        type="button"
                        onClick={resetServicioForm}
                        className="text-xs font-bold text-[#bf1619] hover:underline cursor-pointer"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSubmitServicio} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">Categoría *</label>
                        <input
                          type="text"
                          list="categorias-list"
                          required
                          value={servicioForm.categoria}
                          onChange={(e) =>
                            setServicioForm({ ...servicioForm, categoria: e.target.value })
                          }
                          placeholder="Ej. Mantenimiento"
                          className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm"
                        />
                        <datalist id="categorias-list">
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">
                          Título del servicio *
                        </label>
                        <input
                          type="text"
                          required
                          value={servicioForm.titulo}
                          onChange={(e) =>
                            setServicioForm({ ...servicioForm, titulo: e.target.value })
                          }
                          placeholder="Ej. Preventivo de grupos electrógenos"
                          className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-1">Resumen *</label>
                      <textarea
                        rows={3}
                        required
                        value={servicioForm.resumen}
                        onChange={(e) =>
                          setServicioForm({ ...servicioForm, resumen: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">
                          Imagen referencial del Pop-Up
                        </label>
                        <select
                          value={
                            DEFAULT_IMAGE_OPTIONS.some((o) => o.value === servicioForm.imagen_url)
                              ? servicioForm.imagen_url
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) {
                              setServicioForm({ ...servicioForm, imagen_url: e.target.value });
                            }
                          }}
                          className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm bg-white"
                        >
                          {DEFAULT_IMAGE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                          <option value="">Usar enlace personalizado de Google Drive</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase mb-1">
                          O enlace de imagen (Drive / URL)
                        </label>
                        <input
                          type="text"
                          value={servicioForm.imagen_url}
                          onChange={(e) =>
                            setServicioForm({ ...servicioForm, imagen_url: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 border border-black/20 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-black/10">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase">
                          Actividades / Productos incluidos
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setServicioForm((p) => ({ ...p, items: [...p.items, ''] }))
                          }
                          className="text-xs font-bold text-[#bf1619] hover:underline cursor-pointer"
                        >
                          + Agregar ítem
                        </button>
                      </div>

                      {servicioForm.items.map((itemText, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            value={itemText}
                            onChange={(e) => {
                              const next = [...servicioForm.items];
                              next[idx] = e.target.value;
                              setServicioForm({ ...servicioForm, items: next });
                            }}
                            placeholder={`Actividad ${idx + 1}`}
                            className="flex-1 px-3 py-2 border border-black/15 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setServicioForm((p) => ({
                                ...p,
                                items: p.items.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-2 text-[#1c1d1d]/50 hover:text-[#bf1619] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={savingServicio}
                      className="w-full bg-[#bf1619] hover:bg-[#9c1114] text-white font-bold text-sm py-3 rounded-xl cursor-pointer"
                    >
                      {savingServicio
                        ? 'Guardando...'
                        : editingServicioId
                        ? 'Actualizar Servicio'
                        : 'Agregar Servicio'}
                    </button>
                  </form>
                </section>

                <section className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold">
                      Servicios ({servicios.length})
                    </h2>
                    {servicios.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSeedServicios}
                        className="text-xs font-bold bg-[#1c1d1d] hover:bg-[#bf1619] text-white px-3 py-2 rounded-xl cursor-pointer"
                      >
                        Importar 11 servicios base
                      </button>
                    )}
                  </div>

                  {servicios.length === 0 ? (
                    <div className="bg-white rounded-2xl p-6 border border-black/10 text-sm text-[#1c1d1d]/75">
                      No hay servicios guardados aún en la tabla{' '}
                      <code className="bg-black/5 px-1 rounded">servicios</code>. Haz clic en{' '}
                      <strong>“Importar 11 servicios base”</strong> para editarlos fácilmente.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
                      {servicios.map((s) => (
                        <div
                          key={s.id}
                          className="bg-white rounded-2xl p-4 border border-black/10 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase text-[#bf1619]">
                              {s.categoria}
                            </span>
                            <h3 className="text-sm font-extrabold truncate">{s.titulo}</h3>
                            <p className="text-xs text-[#1c1d1d]/65">
                              {s.items.length} ítems incluidos
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditServicio(s)}
                              className="p-2 rounded-lg bg-[#1c1d1d] text-white hover:bg-black cursor-pointer"
                              title="Editar"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteServicio(s)}
                              className="p-2 rounded-lg bg-[#bf1619]/10 text-[#bf1619] hover:bg-[#bf1619] hover:text-white cursor-pointer"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        )}

        {/* ==================== PESTAÑA 3: PROYECTOS Y EXPERIENCIA ==================== */}
        {activeTab === 'experiencia' && (
          <div className="space-y-6">
            {expTableMissing ? (
              <div className="bg-white rounded-2xl p-6 border border-[#bf1619]/30 space-y-3">
                <div className="flex items-center gap-2 text-[#bf1619] font-extrabold">
                  <Database className="w-5 h-5" />
                  <span>Actualiza tu SQL en Supabase para habilitar Proyectos y Experiencia</span>
                </div>
                <p className="text-sm text-[#1c1d1d]/80">
                  Ejecuta el nuevo contenido de{' '}
                  <code className="bg-black/5 px-1.5 py-0.5 rounded">supabase/schema.sql</code> en
                  el SQL Editor de Supabase para crear la tabla{' '}
                  <code className="bg-black/5 px-1.5 py-0.5 rounded">experiencia_items</code>.
                </p>
              </div>
            ) : (
              <>
                {expItems.length === 0 && (
                  <div className="bg-white rounded-2xl p-6 border border-black/10 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-[#1c1d1d]/80">
                      La tabla está vacía. Importa las instalaciones y experiencias iniciales para
                      editarlas o agregar nuevas.
                    </p>
                    <button
                      type="button"
                      onClick={handleSeedExperiencia}
                      className="text-xs font-bold bg-[#bf1619] hover:bg-[#9c1114] text-white px-4 py-2.5 rounded-xl cursor-pointer"
                    >
                      Importar datos base
                    </button>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Columna Instalaciones */}
                  <section className="bg-white rounded-2xl p-6 border border-black/10 space-y-4">
                    <h2 className="text-lg font-extrabold">
                      Instalaciones y proyectos destacados ({instalaciones.length})
                    </h2>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newInstText}
                        onChange={(e) => setNewInstText(e.target.value)}
                        placeholder="Ej. Edificio Corporativo — Guayaquil"
                        className="flex-1 px-3 py-2 border border-black/20 rounded-xl text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddExp('instalacion')}
                        className="px-4 py-2 bg-[#bf1619] text-white text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>

                    <div className="space-y-2">
                      {instalaciones.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#f7f7f8] border border-black/5 flex items-center justify-between gap-2"
                        >
                          {editingExpId === item.id ? (
                            <div className="flex-1 flex gap-2">
                              <input
                                type="text"
                                value={editingExpText}
                                onChange={(e) => setEditingExpText(e.target.value)}
                                className="flex-1 px-2.5 py-1 bg-white border border-black/20 rounded-lg text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveExpEdit(item)}
                                className="px-2.5 py-1 bg-[#1c1d1d] text-white text-xs font-bold rounded-lg cursor-pointer"
                              >
                                Guardar
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm font-medium">{item.texto}</span>
                          )}

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingExpId(item.id);
                                setEditingExpText(item.texto);
                              }}
                              className="p-1.5 text-[#1c1d1d]/60 hover:text-[#1c1d1d] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExp(item.id)}
                              className="p-1.5 text-[#bf1619]/70 hover:text-[#bf1619] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Columna Experiencia técnica */}
                  <section className="bg-white rounded-2xl p-6 border border-black/10 space-y-4">
                    <h2 className="text-lg font-extrabold">
                      Experiencia técnica destacada ({experiencias.length})
                    </h2>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newExpText}
                        onChange={(e) => setNewExpText(e.target.value)}
                        placeholder="Ej. Pruebas de carga con banco resistivo..."
                        className="flex-1 px-3 py-2 border border-black/20 rounded-xl text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddExp('experiencia')}
                        className="px-4 py-2 bg-[#bf1619] text-white text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Agregar
                      </button>
                    </div>

                    <div className="space-y-2">
                      {experiencias.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#f7f7f8] border border-black/5 flex items-center justify-between gap-2"
                        >
                          {editingExpId === item.id ? (
                            <div className="flex-1 flex gap-2">
                              <input
                                type="text"
                                value={editingExpText}
                                onChange={(e) => setEditingExpText(e.target.value)}
                                className="flex-1 px-2.5 py-1 bg-white border border-black/20 rounded-lg text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveExpEdit(item)}
                                className="px-2.5 py-1 bg-[#1c1d1d] text-white text-xs font-bold rounded-lg cursor-pointer"
                              >
                                Guardar
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm font-medium">{item.texto}</span>
                          )}

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingExpId(item.id);
                                setEditingExpText(item.texto);
                              }}
                              className="p-1.5 text-[#1c1d1d]/60 hover:text-[#1c1d1d] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExp(item.id)}
                              className="p-1.5 text-[#bf1619]/70 hover:text-[#bf1619] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
