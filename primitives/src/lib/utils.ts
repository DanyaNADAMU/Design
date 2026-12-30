// `cn` — join class names and let the last one win.
//
// Copied into the consumer, not imported from here: the same reason tokens are a
// file. Requires clsx and tailwind-merge, which every React consumer of this
// system already has.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
