<script setup lang="ts">
import type { ContextMenuItem, DropdownMenuItem, TableColumn, TableRow } from '@nuxt/ui';
import { getPaginationRowModel } from '@tanstack/vue-table';
import { useUserStore } from '~/store/user';
import { formatDateTime } from '~/utilis/formaters/dateTimeFormater';
import { getAlertColumns, type AlertData } from '~/utilis/tables/alertCols';
import { utcToZoned } from '~/utilis/timezoneUtilis/convertTimezone';
import CreateAlertPopUp from '~/components/transactions/CreateAlertPopUp.vue';
import { apiRouter } from '~/services/serviceWrapper';
import { getErrorMessage } from '~/utilis/getErrormessage';
import { useQueryClient } from '@tanstack/vue-query';
import AppLoading from '~/components/loading/AppLoading.vue';


const userStore = useUserStore();
const selectedTimezone = computed(() => userStore.selectedTimeZone);
const globalFilter = ref('');


const alertApi = apiRouter.alertApi();
const { data: alertResponseData, isLoading: isLoading, isError, error, refetch } = alertApi.getAlertPageData();
const errorMessage = computed(() =>
  error.value ? getErrorMessage(error.value) : ""
);

console.log('alertResponseData', alertResponseData.value);

const alertData = computed(() => {
    return alertResponseData.value?.alerts.map((alert) => {
        return {
            alertId: alert.alertId,
            name: alert.name,
            description: alert.description,
            dateFrom: formatDateTime(utcToZoned( alert.dateFrom, selectedTimezone.value)),
            dateTo: formatDateTime(utcToZoned( alert.dateTo, selectedTimezone.value)),
            rawDateFrom: utcToZoned( alert.dateFrom, selectedTimezone.value),
            rawDateTo: utcToZoned( alert.dateTo, selectedTimezone.value),
            accountCurrency: alert.accountCurrency,
            filters: alert.filters.map((filter) => {

                const categoryAmount = alert.alertStates.find(
                    (state) => state.categoryId === filter.categoryId
                )?.amount || 0;


                return {
                    categoryId: filter.categoryId,
                    categoryName: filter.categoryName,
                    ruleType: filter.ruleType,
                    limitValueLowOrEqual: filter.limitValueLowOrEqual,
                    limitValueHigh: filter.limitValueHigh,
                    categoryAmount: categoryAmount
                };

            }),
            breached: alert.breached,
            active: alert.active,
            accountName: alert.accountName,
            accountId: alert.accountId
        };
    });
});

const alertDeleteMutation = alertApi.deleteAlert();
const queryClient = useQueryClient();

const router=useRouter();
function getRowItems(row: TableRow<AlertData>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'Delete Alert',
      async onSelect() {
        console.log('Deleting alert', row.original.name);
        try {
          await alertDeleteMutation.mutateAsync({ alertId: row.original.alertId });
          await queryClient.invalidateQueries({ queryKey: ['alerts', 'page', 'data'] });
        } catch (error) {
          console.error('Error deleting alert:', error);
        }
      },
    },
    {
      label: 'More Details',
      onSelect() {
        console.log('More Details', row.original.name);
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

const existingalerts = computed(() => {
  const alertsSet = new Set<string>();
  alertData.value?.forEach((alert) => {
    alert.filters.forEach((filter) => {
      alertsSet.add(filter.categoryName);
    });
  });
  return Array.from(alertsSet);
});

const columns = computed<TableColumn<AlertData>[]>(() =>
  getAlertColumns(getRowItems, selectedTimezone.value, existingalerts.value)
);


const items = ref<ContextMenuItem[]>([]);
function onContextmenu(_e: Event, row: TableRow<AlertData>) {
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
  <AppLoading v-if="isLoading" />

  <div v-else-if="isError" class="dashboard-error">
    <p class="dashboard-error-title">Couldn't load analytics</p>s
    <p class="dashboard-error-message">{{ errorMessage }}</p>
    <UButton @click="refetch()">Retry</UButton>
  </div>
 <div v-else-if="alertData" class="alerts-page">
    <!-- Page header -->
    <header class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Alerts</h1>
        <p class="page-subtitle">Manage your alerts.</p>
      </div>
            <CreateAlertPopUp
            :categories="alertResponseData?.categoryInformationList ?? []"
            :disabled="false"
            :accounts="alertResponseData?.accounts ?? []"
            
            />
    </header>

    <!-- Tables card -->
    <UCard class="tables-card" :ui="{ body: 'p-0 sm:p-0' }">
      <div class="toolbar">
        <UInput v-model="globalFilter" icon="i-lucide-search" class="w-full max-w-sm"
          placeholder="Filter alerts..." />
      </div>

      <UContextMenu :items="items">
        <UTable sticky :data="alertData" :columns="columns" class="flex-1" ref="table" :pagination-options="{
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
          alerts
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

.alerts-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.page-title {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--ui-text-highlighted);
}

.page-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

.tables-card {
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  background: var(--ui-bg);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
}

@media (max-width: 640px) {
  .alerts-page {
    padding: 1rem;
    gap: 1rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .table-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>