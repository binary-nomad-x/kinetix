import { Injectable } from '@angular/core';

/** Thin, JSON-aware wrapper around `localStorage` used by core services. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  /** Reads and parses a value; returns null when missing or malformed. */
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  /** Serialises and stores a value. */
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be unavailable (private mode / quota); fail silently.
    }
  }

  /** Removes a stored value. */
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage failures.
    }
  }
}
