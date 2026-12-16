import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

/** Chip-based multi-select input for post tags. */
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
  /** Emits the full tag list after every change. */
  @Output() readonly tagsChange = new EventEmitter<string[]>();

  /** Adds a tag from the input value. */
  add(value: string): void {
    const tag = value.trim();
    if (!tag || this.tags.includes(tag)) return;
    this.tags = [...this.tags, tag];
    this.tagsChange.emit(this.tags);
  }

  /** Removes one tag. */
  remove(tag: string): void {
    this.tags = this.tags.filter((current) => current !== tag);
    this.tagsChange.emit(this.tags);
  }
}
