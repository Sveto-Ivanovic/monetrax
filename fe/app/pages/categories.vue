<script setup lang="ts">
import CreateCategory from '~/components/categories/CreateCategory.vue';
import { getPaginationRowModel } from '@tanstack/vue-table';
import { getCategoriesCols } from '~/utilis/tables/categoryCols.ts';
import type {
  ColTypesCat,
} from '~/utilis/tables/categoryCols.ts';
import type { DropdownMenuItem, TableColumn, ContextMenuItem } from '@nuxt/ui';
import type { TableRow } from '@nuxt/ui';
import { apiRouter } from '~/services/serviceWrapper';
import { getErrorMessage } from '~/utilis/getErrormessage';
import AppLoading from '~/components/loading/AppLoading.vue';
import { useQueryClient } from '@tanstack/vue-query';

const categoriesApi = apiRouter.categoryApi();

const { data: categoriesData, isLoading: isCategoriesLoading, error, refetch } = categoriesApi.fetchCategories();


const errorMessage = computed(() =>
  error.value ? getErrorMessage(error.value) : ""
);


const globalFilter = ref('');

let tableCategories = computed<ColTypesCat[]>(() => {
  const categories = categoriesData.value?.categories ?? [];

  if (!categories || categories.length === 0) {
    return [];
  }
  return categories.map((x) => {
    return {
      name: x.name,
      description: x.description ? x.description : '',
      categoryId: x.categoryId,
      categoryType: x.categoryType,
      defaultCategory: x.defaultCategory,
    };
  });
});

const deleteCategoryMutation = categoriesApi.deleteCategory();
const queryClient = useQueryClient();
function getRowItems(row: TableRow<ColTypesCat>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'Delete Category',
      async onSelect() {
        console.log('Deleting transaction', row.original.name);
        try {
          const response = await deleteCategoryMutation.mutateAsync({
            categoryId: row.original.categoryId,
          });
          await queryClient.invalidateQueries({
            queryKey: ['categories'],
          })
          await queryClient.invalidateQueries({
            queryKey: ['categories', 'all'],
          })
          await queryClient.invalidateQueries({
            queryKey: ['transactions', 'page'],
          })
          await queryClient.invalidateQueries({
            queryKey: ['account', 'get'],
          })
        } catch (error) {
          console.error('Error deleting category:', error);
        }
      },
    },
    {
      label: 'More Details',
      onSelect() {
        console.log('More Details', row.original.name);
      },
    },
  ];
}

// here we get tranasction options
const columns = computed<TableColumn<ColTypesCat>[]>(() =>
  getCategoriesCols(getRowItems)
);

const items = ref<ContextMenuItem[]>([]);
function onContextmenu(_e: Event, row: TableRow<ColTypesCat>) {
  items.value = getRowItems(row);
}
const table = useTemplateRef('table');

const pagination = ref({
  pageIndex: 0,
  pageSize: 10,
});


definePageMeta({
  middleware: ['require-user-info'],
  layout: 'dashboardlayout'
})
</script>
<template>
  <AppLoading v-if="isCategoriesLoading" />

  <div v-else-if="errorMessage" class="dashboard-error">
    <p class="dashboard-error-title">Couldn't load analytics</p>s
    <p class="dashboard-error-message">{{ errorMessage }}</p>
    <UButton @click="refetch()">Retry</UButton>
  </div>
  <div v-else-if="categoriesData" class="categories-page">
    <!-- Page header -->
    <header class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Categories</h1>
        <p class="page-subtitle">Manage your categories.</p>
      </div>
      <CreateCategory />
    </header>

    <!-- Tables card -->
    <UCard class="tables-card" :ui="{ body: 'p-0 sm:p-0' }">
      <div class="toolbar">
        <UInput v-model="globalFilter" icon="i-lucide-search" class="w-full max-w-sm"
          placeholder="Filter categories..." />
      </div>

      <UContextMenu :items="items">
        <UTable sticky :data="tableCategories" :columns="columns" class="flex-1" ref="table" :pagination-options="{
          getPaginationRowModel: getPaginationRowModel(),
        }" v-model:pagination="pagination" :ui="{ root: 'min-h-[770px]' }" v-model:global-filter="globalFilter"
          @contextmenu="onContextmenu">
          <template #expanded="{ row }">
            <pre>{{ row.original }}</pre>
          </template>
        </UTable>
      </UContextMenu>

      <footer class="table-footer">
        <span class="text-sm text-muted">
          {{ table?.tableApi?.getFilteredRowModel().rows.length ?? 0 }}
          categories
        </span>
        <UPagination :page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
          :items-per-page="table?.tableApi?.getState().pagination.pageSize"
          :total="table?.tableApi?.getFilteredRowModel().rows.length"
          @update:page="(p) => table?.tableApi?.setPageIndex(p - 1)" />
      </footer>
    </UCard>
  </div>
</template>

<style scoped>
.categories-page {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px 16px;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--ui-text-highlighted);
}

.page-subtitle {
  margin: 4px 0 0;
  font-size: 0.9rem;
  color: var(--ui-text-muted);
}

.tables-card {
  overflow: hidden;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--ui-border);
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--ui-border);
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
  }

  .table-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
