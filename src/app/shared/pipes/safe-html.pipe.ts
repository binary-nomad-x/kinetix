import { Pipe, PipeTransform } from '@angular/core';
import { renderRichText } from '@shared/utils';

/**
 * Renders safe HTML from Markdown/HTML content. The output is sanitised by our
 * strict allowlist and then passed through Angular's own DomSanitizer because
 * the pipe returns a plain string bound with `[innerHTML]`.
 */
@Pipe({ name: 'safeHtml', standalone: true })
export class SafeHtmlPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return renderRichText(value);
  }
}
