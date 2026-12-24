import { Component, inject } from '@angular/core';
import { PageHeaderService } from '@shared/servicies/page-header/page-header-service';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';
import { PageHeaderActionType } from '@core/components/app-header/types/page-header-action.type';
import { PageHeaderAction } from '@core/components/app-header/models/page-header.model';
import { FORM_MODE } from '@shared/types/form-mode.type';
import { AclPageHeaderComponent } from '@shared/components/acl-page-header/acl-page-header.component';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [AclPageHeaderComponent, RouterOutlet, TranslatePipe],
  selector: 'context-role-page-main',
  styleUrl: './context-role-page.component.css',
  templateUrl: './context-role-page.component.html',
})
export default class ContextRolePageComponent {
  protected readonly pageHeaderService: PageHeaderService = inject(PageHeaderService);
  /** Catálogo de iconos utilizados en las acciones del listado. */
  protected readonly ICON_SOLID = ICON_SOLID;
  protected readonly PageHeaderActionType = PageHeaderActionType;

  /**
   * Header Magnament
   */
  get icon() {
    return this.pageHeaderService.header().icon || ICON_SOLID.SHIELD_HALVED;
  }
  get title() {
    return this.pageHeaderService.header().title || 'technical-role.title';
  }

  get subtitle() {
    return this.pageHeaderService.header().subtitle || 'technical-role.subtitle';
  }

  get totalItems() {
    return this.pageHeaderService.header().totalItems || 0;
  }

  get formMode() {
    return this.pageHeaderService.header().formMode || FORM_MODE.SHOW;
  }

  get actions(): PageHeaderAction[] {
    return this.pageHeaderService.header().actions || [];
  }

  get isLoading() {
    return this.pageHeaderService.header().loading || false;
  }
}
