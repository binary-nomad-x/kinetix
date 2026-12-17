import { Component, Inject, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subscription, timer } from 'rxjs';

/** Visual emphasis of a confirmation dialog. */
export type ConfirmTone = 'danger' | 'warning' | 'primary';

/** Data passed into the confirmation dialog. */
export interface ConfirmDialogData {
  title: string;
  message: string;
  /** Optional secondary explanation rendered below the message. */
  detail?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Material icon shown in the dialog header. */
  icon?: string;
  /** Colour tone for the confirm action. */
  tone?: ConfirmTone;
  /** Simulated async delay (ms) shown as a loading state before resolving. */
  loadingDelayMs?: number;
}

/** Accessible confirmation dialog with tone, icon and loading state. */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent implements OnDestroy {
  /** True while the confirm action is being applied. */
  loading = false;
  private pending?: Subscription;

  constructor(
    readonly dialogRef: MatDialogRef<ConfirmDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) readonly data: ConfirmDialogData,
  ) {}

  /** Tone used by the header icon and confirm button. */
  get tone(): ConfirmTone {
    return this.data.tone ?? 'danger';
  }

  /** Default header icon for the active tone. */
  get icon(): string {
    if (this.data.icon) return this.data.icon;
    return this.tone === 'warning' ? 'warning' : this.tone === 'primary' ? 'help' : 'delete_forever';
  }

  /** Applies the action after a brief loading state, then closes with `true`. */
  confirm(): void {
    if (this.loading) return;
    this.loading = true;
    this.dialogRef.disableClose = true;
    this.pending = timer(Math.max(0, this.data.loadingDelayMs ?? 350)).subscribe(() => {
      this.dialogRef.close(true);
    });
  }

  /** Cancels and closes with `false` unless an action is already running. */
  cancel(): void {
    if (this.loading) return;
    this.dialogRef.close(false);
  }

  ngOnDestroy(): void {
    this.pending?.unsubscribe();
  }
}
