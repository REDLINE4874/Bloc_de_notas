use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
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
