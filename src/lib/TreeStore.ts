export type TreeId = string | number;

type MutableItem = {
  id: TreeId;
  parent: TreeId | null;
  label?: string;
  [key: string]: TreeId | TreeId | null | string | number | boolean | undefined | string[];
};

export type TreeStoreItem = Readonly<MutableItem>;

export interface ITreeStore {
  readonly version: number;
  getAll(): TreeStoreItem[];
  getItem(id: TreeId): TreeStoreItem | undefined;
  getChildren(id: TreeId | null): TreeStoreItem[];
  getAllChildren(id: TreeId): TreeStoreItem[];
  getAllParents(id: TreeId): TreeStoreItem[];
  addItem(item: TreeStoreItem): void;
  removeItem(id: TreeId): void;
  updateItem(patch: TreeStoreItem): void;
}

export class TreeStore implements ITreeStore {
  private _version = 0;
  private items: MutableItem[] = [];
  private readonly byId = new Map<TreeId, MutableItem>();
  private readonly byParent = new Map<TreeId | null, MutableItem[]>();

  get version(): number {
    return this._version;
  }

  constructor(initial: readonly TreeStoreItem[]) {
    this.items = initial.map((row) => ({ ...row }));
    this.reindex();
  }

  getAll(): TreeStoreItem[] {
    return this.items.slice();
  }

  getItem(id: TreeId): TreeStoreItem | undefined {
    return this.byId.get(id);
  }

  getChildren(id: TreeId | null): TreeStoreItem[] {
    const list = this.byParent.get(id);
    return list ? list.slice() : [];
  }

  getAllChildren(id: TreeId): TreeStoreItem[] {
    if (!this.byId.has(id)) return [];
    const out: MutableItem[] = [];
    const dfs = (parentId: TreeId) => {
      const kids = this.byParent.get(parentId);
      if (!kids?.length) return;
      for (const child of kids) {
        out.push(child);
        dfs(child.id);
      }
    };
    dfs(id);
    return out;
  }

  getAllParents(id: TreeId): TreeStoreItem[] {
    const chain: MutableItem[] = [];
    let current: MutableItem | undefined = this.byId.get(id);
    const guard = new Set<TreeId>();
    while (current) {
      chain.push(current);
      if (guard.has(current.id)) break;
      guard.add(current.id);
      const p = current.parent;
      if (p === null) break;
      current = this.byId.get(p);
    }
    return chain;
  }

  addItem(item: TreeStoreItem): void {
    if (this.byId.has(item.id)) {
      throw new Error(`TreeStore.addItem: id already exists: ${String(item.id)}`);
    }
    const copy: MutableItem = { ...item };
    this.items.push(copy);
    this.byId.set(copy.id, copy);
    this.appendChildLink(copy);
    this._version++;
  }

  removeItem(id: TreeId): void {
    const root = this.byId.get(id);
    if (!root) return;

    const toDelete = new Set<TreeId>();
    const nodes: MutableItem[] = [];
    const stack: MutableItem[] = [root];
    while (stack.length) {
      const node = stack.pop()!;
      toDelete.add(node.id);
      nodes.push(node);
      const kids = this.byParent.get(node.id);
      if (kids) for (const c of kids) stack.push(c);
    }

    for (const node of nodes) {
      this.detachFromParent(node, node.parent);
    }
    for (const node of nodes) {
      this.byId.delete(node.id);
    }
    this.items = this.items.filter((row) => !toDelete.has(row.id));
    this._version++;
  }

  updateItem(patch: TreeStoreItem): void {
    const existing = this.byId.get(patch.id);
    if (!existing) return;

    const oldParent = existing.parent;
    Object.assign(existing, patch as MutableItem);

    if (oldParent !== existing.parent) {
      this.detachFromParent(existing, oldParent);
      this.appendChildLink(existing);
    }
    this._version++;
  }

  private reindex(): void {
    this.byId.clear();
    this.byParent.clear();
    for (const item of this.items) {
      this.byId.set(item.id, item);
      let bucket = this.byParent.get(item.parent);
      if (!bucket) {
        bucket = [];
        this.byParent.set(item.parent, bucket);
      }
      bucket.push(item);
    }
  }

  private appendChildLink(item: MutableItem): void {
    let bucket = this.byParent.get(item.parent);
    if (!bucket) {
      bucket = [];
      this.byParent.set(item.parent, bucket);
    }
    bucket.push(item);
  }

  private detachFromParent(item: MutableItem, parent: TreeId | null): void {
    const bucket = this.byParent.get(parent);
    if (!bucket) return;
    const idx = bucket.indexOf(item);
    if (idx !== -1) bucket.splice(idx, 1);
    if (bucket.length === 0) this.byParent.delete(parent);
  }
}
