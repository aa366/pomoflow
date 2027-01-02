import type { AudioSource } from "expo-audio";

type ExpoAudioPlayer = {
  loop: boolean;
  volume: number;
  play: () => void;
  pause: () => void;
  remove: () => void;
};

let player: ExpoAudioPlayer | null = null;

function resolveSource(uri: string | null): AudioSource {
  if (!uri) return require("../../assets/sounds/433221.mp3");
  if (uri === "builtin:459875") return require("../../assets/sounds/459875.mp3");
  if (uri === "builtin:496366") return require("../../assets/sounds/496366.mp3");
  if (uri === "builtin:576275") return require("../../assets/sounds/576275.mp3");
  return uri;
}

export async function playCompletionSound(uri: string | null) {
  try {
    const { createAudioPlayer, setAudioModeAsync } = await import("expo-audio");
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
    });
    stopCompletionSound();
    player = createAudioPlayer(resolveSource(uri));
    player.loop = true;
    player.volume = 1;
    player.play();
  } catch {
    stopCompletionSound();
  }
}

export function stopCompletionSound() {
  if (!player) return;
  player.pause();
  player.remove();
  player = null;
}
