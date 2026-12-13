import { signal } from '@preact/signals';

/** Interface state the overlay reads. The sim never imports this. */
export const tick = signal(0);
