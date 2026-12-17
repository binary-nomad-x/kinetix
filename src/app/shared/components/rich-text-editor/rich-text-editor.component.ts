import { Component, ElementRef, EventEmitter, forwardRef, Input, Output, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SafeHtmlPipe } from '@shared/pipes';

/** Minimal Markdown/HTML editor with toolbar, live safe preview and CVA support. */
@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTooltipModule,
    SafeHtmlPipe,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichTextEditorComponent),
      multi: true,
    },
  ],
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.css',
})
export class RichTextEditorComponent implements ControlValueAccessor {
  /** Markdown/HTML source. */
  @Input() value = '';
  /** Field label shown above the textarea. */
  @Input() label = 'Content';
  /** Helper text rendered beneath the textarea. */
  @Input() hint = 'Supports Markdown and a safe subset of HTML.';
  /** Validation message shown when the parent control is invalid and touched. */
  @Input() errorText = '';
  /** Emits the edited source for legacy `[value]` bindings. */
  @Output() readonly valueChange = new EventEmitter<string>();

  /** Whether the preview tab is active. */
  preview = false;
  /** True while the form control is disabled. */
  disabled = false;

  @ViewChild('editorInput') private readonly editorInput?: ElementRef<HTMLTextAreaElement>;

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  /** Word count shown in the hint line. */
  get wordCount(): number {
    const words = this.value.trim().match(/\S+/g);
    return words ? words.length : 0;
  }

  /** Estimated reading time in minutes. */
  get readingTime(): number {
    return Math.max(1, Math.ceil(this.wordCount / 200));
  }

  /** ControlValueAccessor: writes the model value into the editor. */
  writeValue(value: string | null | undefined): void {
    this.value = value ?? '';
  }

  /** ControlValueAccessor: registers the change callback. */
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  /** ControlValueAccessor: registers the touched callback. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** ControlValueAccessor: toggles the disabled state. */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /** Updates the source from the textarea. */
  onInput(value: string): void {
    this.value = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /** Marks the control as touched when the textarea loses focus. */
  onBlur(): void {
    this.onTouched();
  }

  /** Wraps the current selection with formatting markers. */
  insert(before: string, after = '', placeholder = ''): void {
    if (this.disabled) return;
    const el = this.editorInput?.nativeElement;
    const current = this.value;
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const next = `${current.slice(0, start)}${before}${selected}${after}${current.slice(end)}`;
    this.onInput(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  }

  /** Adds a line prefix (heading, quote, list) to the current line. */
  prefixLine(prefix: string): void {
    if (this.disabled) return;
    const el = this.editorInput?.nativeElement;
    const current = this.value;
    const start = el?.selectionStart ?? current.length;
    const lineStart = current.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const next = `${current.slice(0, lineStart)}${prefix}${current.slice(lineStart)}`;
    this.onInput(next);
    requestAnimationFrame(() => el?.focus());
  }
}
