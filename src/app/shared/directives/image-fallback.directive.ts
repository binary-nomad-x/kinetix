import { Directive, HostListener, Input } from '@angular/core';

export const DEFAULT_IMAGE_FALLBACK = 'assets/images/image-placeholder.svg';

/** Replaces a broken image with a local placeholder once. */
@Directive({
  selector: 'img[appImageFallback]',
  standalone: true,
})
export class ImageFallbackDirective {
  @Input() appImageFallback = DEFAULT_IMAGE_FALLBACK;

  @HostListener('error', ['$event'])
  onError(event: Event): void {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.dataset['fallbackApplied'] === 'true') return;
    image.dataset['fallbackApplied'] = 'true';
    image.src = this.appImageFallback;
  }
}
