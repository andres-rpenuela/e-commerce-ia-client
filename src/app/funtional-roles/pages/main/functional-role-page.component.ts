import { Component, inject, output } from '@angular/core';
import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { JsonPipe } from '@angular/common';
import { SpinnerComponent } from '@shared/components/spinner/spinner.component';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { FormMode } from '@shared/types/form-mode.type';
import { PageHeaderAction } from '@shared/models/page-header.model';
import { PageHeaderActionType } from '@shared/types/page-header-action.type';

@Component({
  imports: [
    AclPageHeaderComponent,
    JsonPipe,
    SpinnerComponent,
    TranslatePipe,
    RouterOutlet,
    RouterLink,
  ],
  selector: 'functional-role-main-page',
  styleUrl: './functional-role-page.component.css',
  templateUrl: './functional-role-page.component.html',
})
export default class FunctionalRolePageComponent {
  protected readonly pageHeaderService: PageHeaderService = inject(PageHeaderService);



  /** Catálogo de iconos utilizados en las acciones del listado. */
  protected readonly ICON_SOLID = ICON_SOLID;

  /**
   * Header Magnament
   */
  get icon() {
    return this.pageHeaderService.header().icon ?? ICON_SOLID.SHIELD_HALVED;
  }
  get title() {
    return this.pageHeaderService.header().title ?? 'functional-role.title';
  }

  get subtitle() {
    return this.pageHeaderService.header().subtitle ?? 'functional-role.subtitle';
  }

  get totalItems() {
    return this.pageHeaderService.header().totalItems ?? 0;
  }

  get formMode() {
    return this.pageHeaderService.header().formMode ?? FormMode.SHOW;
  }

  get actions(): PageHeaderAction[] {
    return this.pageHeaderService.header().actions ?? [];
  }

  get isLoading() {
    return this.pageHeaderService.header().loading ?? false;
  }

  protected findAll(): void {
    // Recargar el listado de roles funcionales.
  }

  protected deleteFunctionalRole(): void {
    // Gestionar la eliminación del rol funcional.
  }
  protected readonly PageHeaderActionType = PageHeaderActionType;

}

