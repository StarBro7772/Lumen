let mediaRecorder;
let audioChunks = [];

export async function startListening() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  mediaRecorder = new MediaRecorder(stream, {
    mimeType: "audio/webm"
  });

  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };

  mediaRecorder.onstop = async () => {
    const blob = new Blob(audioChunks, { type: "audio/webm" });
    const arrayBuffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const text = await window.__TAURI__.invoke("stt_process", { audio: bytes });

    console.log("STT:", text);
  };

  audioChunks = [];
  mediaRecorder.start();
}

export function stopListening() {
  if (mediaRecorder) {
    mediaRecorder.stop();
  }
}
