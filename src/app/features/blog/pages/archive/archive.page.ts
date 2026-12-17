import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { RouterLink } from '@angular/router';
import { EmptyStateComponent, LoadingSpinnerComponent, PageHeaderComponent } from '@shared/components';
import { BlogDataService } from '../../services';

/** Month-by-month archive index. */
@Component({
  selector: 'app-archive-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, MatChipsModule, PageHeaderComponent, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './archive.page.html',
  styleUrl: './archive.page.css',
})
export class ArchivePage {
  private readonly data = inject(BlogDataService);
  /** Available year-month archives. */
  readonly months$ = this.data.archives$;
}
