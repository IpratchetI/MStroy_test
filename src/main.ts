import { createApp } from 'vue';
import { ModuleRegistry } from 'ag-grid-community';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import App from './App.vue';
import './styles/app.css';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import 'ag-grid-community/styles/agGridAlpineFont.css';

ModuleRegistry.registerModules([AllEnterpriseModule]);

createApp(App).mount('#app');
