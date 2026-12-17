import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OnInit } from '@angular/core';
import { initFlowbite } from 'flowbite';
import { ToastComponent } from '@shared/components/toast/toast.component';
import { LoadingModalComponent } from '@shared/components/loading/loading-modal.component';
import { LoadingService } from '@shared/servicies/loading/loading.service';
import { AppSidebarComponent } from '@core/components/app-sidebar/app-sidebar.component';
import { AppHeaderComponent } from '@core/components/app-header/app-header.component';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  imports: [
    RouterOutlet,
    ToastComponent,
    LoadingModalComponent,
    AppSidebarComponent,
    AppHeaderComponent,
    ConfirmDialogComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('e-commerce-ia-client');

  ngOnInit(): void {
    // Initialization logic here
    initFlowbite();
  }

  /** Indica si el sidebar está expandido. */
  protected readonly sidebarExpanded = signal(true);

  /** Indica si el sidebar móvil está abierto. */
  protected readonly mobileSidebarOpen = signal(false);

  /**
   * Alterna el estado del sidebar.
   */
  protected toggleSidebar(): void {
    this.sidebarExpanded.update((value) => !value);
  }

  /**
   * Abre o cierra el sidebar móvil.
   */
  protected toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update((value) => !value);
  }

  /**
   * Cierra el sidebar móvil.
   */
  protected closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  // debug loading modal
  // private readonly _loadingService = inject(LoadingService);
  //
  // testLoading(): void {
  //   this._loadingService.show('Creando permiso...');
  //
  //   setTimeout(() => {
  //     this._loadingService.hide();
  //   }, 10000);
  // }
}
