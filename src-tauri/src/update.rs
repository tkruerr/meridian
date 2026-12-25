// Updater der Windows-App.
//
// Quelle ist das Release "Windows-App" im öffentlichen Repository. Dort liegt neben den beiden
// .exe-Dateien latest.json mit Version, Größe und SHA-256 (tools/build-manifest.mjs). Der Launcher
// entscheidet anhand dieser Angaben, ob es etwas Neues gibt, und ruft dann install_update auf.
//
// Es gibt zwei Wege, je nachdem wie das Spiel hier liegt:
// - installiert (uninstall.exe liegt daneben): neuen Installer laden, ohne Rückfragen starten
//   (/P /R /UPDATE), Spiel beenden. Der Installer startet es danach wieder.
// - einzelne Meridian.exe: neue Datei daneben laden, die laufende umbenennen, neue starten.
//
// Adressen kommen nie aus latest.json, nur Dateigröße und Prüfsumme. Ausgeführt wird eine Datei
// erst, wenn beides stimmt. Fehler gehen als kurzes Kennwort an den Launcher, der sie übersetzt.

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    process::Command,
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
    time::Duration,
};
use tauri::{ipc::Channel, AppHandle, State};

const RELEASE: &str = "https://github.com/tkruerr/meridian/releases/download/windows-app";
const MANIFEST: &str = "latest.json";
/// Damit startet die App nach einem Update. Der Launcher installiert dann nicht gleich noch einmal von
/// selbst, sonst würde ein Update, das nicht durchkommt, Neustart um Neustart auslösen.
const AFTER_UPDATE: &str = "--nach-update";
const MAX_MANIFEST: u64 = 1024 * 1024;
const MAX_DOWNLOAD: u64 = 500 * 1024 * 1024;

#[derive(Clone, Deserialize)]
struct Asset {
    size: u64,
    sha256: String,
}

#[derive(Clone, Deserialize)]
struct Files {
    setup: Asset,
    portable: Asset,
}

#[derive(Default)]
pub struct Updater {
    files: Mutex<Option<Files>>,
    cancelled: AtomicBool,
    busy: AtomicBool,
}

impl Updater {
    /// Laufenden Download abbrechen, etwa weil jemand ohne Update spielen will.
    pub fn cancel(&self) {
        self.cancelled.store(true, Ordering::SeqCst);
    }
}

#[derive(Clone, Serialize)]
pub struct Progress {
    done: u64,
    total: u64,
}

/// Woher Updates kommen. Für den Test in GitHub Actions lässt sich ein Server auf diesem Rechner
/// angeben, nur über die Portnummer, damit daraus nie eine fremde Adresse werden kann.
fn source() -> String {
    match std::env::var("MERIDIAN_UPDATE_TEST_PORT").ok().and_then(|p| p.parse::<u16>().ok()) {
        Some(port) => format!("http://127.0.0.1:{port}"),
        None => RELEASE.to_string(),
    }
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("Meridian-Launcher")
        .connect_timeout(Duration::from_secs(8))
        .read_timeout(Duration::from_secs(20))
        .build()
        .map_err(|e| fail("offline", e))
}

/// Kennwort für den Launcher, die Einzelheiten nur in die Konsole.
fn fail(code: &str, detail: impl std::fmt::Display) -> String {
    eprintln!("Update: {code}: {detail}");
    code.to_string()
}

#[tauri::command]
pub fn after_update() -> bool {
    std::env::args().any(|a| a == AFTER_UPDATE)
}

#[tauri::command]
pub async fn fetch_manifest(updater: State<'_, Updater>) -> Result<serde_json::Value, String> {
    let mut res = client()?
        .get(format!("{}/{MANIFEST}", source()))
        .timeout(Duration::from_secs(15))
        .send()
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|e| fail("offline", e))?;
    let mut body = Vec::new();
    while let Some(chunk) = res.chunk().await.map_err(|e| fail("offline", e))? {
        body.extend_from_slice(&chunk);
        if body.len() as u64 > MAX_MANIFEST {
            return Err(fail("invalid", "latest.json ist zu groß"));
        }
    }
    let value: serde_json::Value = serde_json::from_slice(&body).map_err(|e| fail("invalid", e))?;
    let files = serde_json::from_value::<Files>(value["files"].clone()).map_err(|e| fail("invalid", e))?;
    *updater.files.lock().unwrap() = Some(files);
    Ok(value)
}

/// Neue Version laden, prüfen und einspielen. Klappt es, endet dieses Programm hier.
#[tauri::command]
pub async fn install_update(app: AppHandle, updater: State<'_, Updater>, progress: Channel<Progress>) -> Result<(), String> {
    if updater.busy.swap(true, Ordering::SeqCst) {
        return Err(fail("busy", "Update läuft schon"));
    }
    updater.cancelled.store(false, Ordering::SeqCst);
    let result = install(&app, &updater, progress).await;
    updater.busy.store(false, Ordering::SeqCst);
    result
}

async fn install(app: &AppHandle, updater: &Updater, progress: Channel<Progress>) -> Result<(), String> {
    let files = updater.files.lock().unwrap().clone().ok_or_else(|| fail("invalid", "latest.json fehlt"))?;
    let exe = std::env::current_exe().map_err(|e| fail("write", e))?;
    let installed = is_installed(&exe);
    let (name, asset, target) = if installed {
        let dir = std::env::temp_dir().join("Meridian-Update");
        fs::create_dir_all(&dir).map_err(|e| fail("write", e))?;
        ("Meridian-Setup.exe", files.setup, dir.join("Meridian-Setup.exe"))
    } else {
        ("Meridian.exe", files.portable, with_suffix(&exe, ".neu"))
    };
    download(&format!("{}/{name}", source()), &asset, &target, &updater.cancelled, |done| {
        let _ = progress.send(Progress { done, total: asset.size });
    })
    .await?;

    if installed {
        // /P: nur Fortschrittsbalken, /UPDATE: Verknüpfungen in Ruhe lassen, /R: danach wieder starten
        Command::new(&target).args(["/P", "/UPDATE", "/R", "/ARGS", AFTER_UPDATE]).spawn().map_err(|e| fail("install", e))?;
    } else {
        swap(&exe, &target)?;
        // Erst die Sperre gegen Doppelstarts lösen, sonst beendet sich die neue Version sofort wieder.
        #[cfg(windows)]
        tauri_plugin_single_instance::destroy(app);
        Command::new(&exe).arg(AFTER_UPDATE).spawn().map_err(|e| fail("install", e))?;
    }
    app.exit(0);
    Ok(())
}

async fn download(url: &str, asset: &Asset, target: &Path, cancelled: &AtomicBool, mut report: impl FnMut(u64)) -> Result<(), String> {
    let result = download_inner(url, asset, target, cancelled, &mut report).await;
    if result.is_err() {
        let _ = fs::remove_file(target);
    }
    result
}

async fn download_inner(url: &str, asset: &Asset, target: &Path, cancelled: &AtomicBool, report: &mut impl FnMut(u64)) -> Result<(), String> {
    if asset.size > MAX_DOWNLOAD {
        return Err(fail("invalid", "Datei ist zu groß"));
    }
    let mut res = client()?.get(url).send().await.and_then(|r| r.error_for_status()).map_err(|e| fail("offline", e))?;
    let mut file = fs::File::create(target).map_err(|e| fail("write", e))?;
    let (mut hash, mut done) = (Sha256::new(), 0u64);
    while let Some(chunk) = res.chunk().await.map_err(|e| fail("offline", e))? {
        if cancelled.load(Ordering::SeqCst) {
            return Err("cancelled".into());
        }
        done += chunk.len() as u64;
        if done > asset.size {
            return Err(fail("checksum", "mehr Daten als angekündigt"));
        }
        hash.update(&chunk);
        file.write_all(&chunk).map_err(|e| fail("write", e))?;
        report(done);
    }
    file.sync_all().map_err(|e| fail("write", e))?;
    let sum: String = hash.finalize().iter().map(|b| format!("{b:02x}")).collect();
    if done != asset.size || !sum.eq_ignore_ascii_case(&asset.sha256) {
        return Err(fail("checksum", format!("{done} von {} Byte, SHA-256 {sum}", asset.size)));
    }
    if cancelled.load(Ordering::SeqCst) {
        return Err("cancelled".into());
    }
    Ok(())
}

/// Der Installer legt uninstall.exe neben das Programm, die einzelne Meridian.exe hat keine.
fn is_installed(exe: &Path) -> bool {
    exe.with_file_name("uninstall.exe").is_file()
}

fn with_suffix(path: &Path, suffix: &str) -> PathBuf {
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(suffix);
    path.with_file_name(name)
}

/// Neue Datei an die Stelle der laufenden setzen. Windows lässt eine laufende .exe umbenennen, aber
/// nicht überschreiben. Geht der zweite Schritt schief, kommt die alte Datei zurück.
fn swap(exe: &Path, new: &Path) -> Result<(), String> {
    let old = with_suffix(exe, ".alt");
    let _ = fs::remove_file(&old);
    fs::rename(exe, &old).map_err(|e| fail("write", e))?;
    if let Err(e) = fs::rename(new, exe) {
        let _ = fs::rename(&old, exe);
        return Err(fail("write", e));
    }
    Ok(())
}

/// Reste des letzten Updates wegräumen. Direkt nach dem Neustart kann die alte .exe noch kurz
/// laufen, deshalb im Hintergrund und mit etwas Geduld.
pub fn clean_up() {
    let Ok(exe) = std::env::current_exe() else { return };
    if is_installed(&exe) {
        let _ = fs::remove_dir_all(std::env::temp_dir().join("Meridian-Update"));
        return;
    }
    let old = with_suffix(&exe, ".alt");
    let _ = fs::remove_file(with_suffix(&exe, ".neu"));
    std::thread::spawn(move || {
        for _ in 0..20 {
            if !old.exists() || fs::remove_file(&old).is_ok() {
                return;
            }
            std::thread::sleep(Duration::from_millis(500));
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{io::Read, net::TcpListener};

    fn dir(name: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("meridian-test-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d
    }

    /// Kleiner Server, der genau eine Anfrage mit diesem Inhalt beantwortet.
    fn serve(body: &'static [u8]) -> String {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("http://{}/datei", l.local_addr().unwrap());
        std::thread::spawn(move || {
            let (mut s, _) = l.accept().unwrap();
            let _ = s.read(&mut [0; 2048]);
            let _ = write!(s, "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n", body.len());
            let _ = s.write_all(body);
        });
        url
    }

    fn run(url: &str, size: u64, sha: &str, target: &Path, cancelled: bool) -> Result<(), String> {
        let asset = Asset { size, sha256: sha.into() };
        tauri::async_runtime::block_on(download(url, &asset, target, &AtomicBool::new(cancelled), |_| {}))
    }

    const ABC: &str = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"; // SHA-256 von "abc"

    #[test]
    fn download_nur_mit_passender_pruefsumme() {
        let t = dir("summe").join("neu.exe");
        assert_eq!(run(&serve(b"abc"), 3, ABC, &t, false), Ok(()));
        assert_eq!(fs::read(&t).unwrap(), b"abc");
        // gleiche Länge, anderer Inhalt; zu kurz; zu lang: Die Datei darf nicht liegen bleiben
        for (body, size) in [(&b"abd"[..], 3), (&b"ab"[..], 3), (&b"abcd"[..], 3)] {
            assert_eq!(run(&serve(body), size, ABC, &t, false), Err("checksum".into()));
            assert!(!t.exists());
        }
    }

    #[test]
    fn abbruch_hinterlaesst_nichts() {
        let t = dir("abbruch").join("neu.exe");
        assert_eq!(run(&serve(b"abc"), 3, ABC, &t, true), Err("cancelled".into()));
        assert!(!t.exists());
    }

    #[test]
    fn tausch_ersetzt_die_datei_und_nimmt_fehler_zurueck() {
        let d = dir("tausch");
        let (exe, new) = (d.join("Meridian.exe"), d.join("Meridian.exe.neu"));
        fs::write(&exe, "alt").unwrap();
        fs::write(&new, "neu").unwrap();
        swap(&exe, &new).unwrap();
        assert_eq!(fs::read_to_string(&exe).unwrap(), "neu");
        assert_eq!(fs::read_to_string(d.join("Meridian.exe.alt")).unwrap(), "alt");
        // Die neue Datei fehlt: Das bisherige Spiel muss startbar bleiben
        assert_eq!(swap(&exe, &new), Err("write".into()));
        assert_eq!(fs::read_to_string(&exe).unwrap(), "neu");
    }

    #[test]
    fn erkennt_installierte_fassung() {
        let d = dir("art");
        let exe = d.join("meridian.exe");
        assert!(!is_installed(&exe));
        fs::write(d.join("uninstall.exe"), "").unwrap();
        assert!(is_installed(&exe));
    }
}
