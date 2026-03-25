<script setup lang="ts">
import { ref, watch } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type {
  ColDef,
  GetRowIdParams,
  GridReadyEvent,
  GridSizeChangedEvent,
  ModelUpdatedEvent,
  PostSortRowsParams,
  ValueGetterParams,
} from 'ag-grid-community';
import type { ITreeStore, TreeStoreItem } from '@/lib/TreeStore';

export type TreeGridRow = TreeStoreItem & {
  path: string[];
  category: 'Группа' | 'Элемент';
  dfsIndex: number;
};

const props = defineProps<{
  store: ITreeStore;
}>();

function buildRows(store: ITreeStore): TreeGridRow[] {
  const parentsWithChildren = new Set<TreeStoreItem['id']>();
  for (const row of store.getAll()) {
    if (row.parent !== null) parentsWithChildren.add(row.parent);
  }

  const out: TreeGridRow[] = [];
  let dfsIndex = 0;
  const pathStack: string[] = [];

  const walk = (node: TreeStoreItem) => {
    pathStack.push(String(node.id));
    out.push({
      ...node,
      path: pathStack.slice(),
      category: parentsWithChildren.has(node.id) ? 'Группа' : 'Элемент',
      dfsIndex: dfsIndex++,
    });
    for (const c of store.getChildren(node.id)) walk(c);
    pathStack.pop();
  };

  for (const r of store.getChildren(null)) walk(r);
  return out;
}

const rowData = ref<TreeGridRow[]>(buildRows(props.store));

watch(
  () => [props.store, props.store.version] as const,
  () => {
    rowData.value = buildRows(props.store);
  },
);

function getDataPath(data: TreeGridRow) {
  return data.path;
}

function getRowId(p: GetRowIdParams<TreeGridRow>) {
  return String(p.data.id);
}

function postSortRows(params: PostSortRowsParams<TreeGridRow>) {
  params.nodes.sort((a, b) => {
    const ai = a.data?.dfsIndex ?? 0;
    const bi = b.data?.dfsIndex ?? 0;
    return ai - bi;
  });
}

const columnDefs: ColDef<TreeGridRow>[] = [
  {
    headerName: '№ п/п',
    width: 88,
    sortable: false,
    valueGetter: (p: ValueGetterParams<TreeGridRow>) => {
      const idx = p.node?.rowIndex;
      return idx != null ? idx + 1 : '';
    },
  },
  {
    field: 'category',
    headerName: 'Категория',
    width: 140,
    sortable: false,
  },
  {
    headerName: 'Наименование',
    field: 'label',
    flex: 1,
    minWidth: 220,
    sortable: false,
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
  },
];

const defaultColDef: ColDef = {
  sortable: false,
  resizable: true,
  suppressHeaderMenuButton: true,
  suppressHeaderFilterButton: true,
  suppressHeaderContextMenu: true,
};

let layoutRaf = 0;

function onGridReady(e: GridReadyEvent<TreeGridRow>) {
  e.api.sizeColumnsToFit();
}

function onGridSizeChanged(e: GridSizeChangedEvent<TreeGridRow>) {
  e.api.sizeColumnsToFit();
}

function onModelUpdated(e: ModelUpdatedEvent<TreeGridRow>) {
  cancelAnimationFrame(layoutRaf);
  layoutRaf = requestAnimationFrame(() => {
    e.api.resetRowHeights();
    requestAnimationFrame(() => e.api.resetRowHeights());
  });
}
</script>

<template>
  <div class="grid-shell">
    <div class="ag-theme-alpine grid-host">
      <ag-grid-vue
        class="grid-fill-width"
        theme="legacy"
        dom-layout="autoHeight"
        :suppress-cell-focus="true"
        :row-data="rowData"
        :column-defs="columnDefs"
        :default-col-def="defaultColDef"
        :tree-data="true"
        :tree-data-display-type="'custom'"
        :get-data-path="getDataPath"
        :get-row-id="getRowId"
        :post-sort-rows="postSortRows"
        :group-default-expanded="-1"
        @grid-ready="onGridReady"
        @grid-size-changed="onGridSizeChanged"
        @model-updated="onModelUpdated"
      />
    </div>
  </div>
</template>

<style scoped>
.grid-shell {
  width: 100%;
}

.grid-fill-width {
  width: 100%;
}

.grid-host {
  width: 100%;
  --ag-cell-horizontal-border: none;
  --ag-row-border-color: var(--ag-secondary-border-color);
}

.grid-host :deep(.ag-root-wrapper) {
  border-color: var(--ag-secondary-border-color);
}

.grid-host :deep(.ag-layout-auto-height .ag-center-cols-viewport),
.grid-host :deep(.ag-layout-auto-height .ag-center-cols-container) {
  min-height: 0 !important;
}

.grid-host :deep(.ag-layout-auto-height .ag-body-viewport) {
  min-height: 0 !important;
}

.grid-host :deep(.ag-root.ag-layout-auto-height) {
  flex: 0 0 auto;
  width: 100%;
}
</style>
