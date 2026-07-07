// ---------------------------
// OVERLAY CONNECTING ANIMATION
// ---------------------------
console.log("Lumen main.js loaded");

const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlay-text");
const cursor = document.getElementById("cursor");

const chars = "@#&$%?/=+*";

if (overlay) {
  function decrypt(text, onDone) {
    let index = 0;
    function step() {
      let output = "";
      for (let i = 0; i < text.length; i++) {
        output += i < index ? text[i] : chars[Math.floor(Math.random() * chars.length)];
      }
      overlayText.innerText = output;
      index++;
      if (index <= text.length) {
        setTimeout(step, 60);
      } else {
        if (onDone) onDone();
      }
    }
    step();
  }

  function loopConnecting(onStop) {
    decrypt("Connecting...", () => {
      const randomDelay = 2500 + Math.random() * 1000;
      const timeout = setTimeout(() => {
        loopConnecting(onStop);
      }, randomDelay);
      loopConnecting.currentTimeout = timeout;
    });
  }

  const totalTime = 8000 + Math.random() * 4000;
  loopConnecting();

  setTimeout(() => {
    clearTimeout(loopConnecting.currentTimeout);

    cursor.style.animation = "none";
    cursor.style.transition = "opacity 0.3s ease";
    cursor.style.opacity = "0";

    setTimeout(() => {
      decrypt("Connected", () => {
        setTimeout(() => {
          overlayText.style.transition = "opacity 0.5s ease";
          overlayText.style.opacity = "0";

          setTimeout(() => {
            overlay.style.transition = "opacity 0.6s ease";
            overlay.style.opacity = "0";
            setTimeout(() => {
              overlay.style.display = "none";
            }, 600);
          }, 500);
        }, 2000);
      });
    }, 300);
  }, totalTime);
}

// ---------------------------
// SIDE PANELS
// ---------------------------
function toggleBtn(button, panel) {
  const toggleButton = document.getElementById(button);
  const side = document.querySelector(panel);

  toggleButton.addEventListener("click", () => {
    side.classList.toggle("full");
    console.log("Button clicked");
  });
}

toggleBtn("toggleBtn-left", "div.left-panel");
toggleBtn("toggleBtn-right", "div.right-panel");

// ---------------------------
// VOICE HOLD-TO-TALK (existing)
// ---------------------------
import { startListening, stopListening } from "./js/voice.js";

// FIX: ID-ul corect este "Lumen-core"
const core = document.getElementById("Lumen-core");

if (core) {
  core.addEventListener("mousedown", () => startListening());
  core.addEventListener("mouseup", () => stopListening());
}

// ---------------------------
// DEMO TALK BUTTON
// ---------------------------
async function demoTalk() {
  console.log("🎤 Înregistrare...");

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);

  let chunks = [];

  recorder.ondataavailable = (e) => chunks.push(e.data);

  recorder.onstop = async () => {
    console.log("⏳ Procesare audio...");

    // 1. audio → bytes
    const blob = new Blob(chunks, { type: "audio/wav" });
    const buffer = await blob.arrayBuffer();
    const bytes = Array.from(new Uint8Array(buffer));

    // 2. STT
    const text = await window.__TAURI__.invoke("stt_process", { audio: bytes });
    console.log("🗣️ STT:", text);

    // 3. Groq model
    const reply = await window.__TAURI__.invoke("send_message", { message: text });
    console.log("🤖 MODEL:", reply);

    // 4. TTS
    const audioBytes = await window.__TAURI__.invoke("tts_process", { text: reply });

    const audioBlob = new Blob([new Uint8Array(audioBytes)], {
      type: "audio/wav",
    });
    const url = URL.createObjectURL(audioBlob);

    const audio = new Audio(url);
    audio.play();

    console.log("🔊 Redare audio...");
  };

  recorder.start();
  setTimeout(() => recorder.stop(), 3000);
}

window.demoTalk = demoTalk;
