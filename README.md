# TEC-MEC H.R. — Sitio Web Corporativo e Interactivo

Aplicación web desarrollada con **React + TypeScript + Tailwind CSS + Supabase**, utilizando enlaces de **Google Drive** para la carga de fotografías y videos de trabajos realizados.

## Roles del sistema
1. **Usuario (Visitante público):** Navega toda la información corporativa, los 11 servicios técnicos interactivos, marcas, experiencia, galería multimedia de trabajos realizados y enlaces directos a teléfonos, WhatsApp, correo y redes sociales. No requiere inicio de sesión.
2. **Administrador (`/admin`):** Acceso único autenticado con Supabase Auth para publicar, editar, ocultar o eliminar trabajos realizados mediante texto y enlaces de Google Drive.

## Configuración de Supabase
1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre el **SQL Editor** y ejecuta el archivo `supabase/schema.sql`.
3. En **Authentication → Providers → Email**, desactiva **Enable sign ups** para impedir registros públicos.
4. En **Authentication → Users → Add user**, crea el usuario único del Administrador.
5. Copia `.env.example` a `.env` y completa tus credenciales:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-supabase-anon-key
   ```

## Cómo compartir fotos y videos desde Google Drive
En Google Drive, selecciona la foto o video → **Compartir** → en *Acceso general* elige **Cualquier persona con el enlace (Lector)** → **Copiar enlace** y pégalo en el panel `/admin`.

## Comandos locales
```bash
npm install
npm run dev
npm run build
```
