/**
 * Lightweight celebration sound synthesizer (Web Audio API) & reduced-motion-safe confetti burst.
 * Zero external audio/image URLs required.
 */

const SOUND_PREF_KEY = 'hoctot4_sound_enabled_v1';

export function isSoundEnabled(): boolean {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage error
  }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  volume = 0.12
) {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Crisp cheerful chime when student answers correctly */
export function playCorrectChime(): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 587.33, 0, 0.14, 'triangle', 0.11); // D5
    playTone(ctx, 880.0, 0.09, 0.22, 'triangle', 0.12); // A5
  } catch {
    // Silent fallback
  }
}

/** Gentle low soft tap when student answers wrong (never harsh) */
export function playSoftErrorTone(): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 293.66, 0, 0.16, 'sine', 0.08); // D4
    playTone(ctx, 246.94, 0.08, 0.18, 'sine', 0.07); // B3
  } catch {
    // Silent fallback
  }
}

/** Warm 4-note victory fanfare for 10/10 exam score, level up, or reward unlock */
export function playVictoryFanfare(): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.11); // C5
    playTone(ctx, 659.25, 0.11, 0.14, 'triangle', 0.12); // E5
    playTone(ctx, 783.99, 0.22, 0.16, 'triangle', 0.12); // G5
    playTone(ctx, 1046.5, 0.34, 0.36, 'triangle', 0.14); // C6
  } catch {
    // Silent fallback
  }
}

/** Lightweight GPU-friendly canvas confetti burst (respects prefers-reduced-motion) */
export function launchConfettiBurst(particleCount = 55): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.scale(dpr, dpr);

  const colors = ['#0284C7', '#F59E0B', '#10B981', '#EC4899', '#6366F1', '#F97316'];
  const particles = Array.from({ length: particleCount }).map(() => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    const speed = 6 + Math.random() * 9;
    return {
      x: w * (0.25 + Math.random() * 0.5),
      y: h * 0.38,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      alpha: 1,
    };
  });

  const startTime = performance.now();
  const duration = 2000;

  const tick = (now: number) => {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      p.vy += 0.28; // gravity
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.alpha = Math.max(0, 1 - elapsed / duration);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (elapsed < duration) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(tick);
}
