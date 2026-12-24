import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ToastService } from '@shared/servicies/toast/toast-service';
import { TOAST_TYPE_KEYS } from '@shared/components/toast/types/toast.type';

@Component({
  imports: [TranslatePipe],
  selector: 'shared-toast',
  styleUrl: './toast.component.css',
  templateUrl: './toast.component.html',
})
export class ToastComponent {

  readonly toastService = inject(ToastService);

  readonly styles = {
    success: 'bg-success/10 border-success text-success',
    error: 'bg-danger/10 border-danger text-danger',
    info: 'bg-brand/10 border-brand text-brand',
    warning: 'bg-warning/10 border-warning text-warning',
  };

  readonly iconStyles = {
    success: 'bg-success/10 text-success',
    error: 'bg-danger/10 text-danger',
    warning: 'bg-warning/10 text-warning',
    info: 'bg-brand/10 text-brand',
  };

  protected readonly TOAST_TYPE_KEYS = TOAST_TYPE_KEYS;
}
