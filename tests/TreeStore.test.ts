import { describe, expect, it } from 'vitest';
import { TreeStore, type TreeStoreItem } from '@/lib/TreeStore';
import { demoTreeItems } from '@/data/demoTreeItems';

const sample = (): TreeStoreItem[] => demoTreeItems.map((row) => ({ ...row }));

describe('TreeStore', () => {
  it('getAll returns all items (new array)', () => {
    const data = sample();
    const ts = new TreeStore(data);
    const all = ts.getAll();
    expect(all).toHaveLength(8);
    expect(all).not.toBe(ts.getAll());
    expect(all.map((x) => x.id)).toEqual(data.map((x) => x.id));
  });

  it('getItem resolves string and number ids', () => {
    const ts = new TreeStore(sample());
    expect(ts.getItem(1)?.label).toBe('Айтем 1');
    expect(ts.getItem('91064cee')?.label).toBe('Айтем 2');
    expect(ts.getItem(999)).toBeUndefined();
  });

  it('getChildren returns direct children only', () => {
    const ts = new TreeStore(sample());
    expect(ts.getChildren(1).map((c) => c.id)).toEqual(
      expect.arrayContaining([3, '91064cee']),
    );
    expect(ts.getChildren(1)).toHaveLength(2);
    expect(ts.getChildren('91064cee').map((c) => c.id)).toEqual(
      expect.arrayContaining([4, 5, 6]),
    );
    expect(ts.getChildren('91064cee')).toHaveLength(3);
    expect(ts.getChildren(7)).toEqual([]);
    expect(ts.getChildren(404)).toEqual([]);
  });

  it('getAllChildren DFS pre-order', () => {
    const ts = new TreeStore(sample());
    const ids = ts.getAllChildren('91064cee').map((x) => x.id);
    expect(ids).toEqual([4, 7, 8, 5, 6]);
  });

  it('getAllParents order is node → root', () => {
    const ts = new TreeStore(sample());
    const chain = ts.getAllParents(7);
    expect(chain.map((x) => x.id)).toEqual([7, 4, '91064cee', 1]);
  });

  it('addItem appends and indexes', () => {
    const ts = new TreeStore(sample());
    ts.addItem({ id: 9, parent: 1, label: 'Новый' });
    expect(ts.getItem(9)?.label).toBe('Новый');
    expect(ts.getChildren(1).some((c) => c.id === 9)).toBe(true);
    expect(ts.getAll()).toHaveLength(9);
  });

  it('addItem throws on duplicate id', () => {
    const ts = new TreeStore(sample());
    expect(() => ts.addItem({ id: 1, parent: null, label: 'X' })).toThrow(/already exists/);
  });

  it('removeItem removes subtree', () => {
    const ts = new TreeStore(sample());
    ts.removeItem('91064cee');
    expect(ts.getAll().map((x) => x.id)).toEqual(expect.arrayContaining([1, 3]));
    expect(ts.getAll()).toHaveLength(2);
    expect(ts.getItem(4)).toBeUndefined();
  });

  it('updateItem mutates fields; reparents when parent changes', () => {
    const ts = new TreeStore(sample());
    ts.updateItem({ id: 3, parent: null, label: 'Переименован', extra: 1 });
    expect(ts.getItem(3)?.label).toBe('Переименован');
    expect(ts.getItem(3)?.parent).toBe(null);
    expect(ts.getChildren(1).every((c) => c.id !== 3)).toBe(true);
    expect(ts.getChildren(null).some((c) => c.id === 3)).toBe(true);
  });

  it('handles empty store', () => {
    const ts = new TreeStore([]);
    expect(ts.getAll()).toEqual([]);
    expect(ts.getChildren(1)).toEqual([]);
    expect(ts.getAllChildren(1)).toEqual([]);
    expect(ts.getAllParents(1)).toEqual([]);
  });

  it('version increments on structural mutations', () => {
    const ts = new TreeStore(sample());
    expect(ts.version).toBe(0);
    ts.addItem({ id: 9, parent: 1, label: 'Новый' });
    expect(ts.version).toBe(1);
    ts.updateItem({ id: 9, parent: 1, label: 'X' });
    expect(ts.version).toBe(2);
    ts.removeItem(9);
    expect(ts.version).toBe(3);
  });
});
