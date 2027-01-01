import { useCallback, useEffect, useState } from "react";
import musicUrl from "../assets/music.mp3";

// 模块级单例：SPA 路由切换时音频不中断
let audio: HTMLAudioElement | null = null;
let listeners: Array<(playing: boolean) => void> = [];

function getAudio() {
  if (!audio) {
    audio = new Audio(musicUrl);
    audio.loop = true;
    audio.volume = 0.55;
    audio.preload = "none";
    audio.addEventListener("play", () => notify(true));
    audio.addEventListener("pause", () => notify(false));
  }
  return audio;
}

function notify(playing: boolean) {
  for (const fn of listeners) fn(playing);
}

export function useMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.55);

  useEffect(() => {
    const a = getAudio();
    setIsPlaying(!a.paused);
    const fn = (p: boolean) => setIsPlaying(p);
    listeners.push(fn);
    return () => {
      listeners = listeners.filter(l => l !== fn);
    };
  }, []);

  const toggle = useCallback(() => {
    const a = getAudio();
    if (a.paused) {
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    getAudio().volume = v;
  }, []);

  return { isPlaying, toggle, volume, setVolume };
}