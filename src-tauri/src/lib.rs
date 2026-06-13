mod db;
mod state;
mod commands;

use state::AppState;
use db::init_db;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      
      // Initialize database
      let db = init_db().expect("Failed to initialize database");
      let app_state = AppState::new(db);
      app.manage(app_state);
      
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      commands::get_trades,
      commands::save_trade,
      commands::update_trade,
      commands::delete_trade,
      commands::get_alerts,
      commands::save_alert,
      commands::delete_alert,
      commands::toggle_alert,
      commands::get_alert_history,
      commands::get_chat_history,
      commands::save_chat_message,
      commands::get_watchlist,
      commands::save_watchlist,
      commands::get_config,
      commands::set_config,
      commands::http_get,
      commands::http_post,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
