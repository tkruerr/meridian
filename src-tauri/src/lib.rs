// Meridian als Desktop-App. Zuerst öffnet sich der Launcher (Fenster "launcher", launcher.html) mit
// Neuigkeiten und Updates, "Spielen" öffnet das Spiel (Fenster "main", index.html). Beide zeigen den
// fertigen Vite-Build (dist/).
// Die ganze Spiellogik läuft wie im Browser im WebView; Spielstände liegen in dessen
// IndexedDB im App-Datenordner (Windows: %LOCALAPPDATA%\de.meridian.spiel). Die Kennung
// "de.meridian.spiel" in tauri.conf.json nie ändern, sonst findet die App ihre Spielstände nicht mehr.

mod update;

use tauri::{AppHandle, Manager, State, WebviewWindowBuilder};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;
use update::Updater;

const DOWNLOAD_PAGE: &str = "https://github.com/tkruerr/meridian/releases/tag/windows-app";

/// Spielstand exportieren: Windows-Dialog "Speichern unter", dann die Datei schreiben.
/// Ersetzt in der App den Browser-Download. Gibt false zurück, wenn abgebrochen wurde.
#[tauri::command]
async fn export_save(app: AppHandle, file_name: String, data: Vec<u8>) -> Result<bool, String> {
    save_as(app, "Spielstand exportieren", "Meridian-Spielstand", "meridian", &file_name, data)
}

/// Erinnerungsbild speichern, sonst wie export_save.
#[tauri::command]
async fn export_picture(app: AppHandle, file_name: String, data: Vec<u8>) -> Result<bool, String> {
    save_as(app, "Bild speichern", "Bild", "jpg", &file_name, data)
}

fn save_as(app: AppHandle, title: &str, kind: &str, ext: &str, file_name: &str, data: Vec<u8>) -> Result<bool, String> {
    let Some(path) = app
        .dialog()
        .file()
        .set_title(title)
        .set_file_name(file_name)
        .add_filter(kind, &[ext])
        .blocking_save_file()
    else {
        return Ok(false);
    };
    let path = path.into_path().map_err(|e| e.to_string())?;
    std::fs::write(&path, data).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Fenster aus tauri.conf.json öffnen.
fn open(app: &AppHandle, label: &str) -> Result<(), String> {
    let config = app.config().app.windows.iter().find(|w| w.label == label).ok_or("Fenster fehlt")?;
    let builder = WebviewWindowBuilder::from_config(app, config).map_err(|e| e.to_string())?;
    // Nur für tools/launcher-windows.mjs: WebView2 fernsteuerbar machen. Der übliche Weg über
    // WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS wirkt nicht, wenn die App wie in GitHub Actions mit
    // Administratorrechten läuft. Der erste Teil ist die Vorgabe von Tauri, die sonst wegfiele.
    #[cfg(windows)]
    let builder = match std::env::var("MERIDIAN_TEST_DEBUG_PORT").ok().and_then(|p| p.parse::<u16>().ok()) {
        Some(port) => builder.additional_browser_args(&format!(
            "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --remote-debugging-port={port}"
        )),
        None => builder,
    };
    builder.build().map(|_| ()).map_err(|e| e.to_string())
}

/// Von einem Fenster zum anderen wechseln. Erst das neue öffnen, dann das alte schließen:
/// Ohne offenes Fenster würde sich die App beenden.
fn switch(app: &AppHandle, from: &str, to: &str) -> Result<(), String> {
    match app.get_webview_window(to) {
        Some(w) => w.set_focus().map_err(|e| e.to_string())?,
        None => open(app, to)?,
    }
    if let Some(old) = app.get_webview_window(from) {
        old.destroy().map_err(|e| e.to_string())?;
    }
    Ok(())
}

// async, weil das Öffnen eines Fensters aus einem synchronen Befehl unter Windows hängen bleibt
#[tauri::command]
async fn start_game(app: AppHandle, updater: State<'_, Updater>) -> Result<(), String> {
    updater.cancel();
    switch(&app, "launcher", "main")
}

#[tauri::command]
async fn open_launcher(app: AppHandle) -> Result<(), String> {
    switch(&app, "main", "launcher")
}

/// Download-Seite im Browser öffnen, falls das Update nicht von selbst klappt.
#[tauri::command]
async fn open_download_page(app: AppHandle) -> Result<(), String> {
    app.opener().open_url(DOWNLOAD_PAGE, None::<&str>).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    // Ein zweiter Doppelklick holt das offene Fenster nach vorn. Zwei laufende Spiele würden sich
    // sonst gegenseitig die automatischen Spielstände überschreiben.
    #[cfg(windows)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _, _| {
        for w in app.webview_windows().values() {
            let _ = w.unminimize();
            let _ = w.set_focus();
        }
    }));
    builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(Updater::default())
        .setup(|app| {
            update::clean_up();
            Ok(open(app.handle(), "launcher")?)
        })
        .invoke_handler(tauri::generate_handler![
            export_save,
            export_picture,
            start_game,
            open_launcher,
            open_download_page,
            update::after_update,
            update::fetch_manifest,
            update::install_update
        ])
        .run(tauri::generate_context!())
        .expect("Meridian konnte nicht gestartet werden");
}
