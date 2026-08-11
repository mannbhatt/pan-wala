import { useEffect, useRef } from "react";
import { Leaf } from "lucide-react";
import type { Track } from "./data";
import { fmt } from "./data";

export function QueueOverlay({
  tracks,
  currentId,
  onSelect,
  onClose,
}: {
  tracks: Track[];
  currentId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [onClose]);

  // Bring the playing (or deep-linked) row into view when the sheet opens.
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "nearest" });
  }, [currentId]);

  return (
    <div
      ref={ref}
      id="list"
      role="dialog"
      aria-label="Up next"
      className="glass-chrome mb-2 flex max-h-[min(34vh,12rem)] [@media(max-height:480px)]:max-h-[50vh] flex-col overflow-hidden rounded-2xl p-2 sm:mb-3 sm:ml-auto sm:max-h-[min(38vh,20rem)] sm:w-80"
    >
      <p className="shrink-0 px-2 pb-1 pt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Up Next
      </p>
      {tracks.length === 0 ? (
        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
          Is galli mein aaj kuch nahi baj raha — koi doosri kism chuno.
        </p>
      ) : (
        <ul id="listItems" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {tracks.map((t) => (
            <li key={t.id}>
              <button
                ref={t.id === currentId ? currentRef : undefined}
                onClick={() => onSelect(t.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-foreground/10 active:scale-[0.99] ${
                  t.id === currentId ? "is-current bg-foreground/10" : ""
                }`}
              >
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf/25 text-leaf"
                  aria-hidden
                >
                  <Leaf className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-foreground">{t.title}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">{t.artist}</span>
                </span>
                <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                  {fmt(t.duration)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
