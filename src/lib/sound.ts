// 8비트 효과음 (WebAudio, 외부 파일 없음). 설정은 localStorage에 저장.
type Sfx = 'click' | 'switch' | 'check' | 'copy' | 'open' | 'error' | 'coin';

const KEY = 'pixeltrip:v1:sound';
let enabled = localStorage.getItem(KEY) !== 'off';
let ctx: AudioContext | null = null;
const listeners = new Set<(on: boolean) => void>();

export const isSoundOn = () => enabled;
export function setSoundOn(on: boolean) {
  enabled = on;
  localStorage.setItem(KEY, on ? 'on' : 'off');
  listeners.forEach((l) => l(on));
}
export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

const NOTES: Record<Sfx, [number, number][]> = {
  click: [[660, 0.05]],
  open: [[523, 0.05], [784, 0.07]],
  switch: [[392, 0.05], [523, 0.05], [784, 0.08]],
  check: [[784, 0.05], [1046, 0.09]],
  copy: [[988, 0.04], [1318, 0.07]],
  error: [[220, 0.12]],
  coin: [[988, 0.05], [1319, 0.16]],
};

export function sfx(name: Sfx) {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const [freq, dur] of NOTES[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur;
    }
  } catch {
    /* 오디오 미지원 환경은 조용히 무시 */
  }
}
