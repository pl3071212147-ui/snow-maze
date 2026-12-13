// Tiny WebAudio beeps: step, wall bump, snowflake pickup, finish jingle.
// No audio files, so the game stays fully offline.

let audioCtx = null;
let soundOn = true;

export function setSoundOn(on) { soundOn = on; }
export function isSoundOn() { return soundOn; }

export function beep(freq, seconds) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
  } catch (e) { /* audio unavailable: play silently */ }
}
