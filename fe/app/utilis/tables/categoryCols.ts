import { h } from 'vue';
import {
  UButton,
  UDropdownMenu,
  UInput,
  UPopover,
  USelectMenu,
} from '#components';
import type { DropdownMenuItem, TableColumn, TableRow } from '@nuxt/ui';
import type { Column } from '@tanstack/vue-table';

const multiSelectFilter = (
  row: TableRow<any>,
  columnId: string,
  selected: string[]
) => !selected?.length || selected.includes(row.getValue<string>(columnId));


export const categoryTypeStyle: Record<
  string,
  { label: string; color: string }
> = {
  INCOME: { label: 'Income', color: '#15803d' }, // dark green
  TRANSFER_FROM: { label: 'Transfer from', color: '#22c55e' }, // medium green
  ADJUSTMENT_PLUS: { label: 'Adjustment plus', color: '#65a30d' }, // lime green
  EXPENSE: { label: 'Expense', color: '#b91c1c' }, // dark red
  TRANSFER_TO: { label: 'Transfer to', color: '#ef4444' }, // bright red
  ADJUSTMENT_MINUS: { label: 'Adjustment minus', color: '#f97316' }, // red-orange
};


function sortButton(column: Column<any>, label: string) {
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

function filterSearchNameDesc(column: Column<any>) {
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

function filterCategories(column: Column<any>, options: string[]) {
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

export type ColTypesCat = {
  name: string;
  description: string;
  categoryId: string;
  categoryType: string;
  defaultCategory: boolean;
};

export function getCategoriesCols(
  getRowItems: (row: TableRow<ColTypesCat>) => DropdownMenuItem[]
): TableColumn<ColTypesCat>[] {
  return [
    {
      accessorKey: 'name',
      enableSorting: true,
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Name'),
          filterSearchNameDesc(column),
        ]),
      cell: ({ row }) => {
        const name = row.getValue<string>('name');
        return h('span', {
          title: name,
          class: 'line-clamp-3 max-w-70 whitespace-normal wrap-break-word'
        }, name);
      },
    },
    {
      accessorKey: 'description',
      enableSorting: true,
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Description'),
          filterSearchNameDesc(column),
        ]),
      cell: ({ row }) => {
        const description = row.getValue<string | null>('description');

        if (!description) {
          return h('span', { class: 'text-muted' }, '—');
        }

        return h(
          'div',
          {
            title: description,
            class: 'line-clamp-3 max-w-70 whitespace-normal wrap-break-word',
          },
          description
        );
      },
    },

    {
      accessorKey: 'categoryType',
      filterFn: multiSelectFilter,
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
      accessorKey: 'defaultCategory',
      enableSorting: true,
      header: ({ column }) =>
        h('div', { class: 'flex items-center gap-1' }, [
          sortButton(column, 'Is Default'),
        ]),
      cell: ({ row }) => {
        const isDefault = row.getValue<boolean>('defaultCategory');

        return h(
          'span',
          {
            class: isDefault
              ? 'font-semibold whitespace-nowrap text-success'
              : 'whitespace-nowrap text-muted',
          },
          isDefault ? 'Yes' : 'No'
        );
      },
    },
    {
      id: 'actions',
      enableSorting: true,
      meta: {
        class: {
          td: 'text-right'
        }
      },
      cell: ({ row }) => {
        return h(
          UDropdownMenu,
          {
            content: {
              align: 'end'
            },
            items: getRowItems(row),
            'aria-label': 'Actions dropdown'
          },
          () =>
            h(UButton, {
              icon: 'i-lucide-ellipsis-vertical',
              color: 'neutral',
              variant: 'ghost',
              'aria-label': 'Actions dropdown'
            })
        )

      }
    }
  ];
}
