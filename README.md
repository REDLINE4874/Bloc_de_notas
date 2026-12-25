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

## Actualizaciones de escritorio

La aplicación busca actualizaciones al abrirse y también ofrece **Buscar actualizaciones** en Ajustes. Cuando encuentra una versión nueva, muestra una confirmación antes de descargarla e instalarla.

El updater está configurado para consultar:

```text
https://github.com/REDLINE4874/Bloc_de_notas/releases/latest/download/latest.json
```

Antes de publicar una versión:

1. Actualiza la versión de `src-tauri/tauri.conf.json` y compila.
2. Firma los artefactos usando la clave privada generada para el updater.
3. Publica `latest.json` y los artefactos firmados como assets del release de GitHub.
4. No publiques ni confirmes en Git la clave privada ni su contraseña.

En PowerShell, una compilación firmada puede iniciarse con las rutas de la clave y contraseña almacenadas fuera del repositorio:

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY_PATH = "C:\Users\Fireb\.copilot\session-state\33fa3704-dc4c-4cf7-868e-8f34819d7a29\files\tauri-updater.key"
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = Get-Content "C:\Users\Fireb\.copilot\session-state\33fa3704-dc4c-4cf7-868e-8f34819d7a29\files\tauri-updater-password.txt" -Raw
Set-Location "C:\Users\Fireb\Videos\REPOSITORIOS\REPOS PERSONAL\Bloc_de_notas\src-tauri"
cargo tauri build
```

Tauri genera los artefactos updater y sus firmas cuando `bundle.createUpdaterArtifacts` está habilitado. El archivo `latest.json` y los artefactos correspondientes deben subirse al mismo release cuyo URL usa `plugins.updater.endpoints`.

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

# empaquetacion de app

importante cargar las key al compilar si marcar un error de que no encontro llaves
$key = Get-Content "C:\Users\Fireb\.copilot\session-state\33fa3704-dc4c-4cf7-868e-8f34819d7a29\files\tauri-updater.key" -Raw
$password = (Get-Content "C:\Users\Fireb\.copilot\session-state\33fa3704-dc4c-4cf7-868e-8f34819d7a29\files\tauri-updater-password.txt" -Raw).Trim()

$env:TAURI_SIGNING_PRIVATE_KEY = $key
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = $password

cd "C:\Users\Fireb\Videos\REPOSITORIOS\REPOS PERSONAL\Bloc_de_notas\src-tauri"
cargo tauri build