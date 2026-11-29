<template>
    <div class="pie-charts">
        <div class="charts-header">Categories</div>

        <div class="expense-chart" v-if="categoryStateListExpense.length > 0">
            <ClientOnly>
                <VChart :option="expenseOptions" autoresize style="height: 350px; width: 100%"
                    @legendselectchanged="(e: any) => (selectedExpense = e.selected)" />
            </ClientOnly>
        </div>
        <div v-else class="no-data">No expense related categories found ...</div>

        <div class="income-chart" v-if="categoryStateListIncome.length > 0">
            <ClientOnly>
                <VChart :option="incomeOptions" autoresize style="height: 350px; width: 100%"
                    @legendselectchanged="(e: any) => (selectedIncome = e.selected)" />
            </ClientOnly>
        </div>
        <div v-else class="no-data">No income related categories found ...</div>
    </div>
</template>

<script setup lang="ts">
import { formatCurrency } from '~/utilis/formaters/balanceFormater';

interface Category {
    categoryName: string;
    categoryId: string;
    amount: number;
}

const props = defineProps<{
    categoryStateListExpense: Category[];
    categoryStateListIncome: Category[];
    currency: string;
}>();

const EXPENSE_COLORS = [
    '#991b1b',
    '#b91c1c',
    '#dc2626',
    '#ef4444',
    '#f87171',
    '#fb923c',
    '#fbbf24',
    '#fca5a5',
    '#fecaca',
    '#fed7aa',
];
const INCOME_COLORS = [
    '#065f46',
    '#047857',
    '#059669',
    '#10b981',
    '#34d399',
    '#2dd4bf',
    '#22d3ee',
    '#6ee7b7',
    '#a7f3d0',
    '#99f6e4',
];

const selectedIncome = ref<Record<string, boolean>>({});
const incomeOptions = computed(() => {
    const sorted = [...props.categoryStateListIncome]
        .map((x) => {
            return { amount: x.amount, categoryName: x.categoryName };
        })
        .sort((a, b) => b.amount - a.amount);

    let top10 = sorted.slice(0, 10);
    const rest = sorted.slice(10);

    if (rest.length !== 0) {
        top10 = [
            ...top10,
            {
                categoryName: 'Rest',
                amount: rest.reduce((sum, category) => sum + category.amount, 0),
            },
        ];
    }

    const dataToDisplay = top10.map((x) => {
        return { name: x.categoryName, value: x.amount };
    });

    const total = computed(() =>
        dataToDisplay
            .filter((d) => selectedIncome.value[d.name] !== false)
            .reduce((sum, d) => sum + d.value, 0)
    );

    return {
        color: INCOME_COLORS,
        tooltip: {
            trigger: 'item',
            formatter: (params: any) =>
                `${params.marker} ${params.name}<br/>
     <strong>${formatCurrency(params.value, props.currency)}</strong> (${params.percent}%)`,
        },
        title: {
            text: formatCurrency(total.value, props.currency),
            subtext: 'Total Income',
            left: 'center',
            top: '36%',
            textStyle: { fontSize: 18, fontWeight: 'bold' },
            subtextStyle: { fontSize: 12 },
        },
        legend: {
            type: 'scroll',
            bottom: 0,
            left: 'center',
            orient: 'horizontal',
            selected: selectedIncome.value,
        },
        series: [
            {
                name: 'Access From',
                type: 'pie',
                radius: ['35%', '60%'],
                center: ['50%', '42%'],
                avoidLabelOverlap: false,
                label: { show: false, position: 'center' },
                labelLine: { show: false },
                data: dataToDisplay,
            },
        ],
    };
});

const selectedExpense = ref<Record<string, boolean>>({});
const expenseOptions = computed(() => {
    const sorted = [...props.categoryStateListExpense]
        .map((x) => {
            return { amount: x.amount, categoryName: x.categoryName };
        })
        .sort((a, b) => b.amount - a.amount);

    let top10 = sorted.slice(0, 10);
    const rest = sorted.slice(10);

    if (rest.length !== 0) {
        top10 = [
            ...top10,
            {
                categoryName: 'Rest',
                amount: rest.reduce((sum, category) => sum + category.amount, 0),
            },
        ];
    }

    const dataToDisplay = top10.map((x) => {
        return { name: x.categoryName, value: x.amount };
    });

    const total = computed(() =>
        dataToDisplay
            .filter((d) => selectedExpense.value[d.name] !== false)
            .reduce((sum, d) => sum + d.value, 0)
    );

    return {
        color: EXPENSE_COLORS,
        tooltip: {
            trigger: 'item',
            formatter: (params: any) =>
                `${params.marker} ${params.name}<br/>
     <strong>${formatCurrency(params.value, props.currency)}</strong> (${params.percent}%)`,
        },
        title: {
            text: formatCurrency(total.value, props.currency),
            subtext: 'Total Expense',
            left: 'center',
            top: '36%',
            textStyle: { fontSize: 18, fontWeight: 'bold' },
            subtextStyle: { fontSize: 12 },
        },
        legend: {
            type: 'scroll',
            bottom: 0,
            left: 'center',
            orient: 'horizontal',
            selected: selectedExpense.value,
        },
        series: [
            {
                name: 'Access From',
                type: 'pie',
                radius: ['35%', '60%'],
                center: ['50%', '42%'],
                avoidLabelOverlap: false,
                label: { show: false, position: 'center' },
                labelLine: { show: false },
                data: dataToDisplay,
            },
        ],
    };
});
</script>

<style scoped>
.pie-charts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 0.875rem;
    background: #fff;
    border: 1px solid #e5e7eb;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.charts-header {
    grid-column: 1 / -1;
    font-size: 1.05rem;
    font-weight: 600;
    color: #111827;
}

.expense-chart,
.income-chart {
    min-width: 0;
    width: 100%;
    min-height: 350px;
}

.no-data {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 350px;
    padding: 1rem;
    text-align: center;
    font-size: 0.95rem;
    color: #6b7280;
    border: 1px dashed #e5e7eb;
    border-radius: 0.75rem;
    background: #f9fafb;
}

@media (max-width: 640px) {
    .pie-charts {
        padding: 1rem;
    }
}
</style>
