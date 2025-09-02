import { clsx, type ClassValue } from 'clsx';

/**
 * Utility function to merge class names
 * Currently uses clsx - can be enhanced with tailwind-merge for better Tailwind class conflicts resolution
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
