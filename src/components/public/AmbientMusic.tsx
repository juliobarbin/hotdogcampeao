"use client";

import { useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/ambiente.mp3";

/**
 * Toca a trilha ao abrir o site.
 * Navegadores modernos bloqueiam autoplay com som: tentamos play() na carga
 * e, se falhar, retomamos no primeiro toque/clique do usuário.
 */
export function AmbientMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.55;
    audioRef.current = audio;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    let unlocked = false;

    async function tryPlay() {
      if (!audioRef.current || unlocked) return;
      try {
        await audioRef.current.play();
        unlocked = true;
        setNeedsGesture(false);
      } catch {
        setNeedsGesture(true);
      }
    }

    void tryPlay();

    const unlock = () => {
      void tryPlay();
    };

    // Qualquer interação destrava o áudio se o autoplay foi bloqueado
    const opts = { capture: true } as const;
    window.addEventListener("pointerdown", unlock, opts);
    window.addEventListener("keydown", unlock, opts);
    window.addEventListener("touchstart", unlock, opts);

    return () => {
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      window.removeEventListener("pointerdown", unlock, opts);
      window.removeEventListener("keydown", unlock, opts);
      window.removeEventListener("touchstart", unlock, opts);
      audioRef.current = null;
    };
  }, []);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setNeedsGesture(false);
      } catch {
        setNeedsGesture(true);
      }
    } else {
      audio.pause();
    }
  }

  return (
    <div className="fixed bottom-5 right-4 z-40 md:bottom-8 md:right-6">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pausar música" : "Tocar música do pedido"}
        className="group flex max-w-[220px] items-center gap-3 rounded-full border border-gold/40 bg-ink/95 px-3 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur transition hover:border-gold"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            playing ? "bg-gold text-ink" : "bg-ketchup text-white"
          }`}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          )}
        </span>
        <span className="min-w-0 text-left">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-gold">
            {playing ? "Tocando agora" : needsGesture ? "Toque para ouvir" : "Música"}
          </span>
          <span className="block truncate text-xs font-semibold leading-snug text-cream/85">
            Para ouvir enquanto faz o pedido
          </span>
        </span>
      </button>
    </div>
  );
}
