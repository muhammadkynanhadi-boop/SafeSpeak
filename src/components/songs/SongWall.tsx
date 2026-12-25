"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import type { WallSong } from "@/lib/song-types";
import { SongCard } from "./SongCard";

type Props = {
  songs: WallSong[];
  onOpen: (song: WallSong, opener: HTMLElement) => void;
  /** True while the player or the form is open: the wall stops moving. */
  paused: boolean;
  reducedMotion: boolean;
};

type Geometry = { pitch: number; gap: number; row: number; cols: number; rows: number };

const DRAG_THRESHOLD = 7;
const DRIFT = { x: -16, y: -9 }; // px per second, left and up
const FRICTION = 3.2; // speed *= exp(-3.2 * seconds)
const KEY_SPEED = 900; // px per second added by one arrow key press

const mod = (n: number, m: number) => ((n % m) + m) % m;

function geometryFor(width: number, height: number): Geometry {
  const phone = width <= 640;
  const pitch = phone ? 176 : 250;
  const gap = phone ? 18 : 26;
  const row = pitch + (phone ? 76 : 82);
  return { pitch, gap, row, cols: Math.ceil(width / pitch) + 3, rows: Math.ceil(height / row) + 3 };
}

/**
 * The song for a column and row: (column * 7 + row) mod songs. When 7 would put a cover next to
 * itself (for example with exactly 7 songs), another small multiplier is used.
 */
function multiplierFor(n: number): number {
  for (const m of [7, 5, 3, 11, 13]) {
    if (m % n !== 0 && (m - 1) % n !== 0 && (m + 1) % n !== 0) return m;
  }
  return 7;
}

/** Where slot (i, j) of the recycled grid sits for the current offset. */
function place(i: number, j: number, ox: number, oy: number, g: Geometry) {
  const baseC = Math.floor(-ox / g.pitch) - 1;
  const c = baseC + mod(i - baseC, g.cols);
  const shift = mod(c, 2) === 1 ? g.row / 2 : 0;
  const baseR = Math.floor((-oy - shift) / g.row) - 1;
  const r = baseR + mod(j - baseR, g.rows);
  return { c, r, x: c * g.pitch + ox, y: r * g.row + oy + shift };
}

/**
 * An endless wall. Only enough cards to cover the screen plus a margin are created; as they
 * leave one side they wrap to the other with new content. Cards move with translate3d, set
 * directly on the elements each frame, so React only re-renders when a card wraps.
 */
export function SongWall({ songs, onOpen, paused, reducedMotion }: Props) {
  const t = useTranslations("songs");
  const wallRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [slots, setSlots] = useState<{ c: number; r: number }[]>([]);
  const slotsRef = useRef<{ c: number; r: number }[]>([]);

  const offset = useRef({ x: 26, y: 26 });
  const velocity = useRef({ x: 0, y: 0 });
  const touched = useRef(false); // the drift stops for good after the first interaction
  const hovering = useRef(false);
  const pausedRef = useRef(paused);
  const reducedRef = useRef(reducedMotion);
  const drag = useRef<{ id: number; startX: number; startY: number; lastX: number; lastY: number; moved: boolean; samples: { x: number; y: number; t: number }[] } | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    reducedRef.current = reducedMotion;
  }, [paused, reducedMotion]);

  const n = songs.length;
  const mult = multiplierFor(n);

  // Size the grid to the wall.
  useLayoutEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const measure = () => setGeo(geometryFor(el.clientWidth, el.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Moves every card to its place, and re-renders only if one wrapped to new content. */
  const layout = useCallback(() => {
    if (!geo) return;
    const { x: ox, y: oy } = offset.current;
    let changed = false;
    const next = slotsRef.current.length === geo.cols * geo.rows ? slotsRef.current.slice() : [];
    for (let j = 0; j < geo.rows; j++) {
      for (let i = 0; i < geo.cols; i++) {
        const k = j * geo.cols + i;
        const p = place(i, j, ox, oy, geo);
        const el = cardRefs.current[k];
        if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        if (!next[k] || next[k].c !== p.c || next[k].r !== p.r) {
          next[k] = { c: p.c, r: p.r };
          changed = true;
        }
      }
    }
    if (changed) {
      slotsRef.current = next;
      setSlots(next);
    }
  }, [geo]);

  // After React renders new slots, put the cards back in place before paint.
  useLayoutEffect(() => {
    layout();
  }, [layout, slots]);

  // Animation loop: glide after a drag, or drift until the first interaction.
  useEffect(() => {
    if (!geo) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const v = velocity.current;
      if (!drag.current?.moved && !pausedRef.current) {
        if (Math.abs(v.x) > 4 || Math.abs(v.y) > 4) {
          offset.current.x += v.x * dt;
          offset.current.y += v.y * dt;
          const k = Math.exp(-FRICTION * dt);
          v.x *= k;
          v.y *= k;
          layout();
        } else if (!touched.current && !hovering.current && !reducedRef.current) {
          offset.current.x += DRIFT.x * dt;
          offset.current.y += DRIFT.y * dt;
          layout();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [geo, layout]);

  // Wheel and trackpad. Needs a non-passive listener to stop the browser from scrolling.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      touched.current = true;
      velocity.current = { x: 0, y: 0 };
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      offset.current.x -= e.deltaX * scale;
      offset.current.y -= e.deltaY * scale;
      layout();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [layout]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touched.current = true;
    velocity.current = { x: 0, y: 0 };
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
    };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) <= DRAG_THRESHOLD) return;
      // More than 7px: this is a drag, and must not open a song.
      d.moved = true;
      setDragging(true);
      wallRef.current?.setPointerCapture(e.pointerId);
    }
    offset.current.x += e.clientX - d.lastX;
    offset.current.y += e.clientY - d.lastY;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    d.samples = d.samples.filter((s) => e.timeStamp - s.t < 100);
    layout();
  }

  function endDrag(e: PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
    setDragging(false);
    const first = d.samples[0];
    const dt = (e.timeStamp - first.t) / 1000;
    if (!cancelled && dt > 0.005 && e.timeStamp - d.samples[d.samples.length - 1].t < 60) {
      velocity.current = { x: (e.clientX - first.x) / dt, y: (e.clientY - first.y) / dt };
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const dir: Record<string, [number, number]> = {
      ArrowLeft: [1, 0],
      ArrowRight: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    const d = dir[e.key];
    if (!d) return;
    e.preventDefault();
    touched.current = true;
    if (reducedRef.current && geo) {
      offset.current.x += d[0] * geo.pitch;
      offset.current.y += d[1] * geo.row * 0.5;
      layout();
    } else {
      velocity.current.x += d[0] * KEY_SPEED;
      velocity.current.y += d[1] * KEY_SPEED;
    }
  }

  /** Keyboard focus on a card: move the wall so the whole card is visible. */
  function onCardFocus(k: number) {
    const el = cardRefs.current[k];
    const wall = wallRef.current;
    if (!el || !wall || !geo || !el.matches(":focus-visible")) return;
    touched.current = true;
    velocity.current = { x: 0, y: 0 };
    const p = place(k % geo.cols, Math.floor(k / geo.cols), offset.current.x, offset.current.y, geo);
    const margin = 16;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const maxX = wall.clientWidth - margin - w;
    // Keep the card clear of the floating buttons (higher on phones, above Quick hide).
    const bottomClear = wall.clientWidth < 640 ? 150 : 100;
    const maxY = wall.clientHeight - bottomClear - h;
    if (p.x < margin) offset.current.x += margin - p.x;
    else if (p.x > maxX) offset.current.x -= p.x - maxX;
    if (p.y < margin) offset.current.y += margin - p.y;
    else if (p.y > maxY) offset.current.y -= p.y - Math.max(margin, maxY);
    layout();
  }

  const count = geo ? geo.cols * geo.rows : 0;

  return (
    <div
      ref={wallRef}
      className={`songs-wall${dragging ? " is-dragging" : ""}`}
      role="region"
      aria-label={t("wallLabel")}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onKeyDown={onKeyDown}
      onClickCapture={(e) => {
        if (suppressClick.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {geo &&
        n > 0 &&
        Array.from({ length: count }, (_, k) => {
          // Slots are filled in by layout() before the first paint.
          const slot = slots[k];
          if (!slot) return null;
          const song = songs[mod(slot.c * mult + slot.r, n)];
          return (
            <SongCard
              key={k}
              ref={(el) => {
                cardRefs.current[k] = el;
              }}
              song={song}
              style={{ transform: "translate3d(-9999px, -9999px, 0)" }}
              onClick={(e) => onOpen(song, e.currentTarget)}
              onFocus={() => onCardFocus(k)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") hovering.current = true;
              }}
              onPointerLeave={() => (hovering.current = false)}
            />
          );
        })}
    </div>
  );
}
