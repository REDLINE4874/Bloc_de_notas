# Notas

Aplicación de notas disponible como sitio web instalable (PWA) y como aplicación de escritorio empaquetada con Tauri 2. La interfaz está hecha con HTML, CSS y JavaScript; la sincronización de cuentas y notas usa Supabase.

## Funciones

- Crear y organizar notas en la biblioteca, con pestañas abiertas y nota activa sincronizadas entre dispositivos.
- Buscar texto dentro de una nota y editar contenido con formato enriquecido.
- Insertar bloques de código con resaltado de sintaxis mediante Highlight.js.
- Compartir notas por nombre de usuario.
- Usar la aplicación como PWA desde el navegador o instalarla como aplicación de escritorio para Windows con Tauri.
- Mostrar el logo de Notas como icono de la aplicación empaquetada y como favicon/PWA.

## Estructura

```text
.
├── frontend/
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── service-worker.js
│   ├── assets/icons/       # Logo e iconos de la PWA
│   └── src/
│       ├── css/            # Estilos de la aplicación
│       └── js/             # Autenticación, editor, biblioteca y utilidades
├── src-tauri/
│   ├── tauri.conf.json     # Configuración de ventana y empaquetado
│   ├── icons/              # Iconos usados por los instaladores de escritorio
│   └── src/                # Aplicación nativa Tauri
└── supabase/               # Scripts SQL del esquema compartido
```

## Desarrollo web local

Desde la raíz del proyecto:

```powershell
py -m http.server 5501 --directory frontend
```

Abre `http://localhost:5501/`. No abras `index.html` con `file://`; la autenticación de Supabase requiere un origen HTTP. Agrega `http://localhost:5501/**` a **Authentication > URL Configuration > Redirect URLs** en Supabase para que funcionen los enlaces de recuperación de contraseña.

## Compilar y empaquetar para Windows con Tauri

### Requisitos

- Windows 10/11.
- Rust y Cargo instalados con el *Visual Studio C++ Build Tools* (incluye el enlazador de MSVC y el Windows SDK).
- WebView2 Runtime, normalmente ya incluido en Windows 10/11.
- Tauri CLI 2. Instálalo una vez desde la raíz del proyecto:

```powershell
cargo install tauri-cli --version "^2.0"
```

### Ejecutar la aplicación en modo desarrollo

Desde la raíz del repositorio:

```powershell
Set-Location src-tauri
cargo tauri dev
```

### Crear los instaladores de producción

Desde la raíz del repositorio:

```powershell
Set-Location src-tauri
cargo tauri build
```

Los instaladores y bundles se generan dentro de `src-tauri/target/release/bundle/` (por ejemplo, en las carpetas `msi` o `nsis`, según los targets disponibles). Para volver a la raíz en la misma terminal:

```powershell
Set-Location ..
```

La configuración de `src-tauri/tauri.conf.json` usa directamente `../frontend` como contenido web y empaqueta los iconos de `src-tauri/icons/`. Al iniciar, Tauri también asigna explícitamente `src-tauri/icons/icon.png` a la ventana nativa y a la barra de tareas. Actualiza esos iconos cuando cambie el logo de la aplicación.

## Supabase

Notas conserva la URL y la clave pública `anon` configuradas en `frontend/src/js/auth/supabase-config.js`. La aplicación comparte con Manual el proyecto, las cuentas, las tablas, las notas compartidas y las políticas RLS; la sesión local de una app no se transfiere automáticamente a la otra. No reemplaces la clave por una clave `service_role`.

Los scripts de `supabase/` documentan el esquema compartido: `notes.sql` configura las notas, `profiles.sql` los perfiles, `note-sharing.sql` el compartir por nombre de usuario y `note-tab-states.sql` sincroniza las pestañas abiertas y la nota activa. Si la base de datos ya está configurada, vuelve a ejecutar `notes.sql` para añadir las columnas del modo desarrollador; el script es idempotente y conserva las notas existentes.

## Publicación web

Publica el contenido de `frontend/` como raíz del sitio. El manifiesto y el service worker mantienen la instalación PWA y su caché separadas de Manual. Notas se mantiene en este repositorio independiente y no requiere una copia dentro del repositorio de Manual.

Los estilos se importan desde `src/css/estilos.css`. Los scripts JavaScript se cargan como scripts clásicos en el orden declarado en `index.html`, ya que comparten el estado central de la aplicación.

## Publicar una versión para Windows

El workflow `.github/workflows/release-tauri.yml` compila los instaladores de Tauri y los adjunta a una GitHub Release al subir un tag `vX.Y.Z`. El tag debe coincidir con `version` en `src-tauri/tauri.conf.json` (actualmente `0.1.0`).

Después de actualizar esa versión y subir los cambios, crea y publica el tag desde PowerShell:

```powershell
git tag v0.1.0
git push origin v0.1.0
```

La acción crea la Release con los instaladores de Windows configurados en Tauri y genera las notas de publicación. Usa el `GITHUB_TOKEN` integrado de Actions con permiso de escritura sobre Releases; no requiere agregar secretos.
