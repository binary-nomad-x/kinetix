/** Visual variant of a toast notification. */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/** Payload rendered inside the custom toast component. */
export interface ToastData {
  message: string;
  type: ToastType;
  icon: string;
}

/** Optional display settings for one toast. */
export interface ToastOptions {
  /** Auto-dismiss delay in milliseconds. */
  duration?: number;
}
