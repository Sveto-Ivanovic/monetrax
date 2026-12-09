<script setup lang="ts">

import PageFilter from '../../../components/analyticsPageComponents/PageFilter.vue';
import StateLineChart from '../../../components/analyticsPageComponents/StateLineChart.vue';
import AllProducts from '../../../components/analyticsPageComponents/AllProducts.vue';
import IncomeExpensePieCharts from '../../../components/analyticsPageComponents/IncomeExpensePieCharts.vue';
import RangeFilters from '../../../components/analyticsPageComponents/RangeFilters.vue';
import DoubleProductShow from '../../../components/analyticsPageComponents/DoubleProductShow.vue';
import {
  CalendarDate,
  Time,
  today,
  getLocalTimeZone,
} from '@internationalized/date';
import { getPaginationRowModel } from '@tanstack/vue-table';
import AppLoading from '~/components/loading/AppLoading.vue';
import {
  getTransactionColumns,
  type ColTypes,
} from '../../../utilis/analyticsPageUtilis/getTransactionCols.ts';
import { getCatCompColumns } from '../../../utilis/analyticsPageUtilis/getCatCompCols.ts';
import { formatCurrency } from '~/utilis/formaters/balanceFormater.ts';
import { formatDateTime } from '~/utilis/formaters/dateTimeFormater.ts';
import type { ContextMenuItem, DropdownMenuItem, TableColumn, TableRow } from '@nuxt/ui';
import { apiRouter } from '~/services/serviceWrapper.ts';
import { useUserStore } from '~/store/user/index.ts';
import { getErrorMessage } from '~/utilis/getErrormessage.ts';
import { zonedToUtc } from '~/utilis/timezoneUtilis/convertTimezone.ts';
import type { AnalyticsRequest } from '~/services/analytics/types.ts';

// part for analytics account page api, and filters
const router = useRoute()
const analyticsApi = apiRouter.analyticsApi();
const accountId = router.params.accountId;

const selectedTimezone = useUserStore().selectedTimeZone;

const dateFrom = shallowRef<CalendarDate>(
  today(selectedTimezone).subtract({ months: 1 })
);
const dateTo = shallowRef<CalendarDate>(today(selectedTimezone));
const timeFrom = shallowRef<Time>(new Time(0, 0, 0));
const timeTo = shallowRef<Time>(new Time(23, 59, 59));




function buildRequest(): AnalyticsRequest {
  return {
    dateFrom: zonedToUtc(`${dateFrom.value.toString()}T${timeFrom.value.toString()}`, selectedTimezone).toISOString(),
    dateTo: zonedToUtc(`${dateTo.value.toString()}T${timeTo.value.toString()}`, selectedTimezone).toISOString(),
    accountId: accountId as string,
  };
}

const appliedRequest = ref<AnalyticsRequest>(buildRequest());

const { data: analyticsData, isLoading, isError, error, refetch } =
  analyticsApi.fetchAnalytics(() => accountId as string, appliedRequest);


console.log(analyticsData)
const errorMessage = computed(() => (error.value ? getErrorMessage(error.value) : ""));


function onApply() {
  const next = buildRequest();
  const unchanged = JSON.stringify(next) === JSON.stringify(appliedRequest.value);
  appliedRequest.value = next;
  if (unchanged) refetch();
}

// tables & category chart
const globalFilter = ref('');

let tableTransactions = computed<ColTypes[]>(() => {
  const transactions = analyticsData.value?.transactionInformationPartList;

  if (!transactions || transactions.length === 0) {
    return [];
  }
  return transactions.map((x) => {
    return {
      name: x.name,
      description: x.description,
      amount: formatCurrency(x.amount, x.currency),
      categories: x.categories,
      date: formatDateTime(x.createdAt),
      categoryType: x.categoryType,
      rawAmount: x.amount,
      currency: x.currency,
      transactionId: x.transactionId,
      rawDate: x.createdAt,
    };
  });
});

const existingCategories = computed(() => {
  const setOfCategories = new Set<string>();
  const categoryIdsInTheTransactions =
    analyticsData.value?.transactionInformationPartList.forEach((x) => {
      const categories = x.categories;
      categories.forEach((x) => setOfCategories.add(x));
    });
  return [...setOfCategories];
});
// here we get tranasction options
const columns = computed<TableColumn<ColTypes>[]>(() =>
  getTransactionColumns(
    getRowItems,
    analyticsData.value?.currency ?? 'EUR',
    'UTC',
    existingCategories.value
  )
);

const router1 = useRouter()
function getRowItems(row: TableRow<ColTypes>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'More Details',
      onSelect() {
        console.log('More Details', row.original.name);
                                router1.push('/transactions/' + row.original.transactionId)

      },
    },
  ];
}

const items = ref<ContextMenuItem[]>([]);
function onContextmenu(_e: Event, row: TableRow<ColTypes>) {
  items.value = getRowItems(row);
}
const table = useTemplateRef('table');

const pagination = ref({
  pageIndex: 0,
  pageSize: 8,
});
///////////////////////////////////////////////////////////////////////////////
// period comparison section
///////////////////////////////////////////////////////////////////////////////
type DateRange = { start: CalendarDate; end: CalendarDate };

const dateRange1 = shallowRef<DateRange | undefined>(undefined);
const dateRange2 = shallowRef<DateRange | undefined>(undefined);
const dataExists = ref(false);
const toast = useToast();
function errorMsg(msg: string) {
  toast.add({
    title: 'Something went wrong',
    description: msg,
    icon: 'i-lucide-circle-alert',
    color: 'error',
  });
}

// cards
const compNetRef = ref<
  { val1: number; val2: number; precentDiff: number } | undefined
>(undefined);
const compIncomeRef = ref<
  { val1: number; val2: number; precentDiff: number } | undefined
>(undefined);
const compExpenseRef = ref<
  { val1: number; val2: number; precentDiff: number } | undefined
>(undefined);

// table
interface CategoryTable {
  categoryId: string;
  categoryName: string;
  categoryType: string;

  rawAmount1: number;
  baseAmount: number;

  rawAmount2: number;
  compareAmount: number;
  totalAmount: number;

  difference: number;
  percentageChange: number | null;
  trend: string;
  changeType: string;
}
const tableRef = ref<CategoryTable[] | undefined>(undefined);

// products
interface ProductItem {
  productName: string;
  amount: number;
  numberOfPurchases: number;
}
const productRef = ref<
  { dateR1: ProductItem[]; dateR2: ProductItem[] } | undefined
>(undefined);

// apply function that fills the data
function extractRangeData(
  data: Record<string, any>,
  dateFrom: string,
  dateTo: string
) {
  return Object.fromEntries(
    Object.entries(data).filter(
      ([date, val]) => date >= dateFrom && date <= dateTo
    )
  );
}

function onApply2() {
  console.log('apply comp range');

  if (!(dateRange1.value && dateRange2.value)) {
    errorMsg('Both ranges must be present');
    dataExists.value = false;
    return;
  }
  dataExists.value = true;
  let recordCategoryData: Record<string, {
    val1: number;
    val2: number;
    categoryName: string;
    categoryKind: string;
    categoryId: string;
  }> = {};
  ///////////////////////////////////////////////
  // date range 1
  ///////////////////////////////////////////////
  const dataIncomeR1 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountIncome ?? {},
      dateRange1.value.start.toString(),
      dateRange1.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);
  const dataExpenseR1 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountExpense ?? {},
      dateRange1.value.start.toString(),
      dateRange1.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);
  const dataNetR1 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountNet ?? {},
      dateRange1.value.start.toString(),
      dateRange1.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);

  const dataCategoriesR1 = Object.values(
    extractRangeData(
      analyticsData.value?.stringListMapCategoriesByDate ?? {},
      dateRange1.value.start.toString(),
      dateRange1.value.end.toString()
    )
  ).flat();

  dataCategoriesR1.forEach((x) => {
    if (x.categoryName in recordCategoryData) {
      recordCategoryData[x.categoryName]!.val1 =
        recordCategoryData[x.categoryName]!.val1 + x.amount;
    } else {
      recordCategoryData[x.categoryName] = {
        val1: x.amount,
        val2: 0,
        categoryName: x.categoryName,
        categoryKind: x.categoryKind,
        categoryId: x.categoryId,
      };
    }
  });

  const dataProductsR1 = Object.values(
    extractRangeData(
      analyticsData.value?.stringListMapProductByDate ?? {},
      dateRange1.value.start.toString(),
      dateRange1.value.end.toString()
    )
  ).flat();

  let productListR1: Record<string, any> = {};
  dataProductsR1.forEach((x) => {
    if (x.productName in productListR1) {
      productListR1[x.productName].amount =
        productListR1[x.productName].amount + x.amount;
      productListR1[x.productName].numberOfPurchases =
        productListR1[x.productName].numberOfPurchases + x.numberOfPurchases;
    } else {
      productListR1[x.productName] = {
        amount: x.amount,
        productName: x.productName,
        numberOfPurchases: x.numberOfPurchases,
      };
    }
  });

  ///////////////////////////////////////////////////////
  // date range 1
  //////////////////////////////////////////////////////
  const dataIncomeR2 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountIncome ?? {},
      dateRange2.value.start.toString(),
      dateRange2.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);
  const dataExpenseR2 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountExpense ?? {},
      dateRange2.value.start.toString(),
      dateRange2.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);
  const dataNetR2 = Object.values(
    extractRangeData(
      analyticsData.value?.mapDateAmountNet ?? {},
      dateRange2.value.start.toString(),
      dateRange2.value.end.toString()
    )
  ).reduce((sum, x) => (sum = sum + x), 0);

  const dataCategoriesR2 = Object.values(
    extractRangeData(
      analyticsData.value?.stringListMapCategoriesByDate ?? {},
      dateRange2.value.start.toString(),
      dateRange2.value.end.toString()
    )
  ).flat();

  dataCategoriesR2.forEach((x) => {
    if (recordCategoryData[x.categoryName]) {
      recordCategoryData[x.categoryName]!.val2 =
        recordCategoryData[x.categoryName]!.val2 + x.amount;
    } else {
      recordCategoryData[x.categoryName] = {
        val1: 0,
        val2: x.amount,
        categoryName: x.categoryName,
        categoryKind: x.categoryKind,
        categoryId: x.categoryId,
      };
    }
  });

  const dataProductsR2 = Object.values(
    extractRangeData(
      analyticsData.value?.stringListMapProductByDate ?? {},
      dateRange2.value.start.toString(),
      dateRange2.value.end.toString()
    )
  ).flat();

  let productListR2: Record<string, any> = {};
  dataProductsR2.forEach((x) => {
    if (productListR2[x.productName]) {
      productListR2[x.productName].amount =
        productListR2[x.productName].amount + x.amount;
      productListR2[x.productName].numberOfPurchases =
        productListR2[x.productName].numberOfPurchases + x.numberOfPurchases;
    } else {
      productListR2[x.productName] = {
        amount: x.amount,
        productName: x.productName,
        numberOfPurchases: x.numberOfPurchases,
      };
    }
  });

  ////////////////////////////////////////////
  // assign data
  ////////////////////////////////////////////

  compNetRef.value = {
    val1: dataNetR1,
    val2: dataNetR2,
    precentDiff:
      dataNetR1 !== 0
        ? ((-dataNetR1 + dataNetR2) / Math.abs(dataNetR1)) * 100
        : 0,
  };
  compIncomeRef.value = {
    val1: dataIncomeR1,
    val2: dataIncomeR2,
    precentDiff:
      dataIncomeR1 !== 0
        ? ((dataIncomeR2 - dataIncomeR1) / Math.abs(dataIncomeR1)) * 100
        : 0,
  };
  compExpenseRef.value = {
    val1: dataExpenseR1,
    val2: dataExpenseR2,
    precentDiff:
      dataExpenseR1 !== 0
        ? ((dataExpenseR2 - dataExpenseR1) / Math.abs(dataExpenseR1)) * 100
        : 0,
  };

  tableRef.value = Object.values(recordCategoryData).map((x) => {
    const isExpense =
      x.categoryKind === 'EXPENSE' ||
      x.categoryKind === 'ADJUSTMENT_MINUS' ||
      x.categoryKind === 'TRANSFER_TO';

    const changeType = (() => {
      switch (true) {
        case x.val1 > x.val2 && isExpense:
          return 'positive';

        case x.val1 < x.val2 && isExpense:
          return 'negative';

        case x.val1 > x.val2 && !isExpense:
          return 'negative';

        case x.val1 < x.val2 && !isExpense:
          return 'positive';

        default:
          return 'neutral';
      }
    })();

    return {
      categoryId: x.categoryId,
      categoryName: x.categoryName,
      categoryType: x.categoryKind,

      baseAmount: x.val1,
      compareAmount: x.val2,
      rawAmount1: x.val1,
      rawAmount2: x.val2,
      totalAmount: x.val1 + x.val2,

      difference: Math.abs(x.val1 - x.val2),
      percentageChange:
        x.val1 !== 0 ? ((x.val2 - x.val1) / Math.abs(x.val1)) * 100 : 0,

      trend: x.val2 > x.val1 ? 'up' : x.val2 < x.val1 ? 'down' : 'stable',

      changeType: changeType,
    };
  });

  productRef.value = {
    dateR1: Object.values(productListR1),
    dateR2: Object.values(productListR2),
  };
}

const table1 = useTemplateRef('table1');
const globalFilter1 = ref('');

const pagination1 = ref({
  pageIndex: 0,
  pageSize: 8,
});

const colOptCatComp = computed<TableColumn<CategoryTable>[]>(() =>
  getCatCompColumns(analyticsData.value?.currency ?? 'EUR')
);

function getRowItems1(row: TableRow<CategoryTable>): DropdownMenuItem[] {
  return [
    { type: 'label', label: 'Actions' },
    {
      label: 'More Details',
      onSelect() {
        console.log('More Details', row.original.categoryId);
      },
    },
  ];
}

const items1 = ref<ContextMenuItem[]>([]);
function onContextmenu1(_e: Event, row: TableRow<CategoryTable>) {
  items.value = getRowItems1(row);
}

// three cards
type Metric = {
  val1: number;
  val2: number;
  precentDiff: number;
};

type MetricType = 'net' | 'income' | 'expense';

const getChangeStatus = (type: MetricType, data?: Metric) => {
  if (!data) return 'neutral';

  if (data.val1 === data.val2) return 'neutral';

  const isPositive =
    type === 'expense' ? data.val1 > data.val2 : data.val1 < data.val2;

  return isPositive ? 'positive' : 'negative';
};

const getChangeIcon = (status: string) => {
  if (status === 'positive') return 'i-lucide-trending-up';
  if (status === 'negative') return 'i-lucide-trending-down';
  return 'i-lucide-minus';
};



definePageMeta({
  middleware: ['require-user-info', 'account-breadcrumbs'],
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
  <div v-else-if="analyticsData" class="acc-analytics-page">
    <!--   Page header     -->
    <div class="acc-analytics-header">
      <div class="acc-name">{{ analyticsData?.accountName ?? 'Unknown' }}</div>

      <div class="button-filter">
        <UPopover :content="{ align: 'end', side: 'bottom', sideOffset: 8 }">
          <UButton label="Filters" color="neutral" variant="subtle" />

          <template #content>
            <PageFilter v-model:date-from="dateFrom" v-model:date-to="dateTo" v-model:time-from="timeFrom"
              v-model:time-to="timeTo" @apply="onApply" />
          </template>
        </UPopover>
      </div>
    </div>

    <!-- Net income  -->
    <div class="three-cards">
      <div class="net-card">
        <div class="net-card-header">
          <span> Net </span>
          <UIcon name="i-lucide-house" class="size-5" />
        </div>

        <div class="net-content">
          <span> Amount </span>
          <span class="net-amount"> {{ formatCurrency(analyticsData?.net ?? 0, analyticsData?.currency ?? 'EUR') }}
          </span>
        </div>
      </div>

      <div class="income-card">
        <div class="income-card-header">
          <span> Income </span>
          <UIcon name="i-lucide-arrow-up" class="size-5" />
        </div>

        <div class="income-content">
          <span> Amount </span>
          <span class="income-amount"> {{ formatCurrency(analyticsData?.incomeTotal ?? 0, analyticsData?.currency ??
            'EUR')
            }} </span>
        </div>
      </div>

      <div class="expense-card">
        <div class="expense-card-header">
          <span> Income </span>
          <UIcon name="i-lucide-arrow-down" class="size-5" />
        </div>

        <div class="expense-content">
          <span> Amount </span>
          <span class="expense-amount"> {{ formatCurrency(analyticsData?.expenseTotal ?? 0, analyticsData?.currency ??
            'EUR') }} </span>
        </div>
      </div>
    </div>

    <div class="state-linechart-and-products">
      <StateLineChart :income="analyticsData?.income ?? []" :expense="analyticsData?.expense ?? []"
        :currency="analyticsData?.currency ?? 'EUR'" />
      <AllProducts :products="analyticsData?.productsList ?? []" :currency="analyticsData?.currency ?? 'EUR'" />
    </div>

    <!-- Table row -->
    <div class="transaction-table-and-category-chart">
      <div class="trans-table-alerts">
        <div class="flex px-4 py-3.5 border-b border-accented gap-1">
          <UInput v-model="globalFilter" class="max-w-sm" placeholder="Filter..." />

          <UIcon name="i-lucide-info" class="size-5 text-muted cursor-help"
            title="If you want to target just specific category enter its name and add * at the end of it" />
        </div>

        <UContextMenu :items="items">
          <UTable sticky :data="tableTransactions" :columns="columns" class="flex-1" ref="table" :pagination-options="{
            getPaginationRowModel: getPaginationRowModel(),
          }" v-model:pagination="pagination" :ui="{ root: 'min-h-[720px]' }" v-model:global-filter="globalFilter"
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
          <UPagination :page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
            :items-per-page="table?.tableApi?.getState().pagination.pageSize"
            :total="table?.tableApi?.getFilteredRowModel().rows.length"
            @update:page="(p) => table?.tableApi?.setPageIndex(p - 1)" />
        </footer>
      </div>

      <IncomeExpensePieCharts :currency="'EUR'"
        :categoryStateListExpense="analyticsData?.categoryStateListExpense ?? []"
        :categoryStateListIncome="analyticsData?.categoryStateListIncome ?? []" />
    </div>

    <div class="seperator"></div>

    <div class="comparison-wrapper">
      <div class="comparison-header">
        <span class="h-name"> Period Insights </span>

        <div class="button-filter">
          <UPopover>
            <UButton label="Select Ranges" color="neutral" variant="subtle" />

            <template #content>
              <div class="filter-content">
                <RangeFilters :listOfUniqueDatesWithYMD="Object.keys(analyticsData?.mapDateAmountIncome ?? {})
                  " v-model:dateFrom="dateRange1" v-model:dateTo="dateRange2" @apply="onApply2" />
              </div>
            </template>
          </UPopover>
        </div>
      </div>

      <div class="comp-content" v-if="dataExists">
        <div class="cards-3-comp">
          <!-- Net -->
          <div class="comp-card net">
            <div class="comp-header">
              <span>Net</span>
              <UIcon name="i-lucide-house" class="size-5" />
            </div>

            <div class="comp-value">
              {{ formatCurrency(compNetRef?.val2 ?? 0, analyticsData?.currency ?? 'EUR') }}
            </div>

            <div class="comp-footer">
              <span>Previous: {{ formatCurrency(compNetRef?.val1 ?? 0, analyticsData?.currency ?? 'EUR') }}</span>
              <span class="comp-diff" :class="getChangeStatus('net', compNetRef)">
                <UIcon :name="getChangeIcon(getChangeStatus('net', compNetRef))" class="size-3.5" />
                {{ compNetRef?.precentDiff?.toFixed(2) ?? '0.00' }}%
              </span>
            </div>
          </div>

          <!-- Income -->
          <div class="comp-card income">
            <div class="comp-header">
              <span>Income</span>
              <UIcon name="i-lucide-arrow-up" class="size-5" />
            </div>

            <div class="comp-value">
              {{ formatCurrency(compIncomeRef?.val2 ?? 0, analyticsData?.currency ?? 'EUR') }}
            </div>

            <div class="comp-footer">
              <span>Previous:
                {{ formatCurrency(compIncomeRef?.val1 ?? 0, analyticsData?.currency ?? 'EUR') }}</span>
              <span class="comp-diff" :class="getChangeStatus('income', compIncomeRef)">
                <UIcon :name="getChangeIcon(getChangeStatus('income', compIncomeRef))
                  " class="size-3.5" />
                {{ compIncomeRef?.precentDiff?.toFixed(2) ?? '0.00' }}%
              </span>
            </div>
          </div>

          <!-- Expense -->
          <div class="comp-card expense">
            <div class="comp-header">
              <span>Expense</span>
              <UIcon name="i-lucide-arrow-down" class="size-5" />
            </div>

            <div class="comp-value">
              {{ formatCurrency(compExpenseRef?.val2 ?? 0, analyticsData?.currency ?? 'EUR') }}
            </div>

            <div class="comp-footer">
              <span>Previous:
                {{ formatCurrency(compExpenseRef?.val1 ?? 0, analyticsData?.currency ?? 'EUR') }}</span>
              <span class="comp-diff" :class="getChangeStatus('expense', compExpenseRef)">
                <UIcon :name="getChangeIcon(getChangeStatus('expense', compExpenseRef))
                  " class="size-3.5" />
                {{ compExpenseRef?.precentDiff?.toFixed(2) ?? '0.00' }}%
              </span>
            </div>
          </div>
        </div>

        <div class="cat-table-prod-show">
          <div class="trans-table-alerts">
            <div class="flex px-4 py-3.5 border-b border-accented gap-1">
              <UInput v-model="globalFilter1" class="max-w-sm" placeholder="Filter..." />
            </div>

            <UContextMenu :items="items1">
              <UTable sticky :data="tableRef" :columns="colOptCatComp" class="flex-1" ref="table1" :pagination-options="{
                getPaginationRowModel: getPaginationRowModel(),
              }" v-model:pagination="pagination1" :ui="{ root: 'min-h-[720px]' }" v-model:global-filter="globalFilter1"
                @contextmenu="onContextmenu1">
                <template #expanded="{ row }">
                  <pre>{{ row.original }}</pre>
                </template>
              </UTable>
            </UContextMenu>

            <div class="flex justify-end border-t border-default pt-4 px-4">
              <UPagination :page="(table1?.tableApi?.getState().pagination.pageIndex || 0) + 1
                " :items-per-page="table1?.tableApi?.getState().pagination.pageSize
                  " :total="table1?.tableApi?.getFilteredRowModel().rows.length"
                @update:page="(p) => table1?.tableApi?.setPageIndex(p - 1)" />
            </div>
          </div>

          <DoubleProductShow :products1="productRef && productRef.dateR1 ? productRef.dateR1 : []"
            :currency="analyticsData?.currency ?? 'EUR'"
            :products2="productRef && productRef.dateR2 ? productRef.dateR2 : []" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.acc-analytics-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  width: 100%;
  box-sizing: border-box;
}

.acc-analytics-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--ui-border, #e5e7eb);
}

.acc-name {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.75rem;
  color: var(--ui-text-highlighted, #111827);
  min-width: 0;
  overflow-wrap: anywhere;
}

.button-filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-content {
  padding: 0.5rem;
  max-width: calc(100vw - 1rem);
  overflow-x: auto;
}

.three-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
}

.net-card,
.income-card,
.expense-card {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.25rem;
  border-radius: 0.875rem;
  color: #fff;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  min-width: 0;
}

@media (hover: hover) {

  .net-card:hover,
  .income-card:hover,
  .expense-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  }
}

.net-card-header,
.income-card-header,
.expense-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.95rem;
  font-weight: 500;
  opacity: 0.9;
}

.net-content,
.income-content,
.expense-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.85rem;
  opacity: 0.85;
}

.net-amount,
.income-amount,
.expense-amount {
  font-size: clamp(1.4rem, 5vw, 1.75rem);
  font-weight: 700;
  opacity: 1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.net-card {
  background: linear-gradient(135deg, #1e3a8a, #1e40af);
}

.income-card {
  background: linear-gradient(135deg, #065f46, #047857);
}

.expense-card {
  background: linear-gradient(135deg, #991b1b, #b91c1c);
}

.transaction-table-and-category-chart,
.state-linechart-and-products {
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: 24px;
  width: 100%;
  align-items: stretch;
}

.transaction-table-and-category-chart>*,
.state-linechart-and-products>* {
  min-width: 0;
}

.trans-table-alerts {
  flex: 3;
  padding: 24px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
}

@media (max-width: 1024px) {

  .transaction-table-and-category-chart,
  .state-linechart-and-products {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .acc-analytics-page {
    padding: 1rem 0.75rem;
    gap: 1rem;
  }

  .acc-analytics-header {
    padding-bottom: 0.75rem;
  }

  .acc-name {
    font-size: 1.125rem;
  }

  .button-filter {
    width: 100%;
  }

  .button-filter :deep(button) {
    width: 100%;
    justify-content: center;
  }

  .three-cards {
    gap: 0.75rem;
  }

  .net-card,
  .income-card,
  .expense-card {
    padding: 1rem;
    gap: 1rem;
  }

  .transaction-table-and-category-chart,
  .state-linechart-and-products {
    gap: 1rem;
  }

  .trans-table-alerts {
    padding: 12px;
    border-radius: 10px;
  }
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

.seperator {
  height: 1px;
  margin: 1.5rem 0;
  background: var(--ui-border);
}

.comparison-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.comparison-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.h-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.button-filter {
  display: flex;
  align-items: center;
}

.filter-content {
  padding: 0.5rem;
  width: min(720px, 90vw);
}

.cards-3-comp {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  width: 100%;
}

.comp-card {
  padding: 20px;
  border-radius: 12px;
  border: 1px solid;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.comp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
}

.comp-icon {
  font-size: 20px;
}

.comp-value {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.8px;
}

.comp-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  opacity: 0.8;
}

.comp-diff {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.comp-diff.positive {
  color: #16a34a;
  background: #dcfce7;
}

.comp-diff.negative {
  color: #dc2626;
  background: #fee2e2;
}

.comp-diff.neutral {
  color: #64748b;
  background: #f1f5f9;
}

.comp-card.net {
  color: #2563eb;
  background: #eff6ff;
  border-color: #bfdbfe;
}

.comp-card.income {
  color: #16a34a;
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.comp-card.expense {
  color: #dc2626;
  background: #fef2f2;
  border-color: #fecaca;
}

@media (max-width: 768px) {
  .cards-3-comp {
    grid-template-columns: 1fr;
  }
}

.comp-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
  min-width: 0;
}

.cat-table-prod-show {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
  gap: 24px;
  width: 100%;
  align-items: start;
}

.cat-table-prod-show>* {
  min-width: 0;
}

@media (max-width: 1024px) {
  .cat-table-prod-show {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {

  .comp-content,
  .cat-table-prod-show {
    gap: 1rem;
  }
}
</style>
