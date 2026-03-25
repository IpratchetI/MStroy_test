<script setup lang="ts">
import { TreeStore } from '@/lib/TreeStore';
import { demoTreeItems } from '@/data/demoTreeItems';
import TreeStoreGrid from '@/components/TreeStoreGrid.vue';

const store = new TreeStore(demoTreeItems);
</script>

<template>
  <div class="app-root">
    <TreeStoreGrid class="grid-wrap" :store="store" />
  </div>
</template>

<style scoped>
.app-root {
  box-sizing: border-box;
  min-height: 100%;
  padding: clamp(8px, 2vw, 16px);
  background: #fff;
}

.grid-wrap {
  width: 100%;
}
</style>
