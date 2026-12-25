use tauri::Manager;
use tauri_plugin_updater::UpdaterExt;

#[derive(Clone, serde::Serialize)]
struct UpdateInfo {
  available: bool,
  current_version: String,
  version: String,
  body: Option<String>,
}

struct PendingUpdate(std::sync::Mutex<Option<tauri_plugin_updater::Update>>);

#[tauri::command]
async fn check_for_update(
  app: tauri::AppHandle,
  pending: tauri::State<'_, PendingUpdate>,
) -> Result<Option<UpdateInfo>, String> {
  let update = app
    .updater()
    .map_err(|error| error.to_string())?
    .check()
    .await
    .map_err(|error| error.to_string())?;

  let Some(update) = update else {
    *pending.0.lock().map_err(|_| "No se pudo acceder al estado de actualizaciones.".to_string())? = None;
    return Ok(None);
  };

  let info = UpdateInfo {
    available: true,
    current_version: update.current_version.clone(),
    version: update.version.clone(),
    body: update.body.clone(),
  };
  *pending.0.lock().map_err(|_| "No se pudo acceder al estado de actualizaciones.".to_string())? = Some(update);
  Ok(Some(info))
}

#[tauri::command]
async fn install_update(pending: tauri::State<'_, PendingUpdate>) -> Result<(), String> {
  let update = pending
    .0
    .lock()
    .map_err(|_| "No se pudo acceder al estado de actualizaciones.".to_string())?
    .take()
    .ok_or_else(|| "No hay una actualización pendiente.".to_string())?;

  update
    .download_and_install(|_, _| {}, || {})
    .await
    .map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
    .manage(PendingUpdate(std::sync::Mutex::new(None)))
    .invoke_handler(tauri::generate_handler![check_for_update, install_update])
    .setup(|app| {
      // Asigna el logo de la app explícitamente a la ventana nativa y a la barra de tareas.
      let icon = tauri::image::Image::from_bytes(include_bytes!("../icons/icon.png"))?;
      if let Some(window) = app.get_webview_window("main") {
        window.set_icon(icon)?;
      }

      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
