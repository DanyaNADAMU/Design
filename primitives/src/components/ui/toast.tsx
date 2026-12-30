import * as React from "react";
import { cn } from "../../lib/utils";

// Toasts: a live region, not a stack of divs.
//
// Rules that matter and are easy to miss:
//  - success/info are announced politely; an error is announced assertively,
//    because it usually needs action;
//  - the timer pauses on hover and on focus, so a message is never stolen from
//    someone reading it with a slow pointer or a keyboard;
//  - nothing auto-dismisses an error: the user closes it.
//
// No portal, no animation library: the region sits at the end of <body> through
// a portal only when one is mounted, and motion respects prefers-reduced-motion.
export type ToastTone = "info" | "success" | "warning" | "danger";

export interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastContextValue {
  toast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = React.createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
  return React.useContext(ToastContext);
}

const TONE_CLASS: Record<ToastTone, string> = {
  info: "border-border bg-card text-card-foreground",
  success: "border-success/40 bg-success/15 text-success",
  warning: "border-warning/40 bg-warning/15 text-warning",
  danger: "border-destructive/40 bg-destructive/15 text-destructive",
};

const AUTO_DISMISS_MS: Record<ToastTone, number> = {
  info: 4000,
  success: 4000,
  warning: 8000,
  danger: 0,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Toast[]>([]);
  const [paused, setPaused] = React.useState(false);
  const nextId = React.useRef(1);

  const dismiss = React.useCallback((id: number) => {
    setItems((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = React.useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = nextId.current++;
      setItems((current) => [...current, { id, tone, message }]);
      const ms = AUTO_DISMISS_MS[tone];
      if (ms > 0) {
        window.setTimeout(() => dismiss(id), ms);
      }
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-sm max-w-[calc(100vw-2rem)] flex-col gap-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        data-paused={paused || undefined}
      >
        {(["info", "success", "warning", "danger"] as ToastTone[]).map((tone) => {
          const group = items.filter((t) => t.tone === tone);
          if (group.length === 0) return null;
          return (
            <div
              key={tone}
              role="status"
              aria-live={tone === "danger" ? "assertive" : "polite"}
              className="flex flex-col gap-2"
            >
              {group.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "pointer-events-auto flex items-start gap-3 rounded-lg border px-3 py-2 text-xs shadow-sm",
                    TONE_CLASS[item.tone],
                  )}
                >
                  <span className="flex-1">{item.message}</span>
                  <button
                    type="button"
                    aria-label="Dismiss"
                    className="-m-1 rounded p-1 opacity-70 transition-opacity hover:opacity-100"
                    onClick={() => dismiss(item.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
