import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** Minimal Markdown editor with a live preview (no external dependency). */
@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.css',
})
export class RichTextEditorComponent {
  /** Markdown/HTML source. */
  @Input() value = '';
  /** Emits the edited source. */
  @Output() readonly valueChange = new EventEmitter<string>();

  /** Whether the preview tab is active. */
  preview = false;

  /** Updates the source from the textarea. */
  onInput(value: string): void {
    this.value = value;
    this.valueChange.emit(value);
  }

  /** Renders simple Markdown as sanitised HTML for the preview. */
  render(source: string): string {
    const escaped = source
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped
      .replace(/^### (.*)$/gm, '<h3>$1</h3>')
      .replace(/^## (.*)$/gm, '<h2>$1</h2>')
      .replace(/^# (.*)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n{2,}/g, '</p><p>');
  }
}
