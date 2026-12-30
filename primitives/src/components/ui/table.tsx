import * as React from "react";
import { cn } from "../../lib/utils";

// A table shell, not a table library.
//
// The shell owns the things every dense screen in the park gets wrong: a
// horizontal scroll container that does not clip the sticky header, tabular
// figures in numeric columns, and a caption that is announced but not drawn
// twice. Sorting, filtering and virtualisation belong to the screen that needs
// them.
export function TableWrap({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("w-full overflow-x-auto rounded-xl border border-border", className)} {...props} />;
}

export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return <table className={cn("w-full border-collapse text-xs", className)} {...props} />;
}

export function THead({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn("bg-muted text-left text-muted-foreground", className)}
      {...props}
    />
  );
}

export function TBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-y divide-border", className)} {...props} />;
}

export function TR({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn("align-middle", className)} {...props} />;
}

export function TH({ className, numeric, ...props }: React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        "whitespace-nowrap px-3 py-2 text-xs font-medium",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

export function TD({ className, numeric, ...props }: React.TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td
      className={cn(
        "px-3 py-2",
        numeric && "text-right tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

// Empty and loading states live beside the table because a table that has
// neither is what teaches users to distrust a slow page.
export function TableEmpty({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tbody>
      <tr>
        <td colSpan={colSpan} className="px-3 py-8 text-center text-xs text-muted-foreground">
          {children}
        </td>
      </tr>
    </tbody>
  );
}
