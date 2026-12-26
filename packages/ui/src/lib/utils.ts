import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names. A later class wins over an earlier one that sets the same thing. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
