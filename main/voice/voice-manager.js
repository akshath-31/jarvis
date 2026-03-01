const { Porcupine, BuiltinKeyword } = require('@picovoice/porcupine-node');
const { Cheetah } = require('@picovoice/cheetah-node');
const { PvRecorder } = require('@picovoice/pvrecorder-node');

let recorder;
let porcupine;
let cheetah;
let isAudioProcessing = false;

// States: 'WAKE_WORD', 'COMMAND'
let currentState = 'WAKE_WORD'; 

let activeTranscript = '';
let onWakeWordDetectedCb = null;
let onCommandHeardCb = null;
let onTranscriptionUpdateCb = null;

function initVoiceEngine(accessKey, onWakeWordDetected, onTranscriptionUpdate, onCommandHeard) {
  if (!accessKey) return;
  
  onWakeWordDetectedCb = onWakeWordDetected;
  onTranscriptionUpdateCb = onTranscriptionUpdate;
  onCommandHeardCb = onCommandHeard;

  try {
    porcupine = new Porcupine(accessKey, [BuiltinKeyword.JARVIS], [0.5]);
    // Endpoint duration defines the silence gap needed to consider the command complete.
    cheetah = new Cheetah(accessKey, { endpointDurationSec: 1.5 });
    
    // Both Porcupine and Cheetah use 512 frameLength.
    recorder = new PvRecorder(porcupine.frameLength);
    
    recorder.start();
    isAudioProcessing = true;
    processAudioFrames();

  } catch (error) {
    console.error('Failed to initialize Voice Engine:', error);
  }
}

async function processAudioFrames() {
  while (isAudioProcessing) {
    try {
      const pcm = await recorder.read();

      if (currentState === 'WAKE_WORD') {
        const keywordIndex = porcupine.process(pcm);
        if (keywordIndex === 0) {
          console.log('Wake word captured. Transitioning to Command STT...');
          currentState = 'COMMAND';
          activeTranscript = '';
          if (onWakeWordDetectedCb) onWakeWordDetectedCb();
        }
      } else if (currentState === 'COMMAND') {
        const [partialTranscript, isEndpoint] = cheetah.process(pcm);
        
        if (partialTranscript) {
          activeTranscript += partialTranscript;
          if (onTranscriptionUpdateCb) onTranscriptionUpdateCb(activeTranscript);
        }

        if (isEndpoint) {
          const flushedTranscript = cheetah.flush();
          activeTranscript += flushedTranscript;
          
          console.log(`Final Command Recognized: ${activeTranscript}`);
          if (onCommandHeardCb) onCommandHeardCb(activeTranscript.trim());
          
          // Revert back to wake word
          activeTranscript = '';
          currentState = 'WAKE_WORD';
        }
      }
    } catch (e) {
      console.error("Audio frame processing error:", e);
      isAudioProcessing = false;
    }
  }
}

function setListeningState(isListening) {
  currentState = isListening ? 'COMMAND' : 'WAKE_WORD';
}

function stopVoiceEngine() {
  isAudioProcessing = false;
  if (recorder) recorder.release();
  if (porcupine) porcupine.release();
  if (cheetah) cheetah.release();
}

module.exports = { initVoiceEngine, setListeningState, stopVoiceEngine };
