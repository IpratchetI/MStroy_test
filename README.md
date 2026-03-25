# TreeStore + Ag Grid (Vue 3, TS)

Тестовое задание

## Команды

| Команда        | Назначение              |
| -------------- | ----------------------- |
| `npm install`  | зависимости             |
| `npm run dev`  | локальный просмотр      |
| `npm run build`| проверка типов + сборка |
| `npm test`     | Vitest (unit + Vue)     |

## Структура

```
src/
  lib/TreeStore.ts       — хранилище дерева (интерфейс + класс)
  components/            — TreeStoreGrid.vue
  data/demoTreeItems.ts  — демо-данные
  main.ts, App.vue
tests/
  TreeStore.test.ts
  TreeStoreGrid.vue.test.ts
  setup/ag-grid.ts       — регистрация модулей AG Grid для тестов
```
