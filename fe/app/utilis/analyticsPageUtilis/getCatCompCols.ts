import { h } from 'vue';
import {
  UBadge,
  UButton,
  UDropdownMenu,
  UIcon,
  UInput,
  UInputDate,
  UPopover,
  USelectMenu,
} from '#components';
import type { DropdownMenuItem, TableColumn, TableRow } from '@nuxt/ui';
import type { Column } from '@tanstack/vue-table';
import {
  today,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  type CalendarDate,
} from '@internationalized/date';
import { categoryTypeStyle } from '../formaters/colorGetter';
import { formatCurrency } from '../formaters/balanceFormater';

function sortButton(column: Column<CategoryTable>, label: string) {
  const s = column.getIsSorted();
  return h(UButton, {
    color: 'neutral',
    variant: 'ghost',
    label,
    icon: s
      ? s === 'asc'
        ? 'i-lucide-arrow-up-narrow-wide'
        : 'i-lucide-arrow-down-wide-narrow'
      : 'i-lucide-arrow-up-down',
    class: '-mx-2.5',
    onClick: () => column.toggleSorting(s === 'asc'),
  });
}

function filterSearchNameDesc(column: Column<CategoryTable>) {
  const active = !!column.getFilterValue();

  return h(UPopover, null, {
    default: () =>
      h(UButton, {
        icon: 'i-lucide-ellipsis-vertical',
        size: 'xs',
        color: active ? 'primary' : 'neutral',
        variant: active ? 'soft' : 'ghost',
        'aria-label': 'Column filter',
      }),

    content: () =>
      h('div', { class: 'p-2 w-56 flex flex-col gap-2' }, [
        h(UInput as Component, {
          modelValue: (column.getFilterValue() as string) ?? '',
          'onUpdate:modelValue': (v: string) =>
            column.setFilterValue(v || undefined),
          placeholder: 'Filter...',
        }),
        h(UButton, {
          size: 'xs',
          color: 'neutral',
          variant: 'outline',
          label: 'Clear',
          class: 'self-end',
          onClick: () => column.setFilterValue(undefined),
        }),
      ]),
  });
}

type AmountFilter = { min?: number; max?: number };

function filterSearchAmount(column: Column<CategoryTable>) {
  const current = () =>
    (column.getFilterValue() as AmountFilter | undefined) ?? {};
  const active = current().min != null || current().max != null;

  const update = (key: 'min' | 'max', raw: string | number | null) => {
    const num = raw === '' || raw == null ? undefined : Number(raw);
    const next: AmountFilter = {
      ...current(),
      [key]: Number.isNaN(num) ? undefined : num,
    };

    column.setFilterValue(
      next.min == null && next.max == null ? undefined : next
    );
  };
  return h(UPopover, null, {
    default: () =>
      h(UButton, {
        icon: 'i-lucide-ellipsis-vertical',
        size: 'xs',
        color: active ? 'primary' : 'neutral',
        variant: active ? 'soft' : 'ghost',
        'aria-label': 'Amount filter',
      }),

    content: () =>
      h('div', { class: 'p-2 w-56 flex flex-col gap-2' }, [
        h(UInput as Component, {
          modelValue: current().min ?? '',
          'onUpdate:modelValue': (v: string | number) => update('min', v),
          placeholder: 'Min amount...',
          type: 'number',
        }),
        h(UInput as Component, {
          modelValue: current().max ?? '',
          'onUpdate:modelValue': (v: string | number) => update('max', v),
          placeholder: 'Max amount...',
          type: 'number',
        }),
        h(UButton, {
          size: 'xs',
          color: 'neutral',
          variant: 'outline',
          label: 'Clear',
          class: 'self-end',
          onClick: () => column.setFilterValue(undefined),
        }),
      ]),
  });
}

function filterCategories(column: Column<CategoryTable>, options: string[]) {
  const current = () => (column.getFilterValue() as string[] | undefined) ?? [];
  const active = current().length > 0;

  return h(UPopover, null, {
    default: () =>
      h(UButton, {
        icon: 'i-lucide-ellipsis-vertical',
        size: 'xs',
        color: active ? 'primary' : 'neutral',
        variant: active ? 'soft' : 'ghost',
        'aria-label': 'Categories filter',
      }),

    content: () =>
      h('div', { class: 'p-2 w-64 flex flex-col gap-2' }, [
        h(USelectMenu as Component, {
          modelValue: current(),
          multiple: true,
          items: options,
          placeholder: 'Pick categories...',
          class: 'w-full',
          'onUpdate:modelValue': (v: string[]) =>
            column.setFilterValue(v.length ? v : undefined),
        }),
        h(UButton, {
          size: 'xs',
          color: 'neutral',
          variant: 'outline',
          label: 'Clear',
          class: 'self-end',
          onClick: () => column.setFilterValue(undefined),
        }),
      ]),
  });
}

const pctChange = (r: CategoryTable): number | null =>
  r.rawAmount1 === 0
    ? null
    : ((r.rawAmount2 - r.rawAmount1) / Math.abs(r.rawAmount1)) * 100;

export type CategoryTable = {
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
};

export function getCatCompColumns(
  accountCurrency: string
): TableColumn<CategoryTable>[] {
  return [
    {
      accessorKey: 'categoryName',
      enableSorting: true,
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Name'),
          filterSearchNameDesc(column),
        ]),
    },
    {
      accessorKey: 'categoryType',
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Category Type'),
          filterCategories(column, [
            'INCOME',
            'EXPENSE',
            'TRANSFER_FROM',
            'TRANSFER_TO',
            'ADJUSTMENT_PLUS',
            'ADJUSTMENT_MINUS',
          ]),
        ]),
      enableSorting: true,
      cell: ({ row }) => {
        const type = row.getValue<string>('categoryType');
        const entry = categoryTypeStyle[type];

        return h(
          'span',
          {
            class: 'font-semibold whitespace-nowrap',
            style: { color: entry?.color ?? 'inherit' },
          },
          entry?.label ?? type
        );
      },
    },
    {
      accessorKey: 'baseAmount',
      enableSorting: true,
      sortingFn: (a, b) => a.original.rawAmount1 - b.original.rawAmount1,
      filterFn: (row, _columnId, value: { min?: number; max?: number }) => {
        const val = row.original.rawAmount1;
        if (value.min == null && value.max == null) return true;
        else if (value.min != null && value.max != null)
          return val <= value.max && val >= value.min;
        else if (value.min != null) return val >= value.min;
        else if (value.max != null) return val <= value.max;
        else return true;
      },
        cell: ({ row }) => formatCurrency(row.original.rawAmount1, accountCurrency),
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      footer: ({ table }) => {
        const INCOME_TYPES = new Set([
          'INCOME',
          'TRANSFER_FROM',
          'ADJUSTMENT_PLUS',
        ]);

        let income = 0;
        let expense = 0;

        for (const row of table.getFilteredRowModel().rows) {
          const { rawAmount1, categoryType } = row.original;
          if (INCOME_TYPES.has(categoryType)) income += rawAmount1;
          else expense += rawAmount1;
        }

        const net = income - expense;

        const parts = [
          { label: 'Net', value: net, color: '#00347e' },
          { label: 'Income', value: income, color: '#227003' },
          { label: 'Expense', value: expense, color: '#8a1c14' },
        ].filter((p) => p.value !== 0);

        return h(
          'div',
          { class: 'flex flex-col items-end gap-0.5 font-semibold' },
          parts.map((p) =>
            h(
              'span',
              { key: p.label, style: { color: p.color } },
              `${p.label}: ${formatCurrency(p.value, accountCurrency)}`
            )
          )
        );
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Range1 Amount'),
          filterSearchAmount(column),
        ]),
    },
    {
      accessorKey: 'compareAmount',
      enableSorting: true,
      cell: ({ row }) => formatCurrency(row.original.rawAmount2, accountCurrency),

      sortingFn: (a, b) => a.original.rawAmount2 - b.original.rawAmount2,
      filterFn: (row, _columnId, value: { min?: number; max?: number }) => {
        const val = row.original.rawAmount2;
        if (value.min == null && value.max == null) return true;
        else if (value.min != null && value.max != null)
          return val <= value.max && val >= value.min;
        else if (value.min != null) return val >= value.min;
        else if (value.max != null) return val <= value.max;
        else return true;
      },
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      footer: ({ table }) => {
        const INCOME_TYPES = new Set([
          'INCOME',
          'TRANSFER_FROM',
          'ADJUSTMENT_PLUS',
        ]);

        let income = 0;
        let expense = 0;

        for (const row of table.getFilteredRowModel().rows) {
          const { rawAmount2, categoryType } = row.original;
          if (INCOME_TYPES.has(categoryType)) income += rawAmount2;
          else expense += rawAmount2;
        }

        const net = income - expense;

        const parts = [
          { label: 'Net', value: net, color: '#00347e' },
          { label: 'Income', value: income, color: '#227003' },
          { label: 'Expense', value: expense, color: '#8a1c14' },
        ].filter((p) => p.value !== 0);

        return h(
          'div',
          { class: 'flex flex-col items-end gap-0.5 font-semibold' },
          parts.map((p) =>
            h(
              'span',
              { key: p.label, style: { color: p.color } },
              `${p.label}: ${formatCurrency(p.value, accountCurrency)}`
            )
          )
        );
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Range2 Amount'),
          filterSearchAmount(column),
        ]),
    },

    {
      accessorKey: 'totalAmount',
      cell: ({ row }) => formatCurrency(row.original.totalAmount, accountCurrency),

      enableSorting: true,
      sortingFn: (a, b) =>
        a.original.rawAmount2 +
        a.original.rawAmount1 -
        (b.original.rawAmount2 + b.original.rawAmount1),
      filterFn: (row, _columnId, value: { min?: number; max?: number }) => {
        const val = row.original.rawAmount2 + row.original.rawAmount1;
        if (value.min == null && value.max == null) return true;
        else if (value.min != null && value.max != null)
          return val <= value.max && val >= value.min;
        else if (value.min != null) return val >= value.min;
        else if (value.max != null) return val <= value.max;
        else return true;
      },
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Amount'),
          filterSearchAmount(column),
        ]),
    },

    {
      id: 'percentageChange',
      accessorFn: (row) => pctChange(row) ?? undefined,
      
      enableSorting: true,
      sortUndefined: 'last',
      filterFn: (row, _columnId, value: AmountFilter) => {
        const v = pctChange(row.original);
        if (v === null) return false;
        return (
          (value.min == null || v >= value.min) &&
          (value.max == null || v <= value.max)
        );
      },
      cell: ({ row }) => {
        const v = pctChange(row.original);
        if (v === null) return h('span', { class: 'text-muted' }, 'n/a');

        const { changeType } = row.original;

        const classSelect =
          changeType === 'positive'
            ? 'text-green-600'
            : changeType === 'negative'
            ? 'text-red-600'
            : '';

        return h(
          'span',
          { class: classSelect },
          `${v > 0 ? '+' : ''}${v.toFixed(1)}%`
        );
      },
      meta: { class: { th: 'text-right', td: 'text-right font-medium' } },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Percentage Change'),
          filterSearchAmount(column),
        ]),
    },

    {
      accessorKey: 'difference',
      enableSorting: true,
              cell: ({ row }) => formatCurrency(row.original.difference, accountCurrency),

      sortingFn: (a, b) =>
        Math.abs(a.original.rawAmount1 - a.original.rawAmount2) -
        Math.abs(b.original.rawAmount1 - b.original.rawAmount2),
      filterFn: (row, _columnId, value: { min?: number; max?: number }) => {
        const val = Math.abs(row.original.rawAmount1 - row.original.rawAmount2);
        if (value.min == null && value.max == null) return true;
        else if (value.min != null && value.max != null)
          return val <= value.max && val >= value.min;
        else if (value.min != null) return val >= value.min;
        else if (value.max != null) return val <= value.max;
        else return true;
      },
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Difference'),
          filterSearchAmount(column),
        ]),
    },

    {
      accessorKey: 'trend',
      
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      filterFn: (row, columnId, value: string[]) =>
        !value?.length || value.includes(row.getValue(columnId)),
      cell: ({ row }) => {
        const trend = row.getValue<string>('trend');
        const changeType = row.original.changeType;

        const icon =
          trend === 'up'
            ? 'i-lucide-arrow-up'
            : trend === 'down'
            ? 'i-lucide-arrow-down'
            : 'i-lucide-minus';

        const color =
          trend === 'stable'
            ? 'text-neutral-500'
            : changeType === 'positive'
            ? 'text-green-600'
            : changeType === 'negative'
            ? 'text-red-600'
            : 'text-neutral-500';

        return h('div', { class: 'flex justify-end' }, [
          h(UIcon as Component, {
            name: icon,
            class: `size-5 ${color}`,
            'aria-label': trend,
          }),
        ]);
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          h('div', null, 'Trend'),
          filterCategories(column, ['up', 'down', 'stable']),
        ]),
    },
    {
      accessorKey: 'changeType',
      meta: {
        class: {
          th: 'text-right',
          td: 'text-right font-medium',
        },
      },
      filterFn: (row, columnId, value: string[]) =>
        !value?.length || value.includes(row.getValue(columnId)),
      cell: ({ row }) => {
        const type = row.getValue<string>('changeType');

        const color =
          type === 'positive'
            ? 'success'
            : type === 'negative'
            ? 'error'
            : 'neutral';

        const label = type.charAt(0).toUpperCase() + type.slice(1);

        return h('div', { class: 'flex justify-end' }, [
          h(UBadge as Component, {
            color,
            variant: 'subtle',
            label,
          }),
        ]);
      },
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          h('div', null, 'Change Type'),
          filterCategories(column, ['positive', 'negative', 'neutral']),
        ]),
    },
  ];
}
