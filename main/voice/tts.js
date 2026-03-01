const { execFile } = require('child_process');

/**
 * Uses Windows built-in SpeechSynthesizer via PowerShell to speak text out loud.
 * @param {string} text - The text to speak.
 */
function speak(text) {
  return new Promise((resolve, reject) => {
    if (!text) return resolve();

    // 1. Strip newlines as they break inline PowerShell commands.
    // 2. Escape single quotes (powershell uses '' to escape ' inside a 'string')
    const safeText = text.replace(/\n/g, ' ').replace(/'/g, "''");
    
    const psCommand = `Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).Speak('${safeText}');`;
    
    // Using execFile avoids cmd.exe's double-quote shell injection vulnerabilities
    execFile('powershell', ['-Command', psCommand], { windowsHide: true }, (error) => {
      if (error) {
        console.error('TTS Error:', error);
        return reject(error);
      }
      resolve();
    });
  });
}

module.exports = { speak };
