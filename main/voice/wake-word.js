const { Porcupine, BuiltinKeyword } = require('@picovoice/porcupine-node');
const { PvRecorder } = require('@picovoice/pvrecorder-node');

let recorder;
let porcupine;
let isListening = false;

/**
 * Initializes the Wake Word detector using Porcupine.
 * Note: Requires a valid Picovoice AccessKey in production.
 * @param {string} accessKey - The Picovoice Access Key
 * @param {function} onWakeWordDetected - Callback when "Jarvis" is heard
 */
function startWakeWordDetection(accessKey, onWakeWordDetected) {
  if (!accessKey || accessKey === 'YOUR_PICOVOICE_ACCESS_KEY') {
    console.warn("Wake word detection disabled: No valid Picovoice AccessKey provided. Edit main.js to set your key.");
    return;
  }

  try {
    porcupine = new Porcupine(accessKey, [BuiltinKeyword.JARVIS], [0.5]);
    recorder = new PvRecorder(porcupine.frameLength);
    
    recorder.start();
    console.log('Listening for wake word "Jarvis"...');
    isListening = true;

    // Start background listening loop
    processAudioFrames(onWakeWordDetected);

  } catch (error) {
    console.error('Failed to initialize Wake Word engine:', error);
  }
}

async function processAudioFrames(onWakeWordDetected) {
  while (isListening) {
    try {
      const pcm = await recorder.read();
      const keywordIndex = porcupine.process(pcm);
      
      if (keywordIndex === 0) {
        console.log('Wake word "Jarvis" detected!');
        onWakeWordDetected();
      }
    } catch (e) {
      console.error("Audio frame processing error:", e);
      isListening = false;
    }
  }
}

function stopWakeWordDetection() {
  isListening = false;
  if (recorder) recorder.release();
  if (porcupine) porcupine.release();
}

module.exports = { startWakeWordDetection, stopWakeWordDetection };
