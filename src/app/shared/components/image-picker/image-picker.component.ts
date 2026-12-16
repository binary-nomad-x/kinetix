import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** URL field with a simulated local upload and preview. */
@Component({
  selector: 'app-image-picker',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './image-picker.component.html',
  styleUrl: './image-picker.component.css',
})
export class ImagePickerComponent {
  /** Current image URL. */
  @Input() url = '';
  /** Emits the selected URL. */
  @Output() readonly urlChange = new EventEmitter<string>();

  /** Reads a selected file as a data URL (mock upload). */
  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.urlChange.emit(String(reader.result));
    reader.readAsDataURL(file);
  }

  /** Emits a manually entered URL. */
  onUrl(value: string): void {
    this.urlChange.emit(value);
  }
}
