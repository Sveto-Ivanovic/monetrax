<template>
  <div class="product-component">
    <div class="product-header">
      <div class="select-range">
        <span> Top Purchases </span>
        <UTabs
          v-model="toggle"
          :items="items"
          :content="false"
          size="xs"
          variant="pill"
        />
      </div>

      <UInput v-model="search" class="max-w-sm" placeholder="Search..." />
    </div>

    <div v-if="products.length == 0" class="no-data">
      No data present for the selected timespan ...
    </div>

    <div v-else class="product-content">
      <div
        class="product-item"
        v-for="item in productsSorted"
        :key="item.productName"
      >
        <div class="item-header">
          <span class="prod-name">
            {{ item.productName + ' x' + item.numberOfPurchases }}
          </span>

          <span>
            {{ formatCurrency( item.amount, props.currency) }}
          </span>
        </div>

        <div class="item-bar-wrapper">
          <UProgress :model-value="item.amount" :max="maxVal || 1" />
        </div>
      </div>
    </div>

    <div class="product-footer">
      <span> Total Cost </span>

      <span> {{ formatCurrency(totVal, props.currency) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui';
import { formatCurrency } from '~/utilis/formaters/balanceFormater';

const items = ref<TabsItem[]>([
  { label: 'R1', value: 'range1' },
  { label: 'R2', value: 'range2' },
]);

const toggle = ref('range1');

const props = defineProps<{
currency: string;
  products1: {
    productName: string;
    amount: number;
    numberOfPurchases: number;
  }[];
  products2: {
    productName: string;
    amount: number;
    numberOfPurchases: number;
  }[];
}>();

const search = ref('');
const products = computed(() => {
  const list = toggle.value === 'range1' ? props.products1 : props.products2;
  return list ?? [];
});

const maxVal = computed(() => {
  return Math.max(0, ...products.value.map((x) => x.amount));
});

const totVal = computed(() => {
     const query = search.value.trim().toLowerCase();
  return products.value .filter((x) => x.productName.toLowerCase().includes(query)).reduce((sum, x) => sum + x.amount, 0);
});

const productsSorted = computed(() => {
  const query = search.value.trim().toLowerCase();

  return [...products.value]
    .filter((x) => x.productName.toLowerCase().includes(query))
    .sort((a, b) => b.amount - a.amount);
});
</script>

<style scoped>
.product-component {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.select-range {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.product-header {
  padding: 14px 20px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.product-footer {
  padding: 14px 20px;
  border-top: 1px solid #e5e7eb;
  font-size: 1rem;
  font-weight: 600;
  color: gray;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.no-data {
  padding: 40px 20px;
  text-align: center;
  font-size: 0.875rem;
  color: #6b7280;
}

.product-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  max-height: 400px;
  overflow-y: auto;
}

.product-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 8px;
  margin: -6px -8px;
  border-radius: 8px;
  transition: background-color 0.15s ease;
}

.product-item:hover {
  background-color: #f9fafb;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.prod-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-header > span:last-child {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #111827;
}

.item-bar-wrapper {
  width: 100%;
}

.item-bar-wrapper :deep([role='progressbar']) {
  height: 8px;
  border-radius: 9999px;
}
</style>
