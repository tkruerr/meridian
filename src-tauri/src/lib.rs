// Meridian als Desktop-App: ein Fenster, das den fertigen Vite-Build (dist/) zeigt.
// Die ganze Spiellogik läuft wie im Browser im WebView; Spielstände liegen in dessen
// IndexedDB im App-Datenordner (Windows: %LOCALAPPDATA%\de.meridian.spiel).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Meridian konnte nicht gestartet werden");
}
