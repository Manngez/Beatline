import { useEffect, useState, type RefObject } from "react";

export interface DeckClockProps {
  playing: boolean;
  motion: boolean;
  audioRef?: RefObject<HTMLAudioElement | null>;
}

export function useDeckTime({playing, motion, audioRef}: DeckClockProps) {
  const [time, setTime] = useState({ seconds: 0, fraction: 0 });
  useEffect(() => {
    // Read the existing element only. The silent home screen has its own demo clock.
    if (!audioRef) {
      if (!motion || !playing) return;
      const timer = window.setInterval(() => setTime(prev => {
        const seconds = (prev.seconds + 1) % 220;
        return { seconds, fraction: seconds / 220 };
      }), 1000);
      return () => clearInterval(timer);
    }
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => {
      const t = audio.ended ? 0 : audio.currentTime;
      setTime({ seconds: Math.floor(t), fraction: audio.duration ? t / audio.duration : 0 });
    };
    update();
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("ended", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("ended", update);
    };
  }, [audioRef, playing, motion]);

  return time;
}
