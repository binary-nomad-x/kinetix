import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { ToastData } from '@shared/models';

/** Visual body of a toast notification rendered inside MatSnackBar. */
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css',
})
export class ToastComponent {
  constructor(
    readonly snackBarRef: MatSnackBarRef<ToastComponent>,
    @Inject(MAT_SNACK_BAR_DATA) readonly data: ToastData,
  ) {}

  /** Dismisses this toast immediately. */
  dismiss(): void {
    this.snackBarRef.dismiss();
  }
}
