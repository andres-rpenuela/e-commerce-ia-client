// import { Component, input, output } from '@angular/core';
// import { NgClass, NgTemplateOutlet } from '@angular/common';
// import { AclTreeNode } from '@shared/models/acl-tree-node.models';
//
// @Component({
//   selector: 'shared-acl-tree-node',
//   imports: [NgTemplateOutlet, NgClass],
//   templateUrl: './acl-tree-node.components.html',
//   styleUrl: './acl-tree-node.components.css',
// })
// export class AclTreeNodeComponent {
//   readonly node = input.required<AclTreeNode>();
//   readonly selectable = input(false);
//   readonly selectedIds = input<number[]>([]);
//   readonly selectedNodeId = input<number | null>(null);
//
//   /**
//    * Emite el identificador del nodo cuyo checkbox ha cambiado.
//    */
//   readonly selectionChange = output<number>();
//
//   /**
//    * Emite el nodo sobre el que se ha hecho clic.
//    */
//   readonly nodeSelected = output<AclTreeNode>();
//
//   /**
//    * Comprueba si un nodo está seleccionado.
//    */
//   isChecked(node: AclTreeNode): boolean {
//     return this.selectedIds().includes(node.id);
//   }
//
//   /**
//    * Comprueba si un nodo tiene una selección parcial.
//    */
//   isIndeterminate(node: AclTreeNode): boolean {
//     const descendants = this.getDescendantIds(node);
//     const selected = this.selectedIds();
//
//     const selectedCount = descendants.filter((id) => selected.includes(id)).length;
//
//     return selectedCount > 0 && selectedCount < descendants.length;
//   }
//
//   /**
//    * Emite el identificador del nodo modificado.
//    *
//    * @param nodeId Identificador del nodo.
//    */
//   onSelectionChange(nodeId: number): void {
//     this.selectionChange.emit(nodeId);
//   }
//
//   /**
//    * Emite el nodo seleccionado visualmente.
//    *
//    * @param node Nodo seleccionado.
//    */
//   onNodeSelected(node: AclTreeNode): void {
//     this.nodeSelected.emit(node);
//   }
//
//   /**
//    * Obtiene los identificadores del nodo y de todos sus descendientes.
//    */
//   private getDescendantIds(node: AclTreeNode): number[] {
//     return [node.id, ...(node.children ?? []).flatMap((child) => this.getDescendantIds(child))];
//   }
// }
import { Component, effect, input, output } from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { AclTreeNode } from '@shared/models/acl-tree-node.model';

@Component({
  selector: 'shared-acl-tree-node',
  imports: [NgTemplateOutlet, NgClass],
  templateUrl: './acl-tree-node.component.html',
  styleUrl: './acl-tree-node.component.css',
})
export class AclTreeNodeComponent {

  readonly node = input.required<AclTreeNode>();
  readonly selectable = input(false);
  readonly selectedIds = input<number[]>([]);
  readonly selectedNodeId = input<number | null>(null);

  /**
   * Emite el identificador del nodo cuyo checkbox ha cambiado.
   */
  readonly selectionChange = output<number>();

  /**
   * Emite el nodo sobre el que se ha hecho clic.
   */
  readonly nodeSelected = output<AclTreeNode>();

  constructor() {
    effect(() => {
      const node = this.node();
      const selectedNodeId = this.selectedNodeId();

      console.debug('[ACL Tree Node] Estado de selección:', {
        nodeId: node.id,
        nodeName: node.name,
        selectedNodeId,
        nodeIdType: typeof node.id,
        selectedNodeIdType: typeof selectedNodeId,
        isSelected: selectedNodeId === node.id
      });
    });
  }

  /**
   * Comprueba si un nodo está seleccionado.
   */
  isChecked(node: AclTreeNode): boolean {
    return this.selectedIds().includes(node.id);
  }

  /**
   * Comprueba si un nodo tiene una selección parcial.
   */
  isIndeterminate(node: AclTreeNode): boolean {
    const descendants = this.getDescendantIds(node);
    const selected = this.selectedIds();

    const selectedCount = descendants.filter(
      id => selected.includes(id)
    ).length;

    return selectedCount > 0 && selectedCount < descendants.length;
  }

  /**
   * Emite el identificador del nodo modificado.
   *
   * @param nodeId Identificador del nodo.
   */
  onSelectionChange(nodeId: number): void {
    console.debug('[ACL Tree Node] Cambio de selección:', nodeId);

    this.selectionChange.emit(nodeId);
  }

  /**
   * Emite el nodo seleccionado visualmente.
   *
   * @param node Nodo seleccionado.
   */
  onNodeSelected(node: AclTreeNode): void {
    console.debug('[ACL Tree Node] Nodo seleccionado:', {
      id: node.id,
      name: node.name
    });

    this.nodeSelected.emit(node);
  }

  /**
   * Obtiene los identificadores del nodo y de todos sus descendientes.
   *
   * @param node Nodo del que obtener los descendientes.
   */
  private getDescendantIds(node: AclTreeNode): number[] {
    return [
      node.id,
      ...(node.children ?? []).flatMap(
        child => this.getDescendantIds(child)
      )
    ];
  }
}
