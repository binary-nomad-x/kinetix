import { Pipe, PipeTransform } from '@angular/core';

/** Renders a reading-time value as "N min read". */
@Pipe({ name: 'readingTime', standalone: true })
export class ReadingTimePipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    const value = Math.max(1, Math.round(minutes ?? 1));
    return `${value} min read`;
  }
}
