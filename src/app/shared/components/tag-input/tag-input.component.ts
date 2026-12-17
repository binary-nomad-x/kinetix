import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

/** Chip-based multi-value input with Enter/comma entry and suggestions. */
@Component({
  selector: 'app-tag-input',
  standalone: true,
  imports: [MatChipsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatButtonModule],
  templateUrl: './tag-input.component.html',
  styleUrl: './tag-input.component.css',
})
export class TagInputComponent {
  /** Selected tag values. */
  @Input() tags: string[] = [];
  /** Placeholder for the add-tag field. */
  @Input() placeholder = 'Add a tag';
  /** Available suggestions, usually existing tags. */
  @Input() suggestions: string[] = [];
  /** Field label. */
  @Input() label = 'Tags';
  /** Helper text. */
  @Input() hint = 'Press Enter or comma to add. Click a suggestion to include it.';
  /** Validation message shown when the parent control is invalid. */
  @Input() errorText = '';
  /** Emits the full tag list after every change. */
  @Output() readonly tagsChange = new EventEmitter<string[]>();

  /** Current text in the add field. */
  draft = '';
  /** Local duplicate/empty feedback. */
  localError = '';

  /** Unselected suggestions matching the current draft. */
  get filteredSuggestions(): string[] {
    const query = this.draft.trim().toLowerCase();
    return this.suggestions
      .filter(
        (item) =>
          !this.tags.some((tag) => tag.toLowerCase() === item.toLowerCase()) &&
          (!query || item.toLowerCase().includes(query)),
      )
      .slice(0, 8);
  }

  /** Handles Enter and comma keys, plus Backspace to remove the last chip. */
  onKeydown(event: KeyboardEvent, input: HTMLInputElement): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.add(input.value);
      input.value = '';
      this.draft = '';
    } else if (event.key === 'Backspace' && !input.value && this.tags.length) {
      this.remove(this.tags[this.tags.length - 1]);
    }
  }

  /** Updates suggestion filtering as the user types. */
  onInput(value: string): void {
    this.draft = value;
    this.localError = '';
  }

  /** Adds a tag from the input value. */
  add(value: string): void {
    const tag = value.trim().replace(/,$/, '');
    if (!tag) return;
    if (this.tags.some((current) => current.toLowerCase() === tag.toLowerCase())) {
      this.localError = `“${tag}” is already selected.`;
      return;
    }
    this.localError = '';
    this.tags = [...this.tags, tag];
    this.tagsChange.emit(this.tags);
  }

  /** Adds a suggestion directly. */
  addSuggestion(tag: string): void {
    this.add(tag);
    this.draft = '';
  }

  /** Removes one tag. */
  remove(tag: string): void {
    this.tags = this.tags.filter((current) => current !== tag);
    this.localError = '';
    this.tagsChange.emit(this.tags);
  }
}
