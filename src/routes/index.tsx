import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Bell, Info, Settings, RefreshCw, Share2, Feather } from "lucide-react";
import { toast } from "sonner";
import shopImg from "@/assets/paan-shop.jpg";
import shopImgMobile from "@/assets/paan-shop-mobile.jpg";
import { BUMPERS, CATEGORIES, SHAYARIS, tracks as ALL_TRACKS } from "@/components/paan/data";
import { PlayerBar } from "@/components/paan/PlayerBar";
import { QueueOverlay } from "@/components/paan/QueueOverlay";
import { useYouTubeRadio } from "@/components/paan/useYouTubeRadio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "पान वाला Radio — Retro Hindi Radio from the Corner Adda" },
      {
        name: "description",
        content:
          "Paan Wala Radio streams retro Bollywood, ghazals, qawwali and lo-fi desi from a dusk-lit paan shop. Pull up a stool, chew a meetha, press play.",
      },
      { property: "og:title", content: "पान वाला Radio — Retro Hindi Radio from the Corner Adda" },
      {
        property: "og:description",
        content: "Retro Bollywood, ghazals and lo-fi desi, streaming from the corner paan shop.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://panwala-radio.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://panwala-radio.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MusicPlaylist",
          name: "पान वाला Radio",
          description:
            "Retro Bollywood, sufi & ghazal, Hindustani classical, Punjabi folk and Hindi lofi, streaming from the corner paan shop.",
          url: "https://panwala-radio.lovable.app/",
          numTracks: ALL_TRACKS.length,
        }),
      },
    ],
  }),
  component: Index,
});

/** Synthesized shop bell — no audio file, layers over the music without ducking it. */
function ringBell() {
  const Ctx = window.AudioContext ?? (window as any).webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 1200;
  osc.connect(gain).connect(ctx.destination);
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
  setTimeout(() => void ctx.close(), 900);
}

function Index() {
  const radio = useYouTubeRadio("yt-player");
  const [queueOpen, setQueueOpen] = useState(false);
  const [bumper, setBumper] = useState(0);
  const [clock, setClock] = useState("");
  const [listeners, setListeners] = useState<number | null>(null);

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date()
          .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
          .toLowerCase(),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Simulated presence counter — NOT real listener data.
  useEffect(() => {
    let count = 40 + Math.floor(Math.random() * 35);
    setListeners(count);
    const id = setInterval(() => {
      count += Math.random() > 0.5 ? 1 : 0;
      setListeners(count);
    }, 60000 + Math.random() * 40000); // 60s to 100s
    return () => clearInterval(id);
  }, []);

  const shuffleBumper = () =>
    setBumper((b) => {
      if (BUMPERS.length < 2) return b;
      let n = b;
      while (n === b) n = Math.floor(Math.random() * BUMPERS.length);
      return n;
    });

  useEffect(() => {
    const id = setInterval(shuffleBumper, 60000);
    return () => clearInterval(id);
  }, []);

  // A shared ?track= link opens the queue so the visitor sees where they landed.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("track");
    if (id && ALL_TRACKS.some((t) => t.id === id)) setQueueOpen(true);
  }, []);

  const [shayariIndex, setShayariIndex] = useState(0);

  const showShayari = useCallback(() => {
    setShayariIndex((prev) => {
      const next = (prev + 1) % SHAYARIS.length;
      toast(SHAYARIS[next], {
        id: "shayari-toast",
        icon: "✒️",
        duration: 4000,
        className: "font-display text-base whitespace-pre-line",
      });
      return next;
    });
  }, []);

  const shareCurrentTrack = useCallback(async () => {
    const t = radio.track;
    const url = `${location.origin}${location.pathname}?track=${t.id}`;
    const shareData = {
      title: `${t.title} — Paan Wala Radio`,
      text: `Sun raha hoon "${t.title}" par Paan Wala Radio pe. Aa jao adde pe.`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        /* user cancelled, ignore */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied — bhej do doston ko");
    } catch {
      toast("Copy nahi hua — link manually copy karo");
    }
  }, [radio.track]);

  // Supplemental desktop shortcuts; the on-screen buttons stay the primary controls.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case " ":
          e.preventDefault();
          radio.togglePlay();
          break;
        case "ArrowRight":
          radio.next();
          break;
        case "ArrowLeft":
          radio.prev();
          break;
        default:
          if (e.key.toLowerCase() === "s") radio.toggleShuffle();
          else if (e.key.toLowerCase() === "l") setQueueOpen((q) => !q);
          else if (e.key.toLowerCase() === "m") radio.toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [radio]);

  const topIcon =
    "glass-chrome grid size-11 place-items-center rounded-full text-foreground/85 transition-all hover:text-foreground active:scale-95 sm:size-8";

  return (
    <main className="dark relative h-[100dvh] w-full overflow-hidden bg-background font-sans text-foreground">
      <picture className="absolute inset-0 size-full">
        <source media="(max-width: 639px)" srcSet={shopImgMobile} />
        <source media="(min-width: 640px)" srcSet={shopImg} />
        <img
          src={shopImg}
          alt="Illustration of a paan shop at dusk"
          className="size-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.18_0.03_180/0.55)] via-transparent to-[oklch(0.16_0.03_180/0.72)]" />

      {/* Hidden audio engine */}
      <div className="pointer-events-none absolute size-px overflow-hidden opacity-0">
        <div id="yt-player" className="pointer-events-none opacity-0" />
      </div>

      <div className="relative flex h-[100dvh] flex-col">
        {/* Top chrome */}
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-3 sm:grid-cols-3 sm:p-5">
          <span
            id="clock"
            suppressHydrationWarning
            className="glass-chrome justify-self-start rounded-full px-3 py-1.5 text-[11px] tabular-nums tracking-wide text-foreground/90"
          >
            {clock}
          </span>
          <span
            aria-live="polite"
            className="glass-chrome order-3 col-span-2 flex items-center justify-center gap-2 justify-self-center rounded-full px-3 py-1.5 text-[11px] text-foreground/90 sm:order-none sm:col-span-1"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf" />
              <span className="relative inline-flex size-1.5 rounded-full bg-leaf" />
            </span>
            <span id="listeners" suppressHydrationWarning>
              {listeners ?? ""}
            </span>{" "}
            सुन रहे हैं
          </span>
          <div className="flex items-center gap-2 justify-self-end">
            <button aria-label="Ring the shop bell" onClick={ringBell} className={`${topIcon} sm:!hidden`}>
              <Bell className="size-4" />
            </button>
            <button
              aria-label="Share this track"
              onClick={shareCurrentTrack}
              className={`${topIcon} sm:!hidden`}
            >
              <Share2 className="size-4" />
            </button>
            <button aria-label="Settings" className={topIcon}>
              <Settings className="size-4" />
            </button>
            <button aria-label="About this radio" className={topIcon}>
              <Info className="size-4" />
            </button>
          </div>
        </header>

        {/* Wordmark on the art */}
        <section className="flex flex-1 flex-col items-center px-4 pt-6 [@media(max-height:480px)]:pt-2 sm:pt-10">
          <h1 className="logo-title">
            पान वाला
          </h1>
          <p className="text-scrim mt-2 text-center text-[10px] font-medium uppercase tracking-[0.42em] text-foreground/80 [@media(max-height:480px)]:hidden sm:text-xs">
            Paan Wala Radio
          </p>

          {/* Category row 
          <div className="-mx-4 mt-6 w-full max-w-3xl overflow-x-auto px-4 [scrollbar-width:none] [@media(max-height:480px)]:mt-3 sm:mt-8 [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max items-center gap-2 pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => radio.setCategory(c.id)}
                  aria-pressed={radio.category === c.id}
                  className={`min-h-11 shrink-0 rounded-full px-4 py-1.5 text-[11px] transition-all active:scale-95 sm:min-h-0 sm:px-3 ${
                    radio.category === c.id
                      ? "bg-amber text-background"
                      : "glass-chrome text-foreground/85 hover:text-foreground"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>*/}
        </section>

        {/* Bottom chrome */}
        <div className="px-3 pb-3 sm:px-5 sm:pb-5">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-center gap-2 pb-2">
            <p
              id="bumperText"
              aria-live="polite"
              className="text-scrim truncate text-center text-sm italic text-foreground/85 sm:text-xl"
            >
              {radio.error ?? BUMPERS[bumper]!}
            </p>
            <button
              id="bumperNext"
              aria-label="Shuffle tagline"
              onClick={shuffleBumper}
              className="grid size-11 shrink-0 place-items-center rounded-full text-foreground/70 transition-all hover:text-foreground active:scale-95 [@media(max-height:480px)]:size-6 sm:size-6"
            >
              <RefreshCw className="size-3" />
            </button>
          </div>

          <div className="mx-auto w-full max-w-4xl">
            {queueOpen && (
              <QueueOverlay
                tracks={radio.list}
                currentId={radio.track.id}
                onSelect={(id) => {
                  radio.selectTrack(id);
                  setQueueOpen(false);
                }}
                onClose={() => setQueueOpen(false)}
              />
            )}
            <div className="flex items-end gap-2 sm:gap-3">
              <button
                aria-label="Show Shayari"
                onClick={showShayari}
                className="glass-chrome mb-1 hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] text-foreground/90 transition-all hover:text-foreground active:scale-95 sm:flex"
              >
                <Feather className="size-3.5" />
                <span className="hidden sm:inline">Shayari</span>
              </button>
              <div className="min-w-0 flex-1">
                <PlayerBar
                  track={radio.track}
                  playing={radio.playing}
                  ready={radio.ready}
                  current={radio.current}
                  duration={radio.duration}
                  volume={radio.volume}
                  shuffleOn={radio.shuffleOn}
                  queueOpen={queueOpen}
                  onToggle={radio.togglePlay}
                  onPrev={radio.prev}
                  onNext={radio.next}
                  onShuffle={radio.toggleShuffle}
                  onSeek={radio.seek}
                  onVolume={radio.changeVolume}
                  onQueueToggle={() => setQueueOpen((q) => !q)}
                  onShare={shareCurrentTrack}
                />
              </div>
            </div>
          </div>

          <footer className="mx-auto mt-2 flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-2 gap-y-0.5 [@media(max-height:480px)]:hidden text-[9px] text-foreground/40 sm:justify-end sm:text-[10px]">
            <span>Streaming powered by YouTube. No copyright infringement intended.</span>
            <span className="flex gap-2">
              <a href="/terms" className="hover:text-foreground/70">
                Terms
              </a>
              <a href="/privacy" className="hover:text-foreground/70">
                Privacy
              </a>
              <a href="/feedback" className="hover:text-foreground/70">
                Feedback
              </a>
            </span>
          </footer>
        </div>
      </div>
    </main>
  );
}
