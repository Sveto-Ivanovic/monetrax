<template>
  <div class="date-filter">
    <div class="filter-header">Filter Input Data</div>

    <div class="preselect-filters">
      <div class="preselect-label"></div>

      <div class="select-buttons">
        <UButton
          v-for="item in predefinedFilters"
          :color="
            isSame(
              item.range.dateFrom,
              item.range.timeFrom,
              item.range.dateTo,
              item.range.timeTo
            )
              ? 'primary'
              : 'neutral'
          "
          :variant="
            isSame(
              item.range.dateFrom,
              item.range.timeFrom,
              item.range.dateTo,
              item.range.timeTo
            )
              ? 'soft'
              : 'outline'
          "
          :label="item.label"
          @click="
            changeFilters(
              item.range.dateFrom,
              item.range.timeFrom,
              item.range.dateTo,
              item.range.timeTo
            )
          "
        >
        </UButton>
      </div>
    </div>

    <div class="date-ranges">
      <div class="date-time-wrapper">
        <UFormField label="Date From">
          <UInputDate ref="inputDate" v-model="dateFrom">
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
                  <UCalendar v-model="dateFrom" class="p-2" />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>

        <UFormField label="Time">
          <UInputTime :hour-cycle="24" v-model="timeFrom" />
        </UFormField>
      </div>

      <div class="date-time-wrapper">
        <UFormField label="Date To">
          <UInputDate ref="inputDate1" v-model="dateTo">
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
                  <UCalendar v-model="dateTo" class="p-2" />
                </template>
              </UPopover>
            </template>
          </UInputDate>
        </UFormField>

        <UFormField label="Time">
          <UInputTime :hour-cycle="24" v-model="timeTo" />
        </UFormField>
      </div>
    </div>

    <div class="apply-button">
      <UButton label="Apply" @click="onApply()" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalendarDate, Time } from '@internationalized/date';
import { preDefinedFilters } from '../../utilis/analyticsPageUtilis/predefinedFilters.ts';

const dateFrom = defineModel<CalendarDate>('dateFrom');
const dateTo = defineModel<CalendarDate>('dateTo');
const timeFrom = defineModel<Time>('timeFrom');
const timeTo = defineModel<Time>('timeTo');

const inputDate = useTemplateRef('inputDate');
const inputDate1 = useTemplateRef('inputDate1');

function changeFilters(
  dateFromV: CalendarDate,
  timeFromV: Time,
  dateToV: CalendarDate,
  timeToV: Time
) {
  dateFrom.value = dateFromV;
  dateTo.value = dateToV;
  timeFrom.value = timeFromV;
  timeTo.value = timeToV;
}

function isSame(
  dateFromV: CalendarDate,
  timeFromV: Time,
  dateToV: CalendarDate,
  timeToV: Time
) {
  console.log({
    dateFromV,
    timeFromV,
    dateToV,
    timeToV,
    dateFrom: dateFrom.value,
    dateTo: dateTo.value,
    timeFrom: timeFrom.value,
    timeTo: timeTo.value,
  });
  if (
    dateFrom.value?.toString() === dateFromV.toString() &&
    dateTo.value?.toString() === dateToV.toString() &&
    timeFrom.value?.toString() === timeFromV.toString() &&
    timeTo.value?.toString() === timeToV.toString()
  )
    return true;
  return false;
}
const selectedTimezone = 'UTC';

const predefinedFilters = preDefinedFilters(selectedTimezone);
console.log(predefinedFilters);

const emit = defineEmits<{
  apply: [];
}>();

function onApply() {
  emit('apply');
}
</script>

<style scoped>
.date-filter {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-sizing: border-box;
  width: min(36rem, calc(100vw - 3rem));
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  padding: 1rem 1.25rem;
  border: 1px solid var(--ui-border, #e5e7eb);
  border-radius: 0.75rem;
  background-color: var(--ui-bg, #fff);
}

.filter-header {
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ui-text-highlighted, #111827);
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--ui-border, #e5e7eb);
}

.preselect-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.preselect-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--ui-text-muted, #6b7280);
  white-space: nowrap;
}

.preselect-label:empty {
  display: none;
}

.select-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;
}

.date-ranges {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.date-time-wrapper {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
  flex: 1 1 18rem;
  min-width: 0;
}

.date-time-wrapper > :first-child {
  flex: 1 1 10rem;
  min-width: 0;
}

.date-time-wrapper > :last-child {
  flex: 0 0 auto;
}

.date-time-wrapper :deep(input),
.date-time-wrapper :deep([data-slot='root']) {
  max-width: 100%;
}

.apply-button {
  display: flex;
  justify-content: flex-end;
  padding-top: 0.75rem;
  border-top: 1px solid var(--ui-border, #e5e7eb);
}

@media (max-width: 640px) {
  .date-filter {
    width: calc(100vw - 2.5rem);
    padding: 0.75rem;
    gap: 0.75rem;
  }

  .preselect-filters {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }

  .select-buttons {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .select-buttons :deep(button) {
    width: 100%;
    justify-content: center;
  }

  .date-ranges {
    flex-direction: column;
    gap: 0.75rem;
  }

  .date-time-wrapper {
    flex: 0 0 auto;
    flex-wrap: nowrap;
  }

  .date-time-wrapper > :first-child {
    flex: 1 1 auto;
  }

  .apply-button {
    justify-content: stretch;
  }

  .apply-button :deep(button) {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 380px) {
  .date-time-wrapper {
    flex-wrap: wrap;
  }

  .date-time-wrapper > :last-child {
    flex: 1 1 100%;
  }
}
</style>
