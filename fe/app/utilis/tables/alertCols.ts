import { h } from 'vue';
import {
    UButton,
    UDropdownMenu,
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
import { UBadge } from '#components';
import { stringToColors } from '../formaters/colorGetter';
import { el } from '@nuxt/ui/runtime/locale/index.js';
import { formatCurrency } from '../formaters/balanceFormater';

const multiSelectFilter = (
    row: TableRow<any>,
    columnId: string,
    selected: string[]
) => !selected?.length || selected.includes(row.getValue<string>(columnId));

const recurrenceUnitStyle: Record<
    string,
    {
        label: string;
        color: 'info' | 'success' | 'warning' | 'secondary';
        icon: string;
    }
> = {
    DAY: { label: 'Daily', color: 'info', icon: 'i-lucide-sun' },
    WEEK: { label: 'Weekly', color: 'success', icon: 'i-lucide-calendar-days' },
    MONTH: { label: 'Monthly', color: 'warning', icon: 'i-lucide-calendar' },
    YEAR: {
        label: 'Yearly',
        color: 'secondary',
        icon: 'i-lucide-calendar-clock',
    },
};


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


export type ColTypes = {
    transactionId: string;
    name: string;
    description: string | null;
    amount: string;
    categories: string[];
    date: string;
    categoryType: string;
    currency: string;
    rawAmount: number;
    rawDate: string;
    accountName: string;
    accountId: string;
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

type AmountFilter = { min?: number; max?: number };

function filterSearcAmount(column: Column<any>) {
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

type DateFilter = {
    start?: CalendarDate;
    end?: CalendarDate;
};

function datePresets(tz: string): { label: string; range: DateFilter }[] {
    const t = today(tz);
    const lastMonth = t.subtract({ months: 1 });
    const lastYear = t.subtract({ years: 1 });

    return [
        { label: 'Today', range: { start: t, end: t } },
        {
            label: 'Yesterday',
            range: { start: t.subtract({ days: 1 }), end: t.subtract({ days: 1 }) },
        },
        { label: 'Last 7 days', range: { start: t.subtract({ days: 6 }), end: t } },
        {
            label: 'Last 30 days',
            range: { start: t.subtract({ days: 29 }), end: t },
        },
        {
            label: 'This week',
            range: { start: startOfWeek(t, 'en-GB'), end: endOfWeek(t, 'en-GB') },
        },
        {
            label: 'This month',
            range: { start: startOfMonth(t), end: endOfMonth(t) },
        },
        {
            label: 'Last month',
            range: { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) },
        },
        {
            label: 'Last 3 months',
            range: { start: t.subtract({ months: 3 }), end: t },
        },
        { label: 'This year', range: { start: startOfYear(t), end: endOfYear(t) } },
        {
            label: 'Last year',
            range: { start: startOfYear(lastYear), end: endOfYear(lastYear) },
        },
    ];
}

function filterSearchDate(column: Column<any>, timeZone: string) {
    const current = () =>
        (column.getFilterValue() as DateFilter | undefined) ?? {};
    const active = current().start != null || current().end != null;

    const update = (v: DateFilter | null | undefined) =>
        column.setFilterValue(v?.start || v?.end ? v : undefined);

    const isSame = (r: DateFilter) =>
        r.start?.toString() === current().start?.toString() &&
        r.end?.toString() === current().end?.toString();

    return h(UPopover, null, {
        default: () =>
            h(UButton, {
                icon: 'i-lucide-ellipsis-vertical',
                size: 'xs',
                color: active ? 'primary' : 'neutral',
                variant: active ? 'soft' : 'ghost',
                'aria-label': 'Date filter',
            }),

        content: () =>
            h('div', { class: 'p-2 w-72 flex flex-col gap-2' }, [
                h(
                    'div',
                    { class: 'grid grid-cols-2 gap-1' },
                    datePresets(timeZone).map((p) =>
                        h(UButton, {
                            key: p.label,
                            size: 'xs',
                            color: isSame(p.range) ? 'primary' : 'neutral',
                            variant: isSame(p.range) ? 'soft' : 'outline',
                            label: p.label,
                            onClick: () => update(p.range),
                        })
                    )
                ),
                h(UInputDate as Component, {
                    range: true,
                    modelValue: current(),
                    'onUpdate:modelValue': (v: DateFilter | null | undefined) =>
                        update(v),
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



interface AlertConditionInformation {
    categoryId: string;
    categoryName: string;
    ruleType: string;
    limitValueLowOrEqual: number | null;
    limitValueHigh: number | null;
    categoryAmount: number;
}

export interface AlertData {
    alertId: string;
    name: string;
    description: string | null;
    dateFrom: string;
    dateTo: string;
    rawDateFrom: string;
    rawDateTo: string;
    filters: AlertConditionInformation[];
    breached: boolean;
    active: boolean;
    accountName: string;
    accountId: string;
    accountCurrency: string;
}

export function getAlertColumns(
    getRowItems: (row: TableRow<AlertData>) => DropdownMenuItem[],
    timezone?: string,
    categories?: string[],
): TableColumn<AlertData>[] {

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
            accessorKey: 'dateFrom',
            sortingFn: (a, b) => a.original.rawDateFrom.localeCompare(b.original.rawDateFrom),
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    sortButton(column, 'From'),
                    filterSearchDate(column, timezone ?? 'UTC'),
                ]),
            enableSorting: true,
            filterFn: (
                row,
                _columnId,
                value: { start?: CalendarDate; end?: CalendarDate }
            ) => {
                const d = row.original.rawDateFrom.slice(0, 10);
                const start = value.start?.toString();
                const end = value.end?.toString();

                if (start == null && end == null) return true;
                else if (start != null && end != null) return d >= start && d <= end;
                else if (start != null) return d >= start;
                else if (end != null) return d <= end;
                else return true;
            },
        },

        {
            accessorKey: 'dateTo',
            sortingFn: (a, b) => a.original.rawDateTo.localeCompare(b.original.rawDateTo),
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    sortButton(column, 'To'),
                    filterSearchDate(column, timezone ?? 'UTC'),
                ]),
            enableSorting: true,
            filterFn: (
                row,
                _columnId,
                value: { start?: CalendarDate; end?: CalendarDate }
            ) => {
                const d = row.original.rawDateTo.slice(0, 10);
                const start = value.start?.toString();
                const end = value.end?.toString();

                if (start == null && end == null) return true;
                else if (start != null && end != null) return d >= start && d <= end;
                else if (start != null) return d >= start;
                else if (end != null) return d <= end;
                else return true;
            },
        },

        {


            id: 'filters',
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    h('div', null, 'Filters'),
                    filterCategories(column, categories ?? ['']),
                ]),
            enableSorting: true,
            filterFn: (row, _id, selected: string[]) =>
                !selected?.length ||
                row.original.filters.some((c) => selected.includes(c.categoryName)),

            cell: ({ row }) => {
                const filtersEnriched = row.original.filters.map((f) => {

                    let isBreached = true;

                    if (f.ruleType === 'LESS_OR_EQUAL' && f.categoryAmount <= (f.limitValueHigh ?? 0)) {
                        isBreached = false;
                    } else if (f.ruleType === 'LESS' && f.categoryAmount < (f.limitValueHigh ?? 0)) {
                        isBreached = false;
                    } else if (f.ruleType === 'BETWEEN' && f.limitValueLowOrEqual != null && f.limitValueHigh != null) {
                        isBreached = (f.categoryAmount >= f.limitValueLowOrEqual || f.categoryAmount <= f.limitValueHigh);
                    } else if (f.ruleType === 'EQUAL' && f.limitValueLowOrEqual != null) {
                        isBreached = f.categoryAmount !== f.limitValueLowOrEqual;
                    } else if (f.ruleType === 'GREATER' && f.categoryAmount > (f.limitValueLowOrEqual ?? 0)) {
                        isBreached = false;
                    } else if (f.ruleType === 'GREATER_OR_EQUAL' && f.categoryAmount >= (f.limitValueLowOrEqual ?? 0)) {
                        isBreached = false;
                    }

                    return { ...f, isBreached, };

                })

                const mapRuleTypeToSymbol: Record<string, string> = {
                    'LESS_OR_EQUAL': '<=',
                    'LESS': '<',
                    'EQUAL': '=',
                    'GREATER': '>',
                    'GREATER_OR_EQUAL': '>=',
                    'BETWEEN': '-'
                };

                function isHighLimit(ruleType: string): boolean {
                    return ruleType === 'LESS_OR_EQUAL' || ruleType === 'LESS' || ruleType === 'BETWEEN';
                }


                const currency = row.original.accountCurrency ?? 'EUR'
                const fmt = (v?: number | null) => formatCurrency(v ?? 0, currency) ?? ''

                const limitText = (f: (typeof filtersEnriched)[number]) =>
                    f.ruleType === 'BETWEEN'
                        ? `${fmt(f.limitValueLowOrEqual)} ${mapRuleTypeToSymbol[f.ruleType]} ${fmt(f.limitValueHigh)}`
                        : `${mapRuleTypeToSymbol[f.ruleType]} ${fmt(isHighLimit(f.ruleType) ? f.limitValueHigh : f.limitValueLowOrEqual)}`

                // Full class strings so Tailwind's scanner picks them up
                const themes = {
                    breached: {
                        card: 'bg-red-50 border-red-200 border-l-red-500',
                        dot: 'bg-red-500',
                        amount: 'text-red-600',
                    },
                    ok: {
                        card: 'bg-green-50 border-green-200 border-l-green-500',
                        dot: 'bg-green-500',
                        amount: 'text-green-600',
                    },
                }

                return h('div', { class: 'flex flex-wrap gap-2' }, filtersEnriched.map((f) => {
                    const t = f.isBreached ? themes.breached : themes.ok

                    return h('div', {
                        class: ['flex flex-col gap-1 w-fit min-w-[140px] max-w-[260px] rounded-lg border border-l-4 px-3 py-1.5 shadow-sm', t.card],
                        title: `${f.categoryName}: ${fmt(f.categoryAmount)} (${limitText(f)})`,
                    }, [
                        // Row 1: status dot + category name (truncates)
                        h('div', { class: 'flex items-center gap-1.5 min-w-0' }, [
                            h('span', { class: ['size-2 shrink-0 rounded-full', t.dot] }),
                            h('span', { class: 'truncate text-sm font-semibold text-gray-900' }, f.categoryName),
                        ]),

                        // Row 2: actual amount vs. limit, separated by a subtle divider
                        h('div', { class: 'flex items-baseline justify-between gap-3 border-t border-black/5 pt-1 text-xs' }, [
                            h('span', { class: ['shrink-0 font-semibold tabular-nums', t.amount] }, fmt(f.categoryAmount)),
                            h('span', { class: 'shrink-0 whitespace-nowrap tabular-nums text-gray-500' }, limitText(f)),
                        ]),
                    ])
                }))
            }
        },

        {
            id: 'breached',
            accessorFn: (row) => row.breached,
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    sortButton(column, 'Breached'),
                ]),
            enableSorting: true,
            cell: ({ row }) => {
                const breached = row.getValue<boolean>('breached');
                return h('span', { class: `font-semibold ${breached ? 'text-red-500' : 'text-green-500'}` }, breached ? 'Yes' : 'No');
            }
        },

        {
            id: 'active',
            accessorFn: (row) => row.active,
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    sortButton(column, 'Active'),
                ]),
            enableSorting: true,
            cell: ({ row }) => {
                const active = row.getValue<boolean>('active');
                return h('span', { class: `font-semibold ${active ? 'text-green-500' : 'text-red-500'}` }, active ? 'Yes' : 'No');
            }
        },
        {
            accessorKey: 'accountName',
            enableSorting: true,
            header: ({ column }) =>
                h('div', { class: 'flex items-center gap-1' }, [
                    sortButton(column, 'Account Name'),
                    filterSearchNameDesc(column),
                ]),
        },
        {
            id: 'actions',
            header: () => h('span', { class: 'sr-only' }, 'Actions'),
            cell: ({ row }) => {
                return h(UDropdownMenu as Component, null, {
                    default: () =>
                        h(UButton, {
                            icon: 'i-lucide-ellipsis-vertical',
                            size: 'xs',
                            color: 'neutral',
                            variant: 'ghost',
                            'aria-label': 'Row actions',
                        }),
                    content: () =>
                        h(
                            'div',
                            { class: 'flex flex-col gap-1 min-w-[150px]' },
                            getRowItems(row).map((item) =>
                                h(
                                    UButton,
                                    {
                                        key: item.label,
                                        label: item.label,
                                        icon: item.icon,
                                        color: item.color ?? 'neutral',
                                        variant: item.variant ?? 'ghost',
                                        onClick: item.onClick,
                                    },
                                    {}
                                )
                            )
                        ),
                });
            }
        },

    ]

}





