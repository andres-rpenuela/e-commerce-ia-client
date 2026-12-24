import { ToastType } from '@shared/components/toast/types/toast.type';

export interface ToastMessage {
  type: ToastType;
  message: string;
}
