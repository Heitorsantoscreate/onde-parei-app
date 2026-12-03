import { Platform } from 'react-native';

// Toca um alerta sonoro suave via Web Audio API quando executado no navegador
export function tocarSomNotificacao() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const agora = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, agora);
    gain1.gain.setValueAtTime(0.16, agora);
    gain1.gain.exponentialRampToValueAtTime(0.001, agora + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(agora);
    osc1.stop(agora + 0.35);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, agora + 0.18);
    gain2.gain.setValueAtTime(0.16, agora + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, agora + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(agora + 0.18);
    osc2.stop(agora + 0.55);
  } catch (e) {
    // Ignora caso o navegador bloqueie reprodução automática
  }
}
