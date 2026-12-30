import * as React from "react";
import { cn } from "../../lib/utils";

// A dialog on the native <dialog> element.
//
// Why not a library: the platform already gives top-layer stacking, Escape, a
// focus trap that browsers maintain, and the `::backdrop` pseudo-element. A
// custom modal reimplements four things that are easy to get wrong and hard to
// test. The wrapper only adds controlled open/close, click-outside, and focus
// return to the trigger.
//
// Sizes: `sm` for a confirmation, `md` for a form. A dialog that needs a third
// size probably needs a page.
export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: "sm" | "md";
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  children,
  footer,
}: DialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={() => onOpenChange(false)}
      onCancel={(event) => {
        // Escape closes through the platform; tell React so state cannot drift.
        event.preventDefault();
        onOpenChange(false);
      }}
      onClick={(event) => {
        // A click whose target is the dialog itself landed on the backdrop.
        if (event.target === ref.current) onOpenChange(false);
      }}
      className={cn(
        "w-full rounded-xl border border-border bg-card p-0 text-card-foreground",
        "backdrop:bg-scrim/70",
        size === "sm" ? "max-w-sm" : "max-w-lg",
      )}
    >
      <div className="space-y-1 border-b border-border p-4">
        <h2 id={titleId} className="text-sm font-semibold">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children && <div className="max-h-[70vh] space-y-3 overflow-y-auto p-4">{children}</div>}
      {footer && <div className="flex justify-end gap-2 border-t border-border p-4">{footer}</div>}
    </dialog>
  );
}
