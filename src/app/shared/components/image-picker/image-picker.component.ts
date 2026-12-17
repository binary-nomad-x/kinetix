import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { sanitizeUrl } from '@shared/utils';

/** URL field with preview, validation and simulated local upload via CVA. */
@Component({
  selector: 'app-image-picker',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImagePickerComponent),
      multi: true,
    },
  ],
  templateUrl: './image-picker.component.html',
  styleUrl: './image-picker.component.css',
})
export class ImagePickerComponent implements ControlValueAccessor {
  /** Current image URL. */
  @Input() url = '';
  /** Field label. */
  @Input() label = 'Featured image URL';
  /** Hint shown under the field. */
  @Input() hint = 'Use an https image URL or upload a local file (max 5 MB).';
  /** Validation message from the parent form control. */
  @Input() errorText = '';
  /** Whether an image is required. */
  @Input() required = false;
  /** Emits the selected URL for legacy `[url]` bindings. */
  @Output() readonly urlChange = new EventEmitter<string>();

  /** Local upload / validation feedback. */
  localError = '';
  /** True while a local file is being read. */
  uploading = false;
  /** True when the URL input has been focused (to avoid premature errors). */
  touched = false;

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  /** Safe preview URL (drops javascript:/data-svg schemes). */
  get previewUrl(): string | null {
    return sanitizeUrl(this.url, 'src');
  }

  /** Combined validation message. */
  get shownError(): string {
    if (this.errorText) return this.errorText;
    if (!this.touched && !this.localError) return '';
    if (this.required && !this.url.trim()) return 'An image is required.';
    if (this.url.trim() && !this.previewUrl) return 'Enter a valid http(s) image URL or upload a file.';
    return this.localError;
  }

  writeValue(value: string | null | undefined): void {
    this.url = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Emits a manually entered URL after validation. */
  onUrl(value: string): void {
    this.url = value;
    this.localError = '';
    this.onChange(value.trim());
    this.urlChange.emit(value.trim());
  }

  onBlur(): void {
    this.touched = true;
    this.onTouched();
  }

  /** Clears the image. */
  clear(): void {
    this.onUrl('');
  }

  /** Reads a selected file as a data URL (safe raster image only). */
  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.touched = true;
    this.localError = '';
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      this.localError = 'Only PNG, JPG, GIF or WebP images are supported.';
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.localError = 'Image is too large (max 5 MB).';
      input.value = '';
      return;
    }
    this.uploading = true;
    const reader = new FileReader();
    reader.onload = () => {
      this.uploading = false;
      this.onUrl(String(reader.result ?? ''));
      this.onTouched();
      input.value = '';
    };
    reader.onerror = () => {
      this.uploading = false;
      this.localError = 'Could not read the selected file.';
      input.value = '';
    };
    reader.readAsDataURL(file);
  }
}
