<script setup lang="ts">
import { getPaginationRowModel } from '@tanstack/vue-table';
import {
  getTransactionColumns,
  getRecurringTransactionColumns
} from '../../utilis/tables/transactionPageCols.ts';
import type {
  ColTypes,
  RecurringColTypes,
} from '../../utilis/tables/transactionPageCols.ts';
import type { DropdownMenuItem, TableColumn, ContextMenuItem } from '@nuxt/ui';
import type { TableRow } from '@nuxt/ui';
import { formatCurrency } from '~/utilis/formaters/balanceFormater.ts';
import { formatDateTime } from '~/utilis/formaters/dateTimeFormater.ts';
import CreateTransactionPopUp from '~/components/transactions/CreateTransactionPopUp.vue';
import { useUserStore } from '~/store/user/index.ts';
import { utcToZoned } from '~/utilis/timezoneUtilis/convertTimezone.ts';
import { apiRouter } from '~/services/serviceWrapper.ts';
import { getErrorMessage } from '~/utilis/getErrormessage.ts';
import AppLoading from '~/components/loading/AppLoading.vue';
import { useQueryClient } from '@tanstack/vue-query';

const transactionApi = apiRouter.transactionApi();
const { data, isLoading, isError, error, refetch } = transactionApi.fetchPageTransactions();

const errorMessage = computed(() =>
  error.value ? getErrorMessage(error.value) : ""
);
const userStore = useUserStore();

const selectedTimezone = computed(() => userStore.selectedTimeZone ?? 'UTC');
const itemsTab = [
  {
    label: 'Transactions',
    slot: 'transactions',
  },
  {
    label: 'Recurring Transactions',
    slot: 'recurring',
  },
];

const globalFilter = ref('');

let tableTransactions = computed<ColTypes[]>(() => {
  const transactions = data.value?.transactions ?? [];

  if (!transactions || transactions.length === 0) {
    return [];
  }
  return transactions.map((x) => {
    return {
      name: x.name,
      description: x.description,
      amount: formatCurrency(x.amount, x.currency),
      categories: x.categories,
      date: formatDateTime(utcToZoned(x.createdAt, selectedTimezone.value)),
      categoryType: x.categoryType,
      rawAmount: x.amount,
      currency: x.currency,
      transactionId: x.transactionId,
      rawDate: utcToZoned(x.createdAt, selectedTimezone.value),
      accountName: x.accountName,
      accountId: x.accountId,
    };
  });
});

const existingCategories = computed(() => {
  const setOfCategories = new Set<string>();
  const categoryIdsInTheTransactions = data.value?.transactions?.forEach((x) => {
    const categories = x.categories;
    categories.forEach((x) => setOfCategories.add(x));
  });
  return [...setOfCategories];
});


const transactionDeleteMutation = apiRouter.transactionApi().deleteTransaction()
const queryClient = useQueryClient();
const router = useRouter();
function getRowItems(row: TableRow<ColTypes>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'Delete Transaction',
      async onSelect() {
        console.log('Deleting transaction', row.original.name);

        try {
          await transactionDeleteMutation.mutateAsync({ transactionId: row.original.transactionId })

          await queryClient.invalidateQueries({ queryKey: ['account', 'get'] })
          await queryClient.invalidateQueries({ queryKey: ['transactions', 'page'] })
        } catch (err) {
          console.log(err)
        }

      },
    },
    {
      label: 'More Details',
      onSelect() {
        console.log('More Details', row.original.name);
        router.push('/transactions/' + row.original.transactionId)

      },
    },
    {
      label: 'Visit Account',
      onSelect() {
        console.log('More Details', row.original.name);
        router.push('/accounts/' + row.original.accountId)
      },
    },
  ];
}

// here we get tranasction options
const columns = computed<TableColumn<ColTypes>[]>(() =>
  getTransactionColumns(getRowItems, selectedTimezone.value, existingCategories.value)
);

const items = ref<ContextMenuItem[]>([]);
function onContextmenu(_e: Event, row: TableRow<ColTypes>) {
  items.value = getRowItems(row);
}
const table = useTemplateRef('table');

const pagination = ref({
  pageIndex: 0,
  pageSize: 10,
});

// second table

const globalFilter1 = ref('');

let tableTransactions1 = computed<RecurringColTypes[]>(() => {
  const transactions = data.value?.recurrenceTransactions ?? [];

  if (!transactions || transactions.length === 0) {
    return [];
  }
  return transactions.map((x) => {
    return {
      name: x.name,
      description: x.description,
      recurrenceRuleId: x.recurrenceRuleId,
      recurrenceUnit: x.recurrenceUnit,
      intervalCount: x.intervalCount,
      lastRunDate: x.lastRunDate ?? '',
      rawLastRunDate: x.lastRunDate ?? '',
      nextRunDate: x.nextRunDate ?? '',
      rawNextRunDate: x.nextRunDate ?? '',
      maxOccurrences: x.maxOccurrences,
      occurrencesGenerated: x.occurrencesGenerated,
      transactionId: x.originalTransactionId,
      accountName: x.accountName,
      accountId: x.accountId,
      originalTransactionId: x.originalTransactionId,
    };
  });
});


function getRowItems1(row: TableRow<RecurringColTypes>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'Delete Recurring Transaction',
      async onSelect() {
        console.log('Deleting transaction', row.original.name);
      },
    },
    {
      label: 'Visit Original Transaction',
      onSelect() {
        console.log('More Details', row.original.name);
                router.push('/transactions/' + row.original.originalTransactionId)

      },
    },
    {
      label: 'Visit Account',
      onSelect() {
        console.log('More Details', row.original.name);
                router.push('/accounts/' + row.original.accountId)

      },
    },
  ];
}

// here we get tranasction options
const columns1 = computed<TableColumn<RecurringColTypes>[]>(() =>
  getRecurringTransactionColumns(getRowItems1, selectedTimezone.value)
);

const items1 = ref<ContextMenuItem[]>([]);
function onContextmenu1(_e: Event, row: TableRow<RecurringColTypes>) {
  items1.value = getRowItems1(row);
}
const table1 = useTemplateRef('table1');

const pagination1 = ref({
  pageIndex: 0,
  pageSize: 10,
});



definePageMeta({
  middleware: ['require-user-info'],
  layout: 'dashboardlayout'
})
</script>
<template>
  <AppLoading v-if="isLoading" />

  <div v-else-if="isError" class="dashboard-error">
    <p class="dashboard-error-title">Couldn't load transactions</p>
    <p class="dashboard-error-message">{{ errorMessage }}</p>
    <UButton @click="refetch()">Retry</UButton>
  </div>
  <div v-else-if="data" class="transactions-page">
    <!-- Page header -->
    <header class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Transactions</h1>
        <p class="page-subtitle">
          Review your transactions and manage recurring ones.
        </p>
      </div>

      <CreateTransactionPopUp :disabled="false" :categories="data.categoryInformationList?.map((x) => { return { categoryId: x.categoryId, name: x.name } })
        " :accountProps="data.accounts ?? []"></CreateTransactionPopUp>
    </header>

    <!-- Tables card -->
    <UCard class="tables-card" :ui="{ body: 'p-0 sm:p-0' }">
      <UTabs :items="itemsTab" variant="link" :ui="{ root: 'gap-0', list: 'px-4', content: 'w-full' }">
        <!-- Transactions -->
        <template #transactions>
          <div class="toolbar">
            <UInput v-model="globalFilter" icon="i-lucide-search" class="w-full max-w-sm"
              placeholder="Filter transactions..." />
            <UTooltip text="To target a specific category, enter its name followed by *">
              <UIcon name="i-lucide-info" class="size-5 text-muted cursor-help" />
            </UTooltip>
          </div>

          <UContextMenu :items="items">
            <UTable sticky :data="tableTransactions" :columns="columns" class="flex-1" ref="table" :pagination-options="{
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
              transactions
            </span>
            <UPagination :page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1
              " :items-per-page="table?.tableApi?.getState().pagination.pageSize
                  " :total="table?.tableApi?.getFilteredRowModel().rows.length"
              @update:page="(p) => table?.tableApi?.setPageIndex(p - 1)" />
          </footer>
        </template>

        <!-- Recurring -->
        <template #recurring>
          <div class="toolbar">
            <UInput v-model="globalFilter1" icon="i-lucide-search" class="w-full max-w-sm"
              placeholder="Filter recurring transactions..." />
          </div>

          <UContextMenu :items="items1">
            <UTable sticky :data="tableTransactions1" :columns="columns1" class="flex-1" ref="table1"
              :pagination-options="{
                getPaginationRowModel: getPaginationRowModel(),
              }" v-model:pagination="pagination1" :ui="{ root: 'min-h-[770px]' }"
              v-model:global-filter="globalFilter1" @contextmenu="onContextmenu1">
              <template #expanded="{ row }">
                <pre>{{ row.original }}</pre>
              </template>
            </UTable>
          </UContextMenu>

          <footer class="table-footer">
            <span class="text-sm text-muted">
              {{ table1?.tableApi?.getFilteredRowModel().rows.length ?? 0 }}
              recurring transactions
            </span>
            <UPagination :page="(table1?.tableApi?.getState().pagination.pageIndex || 0) + 1
              " :items-per-page="table1?.tableApi?.getState().pagination.pageSize
                  " :total="table1?.tableApi?.getFilteredRowModel().rows.length"
              @update:page="(p) => table1?.tableApi?.setPageIndex(p - 1)" />
          </footer>
        </template>
      </UTabs>
    </UCard>
  </div>
</template>

<style scoped>
.transactions-page {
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
