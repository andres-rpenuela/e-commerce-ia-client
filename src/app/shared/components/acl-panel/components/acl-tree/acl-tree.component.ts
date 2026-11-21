import { Component, input, output } from '@angular/core';
import { AclTreeNodeComponent } from '@shared/components/acl-panel/components/acl-tree/acl-tree-node/acl-tree-node.component';
import { AclTreeNode } from '@shared/models/acl-tree-node.model';

@Component({
  selector: 'shared-acl-tree',
  imports: [AclTreeNodeComponent],
  templateUrl: './acl-tree.component.html',
  styleUrl: './acl-tree.component.css',
})
export class AclTreeComponent {

  readonly nodes = input.required<AclTreeNode[]>();
  readonly selectable = input(false);
  readonly selectedIds = input<number[]>([]);
  readonly selectedNodeId = input<number | null>(null);

  /**
   * Emite todos los identificadores seleccionados después del cambio.
   */
  readonly selectionChange = output<number[]>();

  /**
   * Emite el nodo seleccionado visualmente.
   */
  readonly nodeSelected = output<AclTreeNode>();

  /**
   * Gestiona la selección jerárquica de un nodo.
   *
   * - Seleccionar un nodo selecciona todos sus descendientes.
   * - Deseleccionar un nodo deselecciona todos sus descendientes.
   * - Un padre se selecciona cuando todos sus hijos están seleccionados.
   *
   * @param nodeId Identificador del nodo modificado.
   */
  onNodeSelectionChange(nodeId: number): void {

    const path = this.findNodePath(this.nodes(), nodeId);

    if (!path) {
      return;
    }

    const selected = new Set(this.selectedIds());

    // El último elemento del camino es el nodo modificado.
    const node = path[path.length - 1];

    // Obtener el nodo y todos sus descendientes.
    const descendantIds = this.getSubtreeIds(node);

    // Determinar si el nodo estaba seleccionado.
    const isSelected = selected.has(nodeId);

    if (isSelected) {

      // Deseleccionar el nodo y todos sus descendientes.
      descendantIds.forEach(id => selected.delete(id));

    } else {

      // Seleccionar el nodo y todos sus descendientes.
      descendantIds.forEach(id => selected.add(id));

    }

    // Actualizar el estado de todos sus antecesores.
    const ancestors = path.slice(0, -1).reverse();

    for (const ancestor of ancestors) {

      const children = ancestor.children ?? [];

      const allChildrenSelected = children.length > 0 &&
        children.every(child => selected.has(child.id));

      if (allChildrenSelected) {

        selected.add(ancestor.id);

      } else {

        selected.delete(ancestor.id);

      }
    }

    // Emitir el resultado completo.
    this.selectionChange.emit([...selected]);
  }

  /**
   * Busca el camino desde la raíz hasta un nodo.
   *
   * @param nodes Nodos donde realizar la búsqueda.
   * @param targetId Identificador buscado.
   * @param path Camino recorrido.
   * @returns Camino hasta el nodo o null si no existe.
   */
  private findNodePath(
    nodes: AclTreeNode[],
    targetId: number,
    path: AclTreeNode[] = []
  ): AclTreeNode[] | null {

    for (const node of nodes) {

      const currentPath = [...path, node];

      if (node.id === targetId) {
        return currentPath;
      }

      const result = this.findNodePath(
        node.children ?? [],
        targetId,
        currentPath
      );

      if (result) {
        return result;
      }
    }

    return null;
  }

  /**
   * Obtiene el identificador del nodo y de todos sus descendientes.
   *
   * @param node Nodo raíz.
   * @returns Identificadores del subárbol.
   */
  private getSubtreeIds(node: AclTreeNode): number[] {

    return [
      node.id,
      ...(node.children ?? []).flatMap(child =>
        this.getSubtreeIds(child)
      ),
    ];
  }
}
