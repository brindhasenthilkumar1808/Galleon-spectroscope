export function createAudio() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return { start() {}, click() {} };
  let audioContext = null;
  let started = false;

  function start() {
    if (started) return;
    started = true;
    audioContext = new AudioContextType();
    const filter = audioContext.createBiquadFilter();
    const ambience = audioContext.createGain();
    filter.type = "lowpass";
    filter.frequency.value = 170;
    ambience.gain.value = 0.018;
    filter.connect(ambience);
    ambience.connect(audioContext.destination);

    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) channel[i] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    noise.connect(filter);
    noise.start();

    for (const [frequency, volume] of [[48, 0.16], [73, 0.08]]) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = volume;
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
    }
  }

  function click() {
    if (!audioContext || audioContext.state !== "running") return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(420, now);
    oscillator.frequency.exponentialRampToValueAtTime(150, now + 0.12);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }

  return { start, click };
}
