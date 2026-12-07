import type React from 'react';
import { useEffect, useRef, useState } from 'react';

/** The side panel's width the user dragged to, kept between visits (absent: the layout's own width). */
const RIGHT_PANEL_KEY = 'roboforge.rightPanelWidth';
export const RIGHT_PANEL_MIN = 280;
/** Room always left for the 3D view when the side panel is dragged wider. */
const CENTRE_MIN = 360;
const KEY_STEP = 24;

export function readRightPanelWidth(): number | null {
  try {
    const v = Number(window.localStorage.getItem(RIGHT_PANEL_KEY));
    return Number.isFinite(v) && v >= RIGHT_PANEL_MIN ? v : null;
  } catch {
    return null;
  }
}

export function saveRightPanelWidth(width: number | null): void {
  try {
    if (width === null) window.localStorage.removeItem(RIGHT_PANEL_KEY);
    else window.localStorage.setItem(RIGHT_PANEL_KEY, String(width));
  } catch {
    /* storage blocked: the width lasts for this visit only */
  }
}

/** Keeps a width between the panel's minimum and what leaves the parts list and the 3D view their room. */
function limitWidth(handle: HTMLElement, width: number): number {
  const panel = handle.parentElement;
  const main = panel?.parentElement;
  if (!main) return Math.round(width);
  const left = (main.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width ?? 0;
  // the same cap as the stylesheet's `calc(100vw - 640px)`, so the handle never runs ahead of the panel
  const max = Math.max(RIGHT_PANEL_MIN, Math.min(main.clientWidth - left - CENTRE_MIN, window.innerWidth - 640));
  return Math.round(Math.min(Math.max(width, RIGHT_PANEL_MIN), max));
}

/**
 * The drag handle on the side panel's left edge: drag it to make the panel (Inspect, Code, Serial, ...) wider or
 * narrower, double-click it to go back to the default width; with the keyboard, focus it and use the arrow keys.
 */
export function PanelResizer({ onResize }: { onResize: (width: number | null) => void }): React.ReactElement {
  const element = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(RIGHT_PANEL_MIN);
  const [maxWidth, setMaxWidth] = useState(RIGHT_PANEL_MIN);
  useEffect(() => {
    const handle = element.current;
    const panel = handle?.parentElement;
    if (!handle || !panel) return;
    const update = () => {
      setWidth(Math.round(panel.getBoundingClientRect().width));
      setMaxWidth(limitWidth(handle, Number.MAX_SAFE_INTEGER));
    };
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    if (panel.parentElement) observer.observe(panel.parentElement);
    update();
    return () => observer.disconnect();
  }, []);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const handle = e.currentTarget;
    const panel = handle.parentElement;
    if (!panel) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = panel.getBoundingClientRect().width;
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('panel-resizing');
    const move = (ev: PointerEvent) => onResize(limitWidth(handle, startWidth + startX - ev.clientX));
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      handle.removeEventListener('lostpointercapture', end);
      document.body.classList.remove('panel-resizing');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('lostpointercapture', end);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const panel = e.currentTarget.parentElement;
    if (!panel) return;
    // the handle is on the panel's left edge, so moving it left makes the panel wider
    const step = e.key === 'ArrowLeft' ? KEY_STEP : e.key === 'ArrowRight' ? -KEY_STEP : 0;
    if (step) {
      e.preventDefault();
      onResize(limitWidth(e.currentTarget, panel.getBoundingClientRect().width + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onResize(null);
    }
  };

  return (
    <div
      ref={element}
      className="panel-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize the side panel"
      aria-controls="studio-project-tools"
      aria-valuemin={RIGHT_PANEL_MIN}
      aria-valuemax={maxWidth}
      aria-valuenow={Math.min(maxWidth, Math.max(RIGHT_PANEL_MIN, width))}
      title="Drag to resize the panel. Double-click to reset."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onDoubleClick={() => onResize(null)}
      onKeyDown={onKeyDown}
    />
  );
}
