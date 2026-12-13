// Meridian als Desktop-App: ein Fenster, das den fertigen Vite-Build (dist/) zeigt.
// Die ganze Spiellogik läuft wie im Browser im WebView; Spielstände liegen in dessen
// IndexedDB im App-Datenordner (Windows: %LOCALAPPDATA%\de.meridian.spiel). Die Kennung
// "de.meridian.spiel" in tauri.conf.json nie ändern, sonst findet die App ihre Spielstände nicht mehr.

use tauri_plugin_dialog::DialogExt;

/// Spielstand exportieren: Windows-Dialog "Speichern unter", dann die Datei schreiben.
/// Ersetzt in der App den Browser-Download. Gibt false zurück, wenn abgebrochen wurde.
#[tauri::command]
async fn export_save(app: tauri::AppHandle, file_name: String, data: Vec<u8>) -> Result<bool, String> {
    let Some(path) = app
        .dialog()
        .file()
        .set_title("Spielstand exportieren")
        .set_file_name(&file_name)
        .add_filter("Meridian-Spielstand", &["meridian"])
        .blocking_save_file()
    else {
        return Ok(false);
    };
    let path = path.into_path().map_err(|e| e.to_string())?;
    std::fs::write(&path, data).map_err(|e| e.to_string())?;
    Ok(true)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![export_save])
        .run(tauri::generate_context!())
        .expect("Meridian konnte nicht gestartet werden");
}
