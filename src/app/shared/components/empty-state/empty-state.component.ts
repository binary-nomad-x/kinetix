import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Friendly placeholder for empty lists and search results. */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
})
export class EmptyStateComponent {
  /** Material icon name. */
  @Input() icon = 'inbox';
  /** Heading text. */
  @Input() title = 'Nothing here yet';
  /** Supporting message. */
  @Input() message = 'Try adjusting your filters or come back later.';
  /** Optional action label; hides the button when empty. */
  @Input() actionLabel = '';
  /** Emits when the optional action is clicked. */
  @Output() readonly action = new EventEmitter<void>();
}
