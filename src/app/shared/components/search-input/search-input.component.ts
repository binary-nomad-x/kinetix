import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';

/** Debounced search field used on list and archive pages. */
@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './search-input.component.html',
  styleUrl: './search-input.component.css',
})
export class SearchInputComponent implements OnDestroy {
  /** Placeholder text. */
  placeholder = 'Search posts…';
  /** Emits the trimmed query after a 300 ms debounce. */
  @Output() readonly search = new EventEmitter<string>();

  private readonly terms$ = new Subject<string>();
  private readonly subscription: Subscription;

  constructor() {
    this.subscription = this.terms$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => this.search.emit(term.trim()));
  }

  /** Pushes a new raw term into the debounce stream. */
  onInput(value: string): void {
    this.terms$.next(value);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
