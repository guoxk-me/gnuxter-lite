import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Call-site utilities take precedence over component defaults in the same group.
export function cn(...classes: ClassValue[]): string {
  return twMerge(clsx(classes))
}
