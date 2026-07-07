use std::env;
use std::fs;
use std::io::Write;
use std::process::{Command, Stdio};

pub fn synthesize_voice(text: &str) -> Vec<u8> {
    let piper_exe = "resources/piper/piper.exe";
    let model_path = "resources/piper/ro_RO-mihai-medium.onnx";

    // Fișier WAV temporar, cu nume unic (bazat pe PID-ul procesului curent)
    let mut temp_path = env::temp_dir();
    temp_path.push(format!("lumen_tts_{}.wav", std::process::id()));

    // Pornește Piper ca subproces
    let mut child = Command::new(piper_exe)
        .arg("--model")
        .arg(model_path)
        .arg("--output_file")
        .arg(&temp_path)
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .expect("Failed to start Piper process");

    // Trimite textul pe stdin, apoi închide pipe-ul (altfel Piper așteaptă la nesfârșit)
    {
        let stdin = child.stdin.as_mut().expect("Failed to open Piper stdin");
        stdin
            .write_all(text.as_bytes())
            .expect("Failed to write to Piper stdin");
    }

    let status = child.wait().expect("Failed to wait on Piper process");
    if !status.success() {
        panic!("Piper process failed with status: {}", status);
    }

    // Citește WAV-ul generat
    let audio_bytes = fs::read(&temp_path).expect("Failed to read Piper output WAV");

    // Curățenie: șterge fișierul temporar
    let _ = fs::remove_file(&temp_path);

    audio_bytes
}