import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tracks as ALL_TRACKS, type Track } from "./data";

const MAX_CONSECUTIVE_FAILURES = 5;
const API_SRC = "https://www.youtube.com/iframe_api";

type YTPlayer = {
  loadVideoById: (id: string) => void;
  cueVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  setVolume: (v: number) => void;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<any> | null = null;
function loadApi(): Promise<any> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    if (!document.querySelector(`script[src="${API_SRC}"]`)) {
      const s = document.createElement("script");
      s.src = API_SRC;
      document.head.appendChild(s);
    }
  });
  return apiPromise;
}

const DEFAULT_TITLE = "पान वाला Radio — Retro Hindi Radio from the Corner Adda";

/** Index of the ?track= deep-linked song, or 0 when absent/unknown. */
function deepLinkIndex() {
  if (typeof window === "undefined") return 0;
  const id = new URLSearchParams(window.location.search).get("track");
  const i = id ? ALL_TRACKS.findIndex((t) => t.id === id) : -1;
  return i >= 0 ? i : 0;
}

export function useYouTubeRadio(elementId: string) {
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffleOn, setShuffleOn] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [muted, setMuted] = useState(false);
  const prevVolume = useRef(70);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("sab");

  const brokenIds = useRef<Set<string>>(new Set());
  const failures = useRef(0);
  const indexRef = useRef(0);
  const shuffleRef = useRef(false);
  const categoryRef = useRef("sab");
  categoryRef.current = category;
  shuffleRef.current = shuffleOn;

  const list = useMemo(
    () => (category === "sab" ? ALL_TRACKS : ALL_TRACKS.filter((t) => t.category.includes(category))),
    [category],
  );

  /** Indices (into the full array) that the current filter draws from. */
  const poolIndices = useCallback(() => {
    const cat = categoryRef.current;
    const pool = ALL_TRACKS.map((t, i) => ({ t, i })).filter(
      ({ t }) => (cat === "sab" || t.category.includes(cat)) && !brokenIds.current.has(t.id),
    );
    return pool.length ? pool.map((p) => p.i) : ALL_TRACKS.map((_, i) => i);
  }, []);

  const loadTrack = useCallback((i: number, opts: { autoplay: boolean }) => {
    const n = ALL_TRACKS.length;
    const idx = ((i % n) + n) % n;
    indexRef.current = idx;
    setCurrentIndex(idx);
    setCurrent(0);
    setDuration(ALL_TRACKS[idx]!.duration || 0);
    const t = ALL_TRACKS[idx]!;
    const p = playerRef.current;
    if (!p) return;
    if (opts.autoplay) p.loadVideoById(t.id);
    else p.cueVideoById(t.id);
  }, []);

  const next = useCallback(() => {
    const pool = poolIndices();
    if (shuffleRef.current) {
      const options = pool.filter((i) => i !== indexRef.current);
      const pick = (options.length ? options : pool)[Math.floor(Math.random() * (options.length || pool.length))]!;
      loadTrack(pick, { autoplay: true });
      return;
    }
    const at = pool.indexOf(indexRef.current);
    const nextIdx = at === -1 ? pool[0]! : pool[(at + 1) % pool.length]!;
    loadTrack(nextIdx, { autoplay: true });
  }, [loadTrack, poolIndices]);

  const prev = useCallback(() => {
    const pool = poolIndices();
    const at = pool.indexOf(indexRef.current);
    const prevIdx = at === -1 ? pool[pool.length - 1]! : pool[(at - 1 + pool.length) % pool.length]!;
    loadTrack(prevIdx, { autoplay: true });
  }, [loadTrack, poolIndices]);

  // Boot the IFrame API player once.
  useEffect(() => {
    let cancelled = false;
    loadApi().then((YT) => {
      if (cancelled || playerRef.current) return;
      playerRef.current = new YT.Player(elementId, {
        height: "1",
        width: "1",
        playerVars: { playsinline: 1, controls: 0, disablekb: 1, modestbranding: 1, rel: 0 },
        events: {
          onReady: () => {
            setReady(true);
            playerRef.current?.setVolume(volume);
            loadTrack(deepLinkIndex(), { autoplay: false });
          },
          onStateChange: (e: { data: number }) => {
            const S = window.YT.PlayerState;
            setPlaying(e.data === S.PLAYING);
            if (e.data === S.PLAYING) {
              failures.current = 0;
              setError(null);
            }
            if (e.data === S.ENDED) next();
          },
          onError: () => {
            brokenIds.current.add(ALL_TRACKS[indexRef.current]!.id);
            failures.current += 1;
            if (failures.current >= MAX_CONSECUTIVE_FAILURES) {
              setError("Radio's having trouble right now — try again in a bit.");
              setPlaying(false);
              return;
            }
            setTimeout(() => next(), 300);
          },
        },
      });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elementId]);

  // Poll playback position.
  useEffect(() => {
    const id = setInterval(() => {
      const p = playerRef.current;
      if (!p?.getDuration) return;
      const dur = p.getDuration();
      if (!dur) return;
      setDuration(dur);
      setCurrent(p.getCurrentTime());
    }, 250);
    return () => clearInterval(id);
  }, []);

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (p.getPlayerState() === window.YT.PlayerState.PLAYING) p.pauseVideo();
    else p.playVideo();
  }, []);

  const seek = useCallback((fraction: number) => {
    const p = playerRef.current;
    if (!p?.getDuration) return;
    const dur = p.getDuration();
    if (!dur) return;
    const f = Math.min(1, Math.max(0, fraction));
    p.seekTo(f * dur, true);
    setCurrent(f * dur);
  }, []);

  const changeVolume = useCallback((v: number) => {
    setVolume(v);
    setMuted(v === 0);
    if (v > 0) prevVolume.current = v;
    playerRef.current?.setVolume(v);
  }, []);

  const toggleMute = useCallback(() => {
    setVolume((v) => {
      const nextVol = v === 0 ? prevVolume.current || 70 : 0;
      if (v > 0) prevVolume.current = v;
      playerRef.current?.setVolume(nextVol);
      setMuted(nextVol === 0);
      return nextVol;
    });
  }, []);

  const selectTrack = useCallback(
    (id: string) => {
      const i = ALL_TRACKS.findIndex((t) => t.id === id);
      if (i >= 0) loadTrack(i, { autoplay: true });
    },
    [loadTrack],
  );

  const toggleShuffle = useCallback(() => setShuffleOn((s) => !s), []);

  const track: Track = ALL_TRACKS[currentIndex]!;

  // Tab title mirrors playback; resets when paused so a stale state doesn't linger.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = playing ? `▶ ${track.title} — Paan Wala Radio` : DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [playing, track.title]);

  return {
    ready,
    track,
    list,
    playing,
    shuffleOn,
    current,
    duration,
    volume,
    muted,
    error,
    category,
    setCategory,
    togglePlay,
    next,
    prev,
    seek,
    changeVolume,
    toggleMute,
    selectTrack,
    toggleShuffle,
  };
}
