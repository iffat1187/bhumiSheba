let activeSample: HTMLAudioElement | null = null;

export function pauseActiveSample() {
  if (activeSample && !activeSample.paused) activeSample.pause();
}

export function playSampleAudio(player: HTMLAudioElement) {
  if (activeSample !== player) pauseActiveSample();
  activeSample = player;
  return player.play();
}

export function releaseSampleAudio(player: HTMLAudioElement) {
  if (activeSample !== player) return;
  activeSample = null;
  if (!player.paused) player.pause();
}
