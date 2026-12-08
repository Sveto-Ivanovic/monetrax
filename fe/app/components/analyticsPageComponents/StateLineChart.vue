<template>
    <div class="state-linechart-wrapper">
        <div class="line-chart-header">
            <span> Inflow/Outflow State </span>

            <div class="select-state-group-by">
                <UFormField label="Group By">
                    <USelect v-model="value" :items="items" />
                </UFormField>
            </div>
        </div>

        <div class="line-chart">
            <ClientOnly>
                <VChart :option="lineChartOptions" autoresize style="height: 350px; width: 100%" />
            </ClientOnly>
        </div>
    </div>
</template>

<script setup lang="ts">
import { formatCurrency } from '~/utilis/formaters/balanceFormater';

const props = defineProps<{
    income: { categoryKind: string; amount: number; xAxisData: string }[];
    expense: { categoryKind: string; amount: number; xAxisData: string }[];
    currency: string;
}>();

const items = ref(['Day', 'Month', 'Year']);
const value = ref('Day');

const lineChartOptions = computed(() => {
    let xAxis;
    let incomeData;
    let expenseData;
    if (value.value == 'Day') {
        const set = new Set<string>();
        props.income.forEach((x) => {
            set.add(x.xAxisData.slice(0, 10));
        });
        xAxis = [...set];

        const recordIncome = Object.fromEntries(xAxis.map((month) => [month, 0]));
        const recordExpense = Object.fromEntries(xAxis.map((month) => [month, 0]));

        props.income.forEach((x) => {
            const month = x.xAxisData.slice(0, 10);
            if (recordIncome[month] || recordIncome[month] === 0)
                recordIncome[month] += x.amount;
        });

        props.expense.forEach((x) => {
            const month = x.xAxisData.slice(0, 10);
            if (recordExpense[month] || recordExpense[month] === 0)
                recordExpense[month] += x.amount;
        });

        incomeData = xAxis.map((month) => recordIncome[month]);
        expenseData = xAxis.map((month) => recordExpense[month]);
    } else if (value.value == 'Month') {
        const set = new Set<string>();
        props.income.forEach((x) => {
            set.add(x.xAxisData.slice(0, 7));
        });
        xAxis = [...set];

        const recordIncome = Object.fromEntries(xAxis.map((month) => [month, 0]));
        const recordExpense = Object.fromEntries(xAxis.map((month) => [month, 0]));

        props.income.forEach((x) => {
            const month = x.xAxisData.slice(0, 7);
            if (recordIncome[month] || recordIncome[month] === 0)
                recordIncome[month] += x.amount;
        });

        props.expense.forEach((x) => {
            const month = x.xAxisData.slice(0, 7);
            if (recordExpense[month] || recordExpense[month] === 0)
                recordExpense[month] += x.amount;
        });

        incomeData = xAxis.map((month) => recordIncome[month]);
        expenseData = xAxis.map((month) => recordExpense[month]);
    } else {
        const set = new Set<string>();
        props.income.forEach((x) => {
            set.add(x.xAxisData.slice(0, 4));
        });
        xAxis = [...set];

        const recordIncome = Object.fromEntries(xAxis.map((month) => [month, 0]));
        const recordExpense = Object.fromEntries(xAxis.map((month) => [month, 0]));

        props.income.forEach((x) => {
            const month = x.xAxisData.slice(0, 4);
            if (recordIncome[month] || recordIncome[month] === 0)
                recordIncome[month] += x.amount;
        });

        props.expense.forEach((x) => {
            const month = x.xAxisData.slice(0, 4);
            if (recordExpense[month] || recordExpense[month] === 0)
                recordExpense[month] += x.amount;
        });

        incomeData = xAxis.map((month) => recordIncome[month]);
        expenseData = xAxis.map((month) => recordExpense[month]);
    }

    return {
        title: {
            text: '',
        },
        toolbox: {
            right: 10,
            top: 0,
            feature: {
                saveAsImage: {
                    title: 'Download',
                    name: 'inflow-outflow',
                    pixelRatio: 2,
                    backgroundColor: '#fff',
                },
            },
        },
        legend: {
            top: 0,
            left: 'center',
            orient: 'horizontal',
            itemGap: 20,
        },
        grid: {
            top: 50,
            left: 16,
            right: 24,
            bottom: 50,
            containLabel: true,
        },
  
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: xAxis,
            axisLabel: {
                hideOverlap: true,
                margin: 12,
            },
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                margin: 12,
            },
        },
        dataZoom: [
            { type: 'inside', start: 0, end: 100 },
            { type: 'slider', start: 0, end: 100, height: 20, bottom: 10 },
        ],
        series: [
            {
                name: 'Income',
                type: 'line',

                color: 'green',
                data: incomeData,
            },
            {
                name: 'Expense',
                type: 'line',
                color: 'red',
                data: expenseData,
            },
        ],
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgb(222, 240, 245)',
            borderWidth: 0,

            valueFormatter: (value: any) => {
                return typeof value === 'number' ? formatCurrency(value, props.currency) : value;
            },
        },
    };
});
</script>

<style scoped>
.state-linechart-wrapper {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 0.875rem;
    background: #fff;
    border: 1px solid #e5e7eb;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.line-chart-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
    font-size: 1.05rem;
    font-weight: 600;
    color: #111827;
}

.select-state-group-by {
    min-width: 140px;
}

.line-chart {
    width: 100%;
    min-height: 350px;
}

@media (max-width: 640px) {
    .state-linechart-wrapper {
        padding: 1rem;
    }

    .line-chart-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .select-state-group-by {
        width: 100%;
    }
}
</style>
