import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Subject, Subscription, distinctUntilChanged, map, switchMap, timer } from 'rxjs';

/** Debounced search field used on list, admin and archive pages. */
@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [MatFormFieldModule, MatIconModule, MatInputModule, MatButtonModule],
  templateUrl: './search-input.component.html',
  styleUrl: './search-input.component.css',
})
export class SearchInputComponent implements OnChanges, OnDestroy {
  /** Placeholder text. */
  @Input() placeholder = 'Search posts…';
  /** Accessible label for the field. */
  @Input() ariaLabel = 'Search';
  /** Initial value shown in the field. */
  @Input() value = '';
  /** Debounce delay in milliseconds. */
  @Input() debounceMs = 300;
  /** Emits the trimmed query after the debounce. */
  @Output() readonly search = new EventEmitter<string>();

  /** Current raw input value. */
  term = '';
  private readonly terms$ = new Subject<string>();
  private readonly subscription: Subscription;

  constructor() {
    this.term = this.value || '';
    this.subscription = this.terms$
      .pipe(
        switchMap((term) => timer(Math.max(0, this.debounceMs)).pipe(map(() => term.trim()))),
        distinctUntilChanged(),
      )
      .subscribe((term) => this.search.emit(term));
  }

  /** Syncs a value supplied by the parent (e.g. `?q=`). */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] && !changes['value'].firstChange) {
      this.term = this.value || '';
    } else if (changes['value']?.firstChange) {
      this.term = this.value || '';
    }
  }

  /** Pushes a new raw term into the debounce stream. */
  onInput(value: string): void {
    this.term = value;
    this.terms$.next(value);
  }

  /** Emits immediately on Enter. */
  onEnter(value: string): void {
    const term = value.trim();
    this.term = value;
    this.terms$.next(term);
  }

  /** Clears the field and emits an empty query. */
  clear(): void {
    this.term = '';
    this.terms$.next('');
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
