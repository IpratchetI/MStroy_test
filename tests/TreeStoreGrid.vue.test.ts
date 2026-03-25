import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import TreeStoreGrid from '@/components/TreeStoreGrid.vue';
import { TreeStore } from '@/lib/TreeStore';
import { miniDemoTreeItems } from '@/data/demoTreeItems';

function attachHost() {
  const el = document.createElement('div');
  el.style.width = '900px';
  el.style.height = '500px';
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('TreeStoreGrid', () => {
  it('mounts with TreeStore and shows grid shell', async () => {
    const host = attachHost();
    const store = new TreeStore(miniDemoTreeItems);
    const wrapper = mount(TreeStoreGrid, {
      props: { store },
      attachTo: host,
    });
    await flushPromises();
    expect(wrapper.find('.grid-shell').exists()).toBe(true);
    expect(wrapper.find('.ag-theme-alpine').exists()).toBe(true);
    expect(wrapper.find('.grid-fill-width').exists()).toBe(true);
    wrapper.unmount();
  });

  it('renders headers and category column from store', async () => {
    const host = attachHost();
    const store = new TreeStore(miniDemoTreeItems);
    const wrapper = mount(TreeStoreGrid, {
      props: { store },
      attachTo: host,
    });
    await flushPromises();
    await vi.waitFor(
      () => {
        const t = wrapper.text();
        expect(t).toContain('№ п/п');
        expect(t).toContain('Категория');
        expect(t).toContain('Наименование');
        expect(t).toContain('Группа');
        expect(t).toContain('Элемент');
      },
      { timeout: 15_000, interval: 50 },
    );
    wrapper.unmount();
  });
});
