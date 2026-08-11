import {
  Leaf,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  ListMusic,
  Volume2,
  VolumeX,
  Share2,
  MoreHorizontal,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Track } from "./data";
import { fmt } from "./data";

type Props = {
  track: Track;
  playing: boolean;
  ready: boolean;
  current: number;
  duration: number;
  volume: number;
  shuffleOn: boolean;
  queueOpen: boolean;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onSeek: (fraction: number) => void;
  onVolume: (v: number) => void;
  onQueueToggle: () => void;
  onShare: () => void;
};

const THUMB_SIZES = ["hqdefault", "mqdefault", "default"] as const;

function Cover({ videoId, playing }: { videoId: string; playing: boolean }) {
  const [step, setStep] = useState(0);
  const failed = step >= THUMB_SIZES.length;
  const ringRef = useRef<HTMLSpanElement>(null);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);

  useEffect(() => setStep(0), [videoId]);

  useEffect(() => {
    let lastTime = performance.now();
    let req: number;
    const update = (time: number) => {
      const dt = Math.min(time - lastTime, 100); // cap dt to prevent huge jumps
      lastTime = time;

      const targetV = playing ? (360 / 6000) : 0; // degrees per ms (6s per rotation)
      velocityRef.current += (targetV - velocityRef.current) * (dt * 0.003); // lerp velocity

      rotationRef.current = (rotationRef.current + velocityRef.current * dt) % 360;

      if (ringRef.current) {
        ringRef.current.style.transform = `rotate(${rotationRef.current}deg)`;
      }
      req = requestAnimationFrame(update);
    };
    req = requestAnimationFrame(update);
    return () => cancelAnimationFrame(req);
  }, [playing]);

  return (
    <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 ring-1 ring-white/20 sm:size-12">
      {failed ? (
        <span className="size-4 text-white sm:size-5" aria-hidden />
      ) : (
        <img
          id="cover"
          src={`https://i.ytimg.com/vi/${videoId}/${THUMB_SIZES[step]}.jpg`}
          onError={() => setStep((s) => s + 1)}
          alt=""
          aria-hidden
          className={`size-full scale-[1.45] object-cover transition-opacity duration-700 ease-in-out ${playing ? "opacity-100" : "opacity-80"}`}
        />
      )}
      <span
        ref={ringRef}
        aria-hidden
        className={`absolute inset-0 rounded-full border-t border-dashed border-amber/70 transition-opacity duration-700 ease-in-out ${playing ? "opacity-100" : "opacity-0"
          }`}
      />
    </div>
  );
}

export function PlayerBar({
  track,
  playing,
  ready,
  current,
  duration,
  volume,
  shuffleOn,
  queueOpen,
  onToggle,
  onPrev,
  onNext,
  onShuffle,
  onSeek,
  onVolume,
  onQueueToggle,
  onShare,
}: Props) {
  const [volOpen, setVolOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const seekRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const fraction = duration ? Math.min(1, current / duration) : 0;
  const pct = fraction * 100;
  const iconBtn =
  "grid size-8 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white active:scale-95 sm:size-10";

  const fractionFromEvent = (clientX: number) => {
    const el = seekRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (draggingRef.current) onSeek(fractionFromEvent(e.clientX));
    };
    const up = () => {
      draggingRef.current = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [onSeek]);

  return (
    <div
      className={`player-bar w-full transition-opacity duration-500 !rounded-full !px-5 !py-4 sm:!px-[0.9rem] sm:!py-[0.4rem] ${
        ready ? "" : "opacity-40 grayscale-[0.3]"
      }`}
    >
      <Cover videoId={track.id} playing={playing} />

      <div className="min-w-0 flex-1">
        <p id="title" className="truncate text-xs font-medium text-foreground sm:text-sm">
          {track.title}
        </p>
        <p id="artist" className="truncate text-[11px] text-muted-foreground">
          {ready ? track.artist : "Radio warm ho raha hai…"}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <div
            id="seek"
            ref={seekRef}
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            onPointerDown={(e) => {
              draggingRef.current = true;
              onSeek(fractionFromEvent(e.clientX));
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") onSeek(Math.min(1, fraction + 0.02));
              if (e.key === "ArrowLeft") onSeek(Math.max(0, fraction - 0.02));
            }}
            className="-my-2 flex h-4 min-w-0 flex-1 cursor-pointer items-center"
          >
            <div className="h-[2px] w-full rounded-full bg-foreground/15">
              <div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <span className="hidden shrink-0 text-[10px] tabular-nums text-muted-foreground sm:block">
            {fmt(current)} / {fmt(duration)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0 sm:gap-1">
        <button
          id="shuffle"
          aria-label="Shuffle"
          aria-pressed={shuffleOn}
          onClick={onShuffle}
          className={`${iconBtn} hidden sm:grid ${shuffleOn ? "bg-amber/25 text-amber" : ""}`}
        >
          <Shuffle className="size-4" />
        </button>
        <button id="prev" aria-label="Previous track" onClick={onPrev} className={iconBtn}>
          <SkipBack className="size-4" />
        </button>
        <button
          id="play"
          aria-label={playing ? "Pause" : "Play"}
          onClick={onToggle}
          disabled={!ready}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-slate-900 transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:size-12"
        >
          {playing ? <Pause className="size-4 sm:size-5 fill-current" /> : <Play className="size-4 sm:size-5 fill-current" />}
        </button>
        <button id="next" aria-label="Next track" onClick={onNext} className={iconBtn}>
          <SkipForward className="size-4" />
        </button>

        <button
          id="share"
          aria-label="Share this track"
          onClick={onShare}
          className={`${iconBtn} hidden sm:grid`}
        >
          <Share2 className="size-4" />
        </button>

        <div className="relative sm:hidden">
          <button
            aria-label="More options"
            onClick={() => setMoreOpen(!moreOpen)}
            className={`${iconBtn} ${moreOpen ? "bg-foreground/15 text-foreground" : ""}`}
          >
            <MoreHorizontal className="size-4" />
          </button>
          {moreOpen && (
            <div className="glass-chrome absolute bottom-11 left-1/2 flex -translate-x-1/2 flex-col gap-2 rounded-full p-1">
              <button
                aria-label="Share this track"
                onClick={() => {
                  onShare();
                  setMoreOpen(false);
                }}
                className={iconBtn}
              >
                <Share2 className="size-4" />
              </button>
              <button
                aria-label="Shuffle"
                onClick={() => {
                  onShuffle();
                  setMoreOpen(false);
                }}
                className={`${iconBtn} ${shuffleOn ? "bg-amber/25 text-amber" : ""}`}
              >
                <Shuffle className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className="relative hidden sm:block"
          onMouseEnter={() => setVolOpen(true)}
          onMouseLeave={() => setVolOpen(false)}
        >
          <button
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            onClick={() => onVolume(volume === 0 ? 70 : 0)}
            className={iconBtn}
          >
            {volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          {volOpen && (
            <div className="glass-chrome absolute bottom-11 left-1/2 -translate-x-1/2 rounded-full px-3 py-2">
              <input
                aria-label="Volume level"
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => onVolume(Number(e.target.value))}
                className="h-1 w-24 accent-amber"
              />
            </div>
          )}
        </div>

        <button
          id="listBtn"
          aria-label="Toggle up next"
          aria-pressed={queueOpen}
          aria-expanded={queueOpen}
          onClick={onQueueToggle}
          className={`${iconBtn} ${queueOpen ? "bg-foreground/15 text-foreground" : ""}`}
        >
          <ListMusic className="size-4" />
        </button>
      </div>
    </div>
  );
}
