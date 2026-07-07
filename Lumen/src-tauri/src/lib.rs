use reqwest;
use serde::{Deserialize, Serialize};

// ---------------------------
// GROQ RESPONSE STRUCTS
// ---------------------------
#[derive(Deserialize)]
struct GroqResponse {
    choices: Vec<Choice>,
}

#[derive(Deserialize)]
struct Choice {
    message: Message,
}

#[derive(Deserialize)]
struct Message {
    content: String,
}

// ---------------------------
// CLOUD MODEL (GROQ)
// ---------------------------
#[tauri::command]
async fn send_message(message: String) -> Result<String, String> {
    let api_key = "Your_API_Key_Here!";

    let client = reqwest::Client::new();

    let body = serde_json::json!({
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {
                "role": "system",
                "content": "Ești Lumen, un asistent personal inteligent. Ești concis, precis și vorbești în limba utilizatorului."
            },
            {
                "role": "user",
                "content": message
            }
        ]
    });

    let response = client
        .post("https://api.groq.com/openai/v1/chat/completions")
        .header("Authorization", format!("Bearer {}", api_key))
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let groq_response: GroqResponse = response
        .json()
        .await
        .map_err(|e| e.to_string())?;

    Ok(groq_response.choices[0].message.content.clone())
}

// ---------------------------
// VOICE MODULES
// ---------------------------
mod voice;

#[tauri::command]
fn stt_process(audio: Vec<u8>) -> String {
    let pcm = voice::audio::convert_to_pcm(&audio);
    voice::stt::transcribe_audio(pcm)
}

#[tauri::command]
fn tts_process(text: String) -> Vec<u8> {
    voice::tts::synthesize_voice(&text)
}

// ---------------------------
// TAURI ENTRYPOINT
// ---------------------------
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            send_message,
            stt_process,
            tts_process
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
