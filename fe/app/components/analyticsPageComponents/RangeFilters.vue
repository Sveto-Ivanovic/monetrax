<template>
  <div class="date-filter">
    <div class="filter-header">Select Date Ranges</div>

    <div class="preselect-label">
      <div class="compare-ranges">
        <div class="compare-header">Compare Ranges</div>

        <div class="range-selects">
          <UFormField label="Range 1">
            <USelectMenu
              v-model="period1"
              :items="items"
              placeholder="Select a range"
              clear
              @update:model-value="onPeriod1Change"
            />
          </UFormField>

          <UFormField label="Range 2">
            <USelectMenu
              v-model="period2"
              :items="items"
              placeholder="Select a range"
              clear
              @update:model-value="onPeriod2Change"
            />
          </UFormField>
        </div>
      </div>
    </div>

    <div class="date-ranges">
      <div class="date-time-wrapper">
        <UFormField label="Date Range 1">
          <UInputDate
            ref="inputDate"
            v-model="dateFrom"
            range
            :min-value="minDate"
            :max-value="maxDate"
            @update:model-value="period1 = undefined"
          >
            <template #trailing>
              <UPopover :reference="inputDate?.inputsRef[3]?.$el">
                <UButton
                  color="neutral"
                  variant="link"
                  size="sm"
                  icon="i-lucide-calendar"
                  aria-label="Select a date"
                  class="px-0"
                />

                <template #content>
                  <UCalendar
                    v-model="dateFrom"
                    class="p-2"
                    range
                    :number-of-months="2"
                    :min-value="minDate"
                    :max-value="maxDate"
                    @update:model-value="period1 = undefined"
                  />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>
      </div>

      <div class="date-time-wrapper">
        <UFormField label="Date Range 2">
          <UInputDate
            ref="inputDate1"
            v-model="dateTo"
            range
            :min-value="minDate"
            :max-value="maxDate"
            @update:model-value="period2 = undefined"
          >
            <template #trailing>
              <UPopover :reference="inputDate1?.inputsRef[3]?.$el">
                <UButton
                  color="neutral"
                  variant="link"
                  size="sm"
                  icon="i-lucide-calendar"
                  aria-label="Select a date"
                  class="px-0"
                />

                <template #content>
                  <UCalendar
                    v-model="dateTo"
                    class="p-2"
                    range
                    :number-of-months="2"
                    :min-value="minDate"
                    :max-value="maxDate"
                    @update:model-value="period2 = undefined"
                  />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>
      </div>
    </div>

    <div class="apply-button">
      <UButton label="Apply" @click="onApply" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { CalendarDate, endOfMonth, parseDate } from '@internationalized/date';

type DateRange = { start: CalendarDate; end: CalendarDate };

const props = defineProps<{
  listOfUniqueDatesWithYMD: string[];
}>();

const emit = defineEmits<{ apply: [] }>();

const dateFrom = defineModel<DateRange>('dateFrom');
const dateTo = defineModel<DateRange>('dateTo');

const period1 = ref<string | undefined>(undefined);
const period2 = ref<string | undefined>(undefined);

const inputDate = useTemplateRef('inputDate');
const inputDate1 = useTemplateRef('inputDate1');

const items = computed(() => {
  const set = new Set<string>();
  props.listOfUniqueDatesWithYMD.forEach((x) => {
    set.add(x.slice(0, 4));
    set.add(x.slice(0, 7));
  });
  return [...set].sort((a, b) => b.localeCompare(a)); // newest first
});

const sortedDates = computed(() => [...props.listOfUniqueDatesWithYMD].sort());

const minDate = computed<CalendarDate | undefined>(() => {
  const first = sortedDates.value[0];
  return first ? parseDate(first.slice(0, 10)) : undefined;
});

const maxDate = computed<CalendarDate | undefined>(() => {
  const last = sortedDates.value.at(-1);
  return last ? parseDate(last.slice(0, 10)) : undefined;
});

function parsePeriod(v: string): DateRange {
  const year = parseInt(v.slice(0, 4));
  let start: CalendarDate;
  let end: CalendarDate;

  if (v.length === 4) {
    start = new CalendarDate(year, 1, 1);
    end = new CalendarDate(year, 12, 31);
  } else {
    start = new CalendarDate(year, parseInt(v.slice(5, 7)), 1);
    end = endOfMonth(start);
  }

  if (minDate.value && start.compare(minDate.value) < 0) start = minDate.value;
  if (maxDate.value && end.compare(maxDate.value) > 0) end = maxDate.value;

  return { start, end };
}

function onPeriod1Change(v: string | null) {
  if (v) dateFrom.value = parsePeriod(v);
}

function onPeriod2Change(v: string | null) {
  if (v) dateTo.value = parsePeriod(v);
}

function onApply() {
  emit('apply');
}
</script>

<style scoped>
.date-filter {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius);
  background: var(--ui-bg);
  max-width: 720px;
  overflow-x: auto;
}

.filter-header {
  font-size: 1rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
}

.preselect-label {
  padding: 0.875rem;
  border-radius: var(--ui-radius);
  background: var(--ui-bg-muted);
}

.compare-ranges {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.compare-header {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ui-text-muted);
}

.range-selects,
.date-ranges {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.date-time-wrapper {
  min-width: 0;
}

.range-selects :deep(button[role='combobox']),
.date-time-wrapper :deep(> div) {
  width: 100%;
}

.apply-button {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.75rem;
  border-top: 1px solid var(--ui-border);
}

@media (max-width: 730px) {
  .range-selects,
  .date-ranges {
    grid-template-columns: 1fr;
  }

  .apply-button :deep(button) {
    width: 100%;
    justify-content: center;
  }
}
</style>
