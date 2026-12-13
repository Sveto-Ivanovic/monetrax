<script setup lang="ts">
import { CalendarDate, now, Time } from '@internationalized/date';
import type { FormSubmitEvent } from '@nuxt/ui';
import { useQueryClient } from '@tanstack/vue-query';
import { apiRouter } from '~/services/serviceWrapper';
import type { TransactionUpdate } from '~/services/transactions/types';
import { useUserStore } from '~/store/user';
import type { TransactionInformation } from '~/services/transactions/types';

import { getErrorMessage } from '~/utilis/getErrormessage';
import { utcToZoned, zonedToUtc } from '~/utilis/timezoneUtilis/convertTimezone';
import * as v from 'valibot';
import { formatCurrency } from '~/utilis/formaters/balanceFormater';
import { formatDateTime } from '~/utilis/formaters/dateTimeFormater';
import { stringToColors } from '~/utilis/formaters/colorGetter';
import AppLoading from '~/components/loading/AppLoading.vue';

const route = useRoute()
const inputDate = useTemplateRef('inputDate');
const uuid = () => crypto.randomUUID();
const transactionApi = apiRouter.transactionApi();

const { data: transactionData, isError, error, refetch, isLoading } = transactionApi.fetchTransaction(route.params.transactionId as string);

const errorMessage = computed(() =>
  error.value ? getErrorMessage(error.value) : ""
);

const userstore = useUserStore();

const selectedTimezone = computed(() => {
  return userstore.selectedTimeZone
})

const schema = v.object({
  name: v.pipe(v.string(), v.minLength(4, 'Must be at least 4 characters')),
  description: v.pipe(v.string()),

  amount: v.pipe(v.number(), v.minValue(0.01)),
  categories: v.pipe(
    v.array(
      v.object({
        categoryId: v.string(),
        name: v.string(),
      })
    ),
    v.minLength(1, 'Select at least one category')
  ),
});

// put label key in multi select to be name
console.log(transactionData)

type Schema = v.InferOutput<typeof schema>;
const state = reactive({
  name: transactionData.value?.name ?? "Unknown",
  description: transactionData.value?.description ?? '',
  amount: transactionData.value?.amount ?? 0.01,

  categories: transactionData.value?.categories.map((c) => ({
    categoryId: c.categoryId,
    name: c.name,
  })) ?? []
}) as Schema


let synced = false;

watch(transactionData, (data) => {
  if (!data || synced) return;
  synced = true;

  state.name = data.name ?? '';
  state.description = data.description ?? '';
  state.amount = data.amount ?? 0.01;
  state.categories = data.categories.map((c) => ({
    categoryId: c.categoryId,
    name: c.name,
  })) ?? [];
}, { immediate: true });

const computeNetProduct = computed(() => {
  const val = transactionData.value?.lineItemsInformation.reduce((x, item) => x + item.amount, 0);

  return val ?? 0;
});

const computeAdditionalInfo = computed(() => {
  const val = transactionData.value?.additionalInfo.reduce((x, item) => x + item.amount, 0);

  return val ?? 0;
});

const copiedInfo = ref(false);
let timerInfo: ReturnType<typeof setTimeout> | undefined;

const copyInfo = async () => {
  try {
    await navigator.clipboard.writeText(String(computeAdditionalInfo.value));
    copiedInfo.value = true;
    clearTimeout(timerInfo);
    timerInfo = setTimeout(() => (copiedInfo.value = false), 1200);
  } catch (e) {
    console.error('Copy failed', e);
  }
};

onBeforeUnmount(() => clearTimeout(timerInfo));

const copiedProduct = ref(false);
let timerProduct: ReturnType<typeof setTimeout> | undefined;

const copyProduct = async () => {
  try {
    await navigator.clipboard.writeText(String(computeNetProduct.value));
    copiedProduct.value = true;
    clearTimeout(timerProduct);
    timerProduct = setTimeout(() => (copiedProduct.value = false), 1200);
  } catch (e) {
    console.error('Copy failed', e);
  }
};

onBeforeUnmount(() => clearTimeout(timerProduct));

const checkboxValue = ref(false);
const checkboxValueRecurring = ref(false);

const createTransactionMutation = transactionApi.createTransaction()
const loadingBut = ref(false)
const createTransactionErr = ref('')
const queryCLient = useQueryClient()
const showNativeAmount = computed(() => transactionData.value?.conversionFactor !== 1);
const signedAdjustment = (item: { kind: string; amount: number }) =>
  item.kind === 'DEDUCTION' ? -item.amount : item.amount;


const updateTransaction = transactionApi.updateTransaction()
async function onSubmit(event: FormSubmitEvent<Schema>) {
  createTransactionErr.value = ''
  loadingBut.value = true



  let transactionCreate: TransactionUpdate = {
    name: event.data.name !== transactionData.value?.name
      ? event.data.name : undefined,

    description: event.data.description !== transactionData.value?.description
      ? event.data.description : undefined,

    amount: event.data.amount !== transactionData.value?.amount
      ? event.data.amount : undefined,

    categories: JSON.stringify(event.data.categories) !== JSON.stringify(transactionData.value?.categories)
      ? event.data.categories : undefined
  };

  const isEmpty = Object.values(transactionCreate).every(
    value => value === undefined
  );


  if (isEmpty) {
    loadingBut.value = false;
    alert("No changes detected.");
    return;
  }


  try {
    await updateTransaction.mutateAsync({
      req: transactionCreate,
      transactionId: route.params.transactionId as string
    })

    await queryCLient.invalidateQueries({
      queryKey: ['account'],
    })
    await queryCLient.invalidateQueries({
      queryKey: ['transactions', 'page'],
    })

    await queryCLient.invalidateQueries({
      queryKey: ['dashboard', 'analytics'],
    })

    await queryCLient.invalidateQueries({
      queryKey: ['transactions'],
    })




  } catch (e) {
    createTransactionErr.value = getErrorMessage(e)
  }
  finally {
    loadingBut.value = false
  }


}
const router = useRouter()
const deleteTransactionMutation = transactionApi.deleteTransaction()

const errorLoad = ref(false)
async function confirmDelete() {
errorLoad.value=true;
  try {
    await deleteTransactionMutation.mutateAsync({ transactionId: route.params.transactionId as string })


    await queryCLient.invalidateQueries({
      queryKey: ['account'],
    })
    await queryCLient.invalidateQueries({
      queryKey: ['transactions', 'page'],
    })

    await queryCLient.invalidateQueries({
      queryKey: ['dashboard', 'analytics'],
    })

    router.push("/transactions")


  }
  catch (e) {
    console.log(e as string)
  }
  finally{
    errorLoad.value=false
  }

}

const categoryStyle = (name: string) => {
  const { light, dark } = stringToColors(name);
  return {
    '--category-light': light,
    '--category-dark': dark,
  };
};
definePageMeta({
  middleware: ['require-user-info'],
  layout: 'dashboardlayout'
})
</script>

<template>
  <AppLoading v-if="isLoading" />

  <div v-else-if="errorMessage" class="dashboard-error">
    <p class="dashboard-error-title">Couldn't load transaction</p>
    <p class="dashboard-error-message">{{ errorMessage }}</p>
    <UButton @click="refetch()">Retry</UButton>
  </div>
  <div v-else-if="transactionData" class="transaction-page">
    <header class="tx-header">
      <div class="tx-header-main">
        <h1 class="tx-title">{{ transactionData?.name ?? 'Unkown' }}</h1>
        <p class="tx-description">{{ transactionData?.description ?? '' }}</p>

        <div class="tx-meta">
          <UBadge :color="transactionData?.categoryType === 'EXPENSE' ? 'error' : 'success'" variant="subtle">
            {{ transactionData?.categoryType === 'EXPENSE' ? 'Expense' : 'Income' }}
          </UBadge>

          <span class="tx-date">
            <UIcon name="i-lucide-calendar" class="tx-date-icon" />
            {{ formatDateTime(utcToZoned(transactionData?.createdAt ?? '', selectedTimezone)) }}
          </span>
        </div>

        <div class="tx-categories">
          <span v-for="category in transactionData?.categories" :key="category.categoryId" class="global-category"
            :style="categoryStyle(category.name)">
            <UIcon v-if="category.defaultCategory" name="i-lucide-star" class="tx-category-star" />
            {{ category.name }}
          </span>
        </div>
      </div>

      <div class="tx-header-actions">
        <div class="tx-amount">
          <span class="tx-amount-value">{{ formatCurrency(transactionData?.amount ?? 0, transactionData?.accCurrency ??
            'EUR')
            }}</span>
          <span v-if="showNativeAmount" class="tx-amount-native">
            Native amount {{ formatCurrency(transactionData?.nativeAmount ?? 0, transactionData?.currency ?? 'EUR') }}
            (rate {{ transactionData?.conversionFactor ?? 1 }})
          </span>
        </div>

        <UButton :loading="errorLoad" color="error" variant="ghost" icon="i-lucide-trash-2" @click="confirmDelete" />
      </div>
    </header>

    <div class="tx-layout">
      <div class="tx-details">
        <section class="tx-section">
          <div class="tx-section-head">
            <h2 class="tx-section-title">Bought products</h2>
          </div>

          <ul v-if="(transactionData?.lineItemsInformation ?? []).length > 0" class="tx-list">
            <li v-for="item in transactionData?.lineItemsInformation" :key="item.lineItemId" class="tx-row">
              <span class="tx-row-label">{{ item.productName }}</span>
              <span class="tx-row-amount">{{ formatCurrency(item.amount, transactionData?.currency ?? 'EUR') }}</span>
            </li>
          </ul>

          <div v-else class="no-data">
            No products were recorded for this transaction.
          </div>

          <div class="tx-foot">
            <span class="tx-foot-label">Products total</span>

            <UTooltip :open="copiedProduct" text="Copied!">
              <button type="button" class="net-adj-copy" aria-label="Copy products total" @click="copyProduct()">
                {{ formatCurrency(computeNetProduct, transactionData?.currency ?? 'EUR') }}
              </button>
            </UTooltip>
          </div>
        </section>

        <section class="tx-section">
          <div class="tx-section-head">
            <h2 class="tx-section-title">Additions and deductions</h2>
          </div>

          <ul v-if="(transactionData?.additionalInfo ?? []).length > 0" class="tx-list">
            <li v-for="item in transactionData?.additionalInfo" :key="item.transactionInfoId" class="tx-row">
              <span class="tx-row-label">
                {{ item.label }}
                <UBadge :color="item.kind === 'DEDUCTION' ? 'error' : 'success'" variant="subtle" size="sm">
                  {{ item.kind === 'DEDUCTION' ? 'Deduction' : 'Addition' }}
                </UBadge>
              </span>
              <span class="tx-row-amount" :class="item.kind === 'DEDUCTION' ? 'is-deduction' : 'is-addition'">
                {{ formatCurrency(signedAdjustment(item), transactionData?.currency ?? 'EUR') }}
              </span>
            </li>
          </ul>

          <div v-else class="no-data">
            No adjustments. Tips, discounts, fees and taxes show up here.
          </div>

          <div class="tx-foot">
            <span class="tx-foot-label">Net adjustment</span>

            <UTooltip :open="copiedInfo" text="Copied!">
              <button type="button" class="net-adj-copy" aria-label="Copy net adjustment" @click="copyInfo()">
                {{ formatCurrency(computeAdditionalInfo, transactionData?.currency ?? 'EUR') }}
              </button>
            </UTooltip>
          </div>
        </section>
      </div>

      <aside class="form-wrapper">
        <div v-if="createTransactionErr" class="form-error" role="alert">
          <UIcon name="i-lucide-circle-alert" class="form-error-icon" />
          <span class="form-error-text">{{ createTransactionErr }}</span>
        </div>

        <h2 class="form-title">Edit transaction</h2>

        <UForm :schema="schema" :state="state" class="form-body" @submit="onSubmit">
          <UFormField label="Transaction name" name="name">
            <UInput v-model="state.name" class="w-full" placeholder="Weekly groceries" />
          </UFormField>

          <UFormField label="Description" name="description">
            <UTextarea v-model="state.description" class="w-full" :rows="3"
              placeholder="What is this transaction used for?" />
          </UFormField>

          <UFormField :label="`Amount (${transactionData?.currency})`" name="amount">
            <UInput v-model.number="state.amount" type="number" step="0.01" class="w-full" />
          </UFormField>

          <UFormField label="Categories" name="categories">
            <USelectMenu v-model="state.categories" :items="transactionData?.categoryInformationList.map((c) => ({
              categoryId: c.categoryId,
              name: c.name,
            }))" by="categoryId" label-key="name" multiple class="w-full" placeholder="Select categories" />
          </UFormField>

          <UButton type="submit" :loading="loadingBut" :disabled="loadingBut" block>
            Save changes
          </UButton>
        </UForm>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.transaction-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* ---------- header ---------- */

.tx-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--ui-border);
}

.tx-header-main {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}

.tx-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--ui-text-highlighted);
}

.tx-description {
  margin: 0;
  max-width: 60ch;
  color: var(--ui-text-muted);
}

.tx-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.tx-date {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

.tx-date-icon {
  width: 1rem;
  height: 1rem;
}

.tx-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tx-category-star {
  width: 0.75rem;
  height: 0.75rem;
  margin-right: 0.25rem;
  vertical-align: -0.1em;
}

.tx-amount {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  text-align: right;
  flex-shrink: 0;
}

.tx-amount-value {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-highlighted);
}

.tx-amount-native {
  font-size: 0.8125rem;
  color: var(--ui-text-muted);
}


.tx-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 2rem;
  align-items: start;
}

.tx-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.tx-section {
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius);
  background: var(--ui-bg);
  overflow: hidden;
}

.tx-section-head {
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
}

.tx-section-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.tx-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.tx-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
}

.tx-row+.tx-row {
  border-top: 1px solid var(--ui-border);
}

.tx-row-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: var(--ui-text);
}

.tx-row-amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--ui-text-highlighted);
}

.tx-row-amount.is-deduction {
  color: var(--ui-color-error-500);
}

.tx-row-amount.is-addition {
  color: var(--ui-color-success-600);
}

.tx-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
}

.tx-foot-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-muted);
}

.tx-header-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.75rem;
  flex-shrink: 0;
}

.net-adj-copy {
  padding: 0.25rem 0.5rem;
  border: 0;
  border-radius: calc(var(--ui-radius) * 0.75);
  background: transparent;
  font: inherit;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-highlighted);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.net-adj-copy:hover {
  background: var(--ui-bg-elevated);
}

.net-adj-copy:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}

.no-data {
  padding: 1.25rem 1rem;
  font-size: 0.875rem;
  color: var(--ui-text-muted);
}

.form-wrapper {
  position: sticky;
  top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius);
  background: var(--ui-bg-elevated);
}

.form-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.form-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-error {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--ui-color-error-300);
  border-radius: calc(var(--ui-radius) * 0.75);
  background: color-mix(in srgb, var(--ui-color-error-500) 10%, transparent);
  color: var(--ui-color-error-600);
  font-size: 0.875rem;
}

.form-error-icon {
  width: 1rem;
  height: 1rem;
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.form-error-text {
  min-width: 0;
}


@media (max-width: 860px) {
  .tx-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .form-wrapper {
    position: static;
  }
}

@media (max-width: 560px) {
  .tx-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .tx-amount {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
