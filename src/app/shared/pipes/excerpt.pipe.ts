import { Pipe, PipeTransform } from '@angular/core';

/** Truncates text to a character budget and appends an ellipsis when trimmed. */
@Pipe({ name: 'excerpt', standalone: true })
export class ExcerptPipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 160): string {
    const text = value ?? '';
    if (text.length <= limit) return text;
    return `${text.slice(0, limit).trimEnd()}…`;
  }
}
