let activeSample: HTMLAudioElement | null = null;

export function playSampleAudio(player: HTMLAudioElement) {
  if (activeSample && activeSample !== player && !activeSample.paused) {
    activeSample.pause();
  }
  activeSample = player;
  return player.play();
}

export function releaseSampleAudio(player: HTMLAudioElement) {
  if (activeSample !== player) return;
  activeSample = null;
  if (!player.paused) player.pause();
}
