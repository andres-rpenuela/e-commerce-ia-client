import { Component, input } from '@angular/core';
import { AclTreeNode } from '@shared/models/acl-tree-node.model';
import { ICON_SOLID } from '@shared/contants/icon-font-awesome.data';

@Component({
  selector: 'shared-acl-detail',
  imports: [],
  templateUrl: './acl-detail.component.html',
  styleUrl: './acl-detail.component.css',
})
export class AclDetailComponent {
  readonly node = input<AclTreeNode | null>(null);
  protected readonly ICON_SOLID = ICON_SOLID;
}
