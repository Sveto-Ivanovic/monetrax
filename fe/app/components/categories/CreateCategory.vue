<script setup lang="ts">
import * as v from 'valibot';
import type { FormSubmitEvent } from '@nuxt/ui';
import { CalendarDate } from '@internationalized/date';
import { apiRouter } from '~/services/serviceWrapper';
import { getErrorMessage } from '~/utilis/getErrormessage';
import { useQueryClient } from '@tanstack/vue-query';

const schema = v.object({
  name: v.pipe(v.string(), v.minLength(4, 'Must be at least 4 characters')),
  description: v.pipe(v.string(), v.minLength(6, 'Must be at least 6 characters')),
  categoryType: v.picklist(
    [
      'INCOME',
      'EXPENSE',
      'TRANSFER_FROM',
      'TRANSFER_TO',
      'ADJUSTMENT_PLUS',
      'ADJUSTMENT_MINUS',
    ],
    'Select a valid category type'
  ),
});

type Schema = v.InferOutput<typeof schema>;

const state = reactive({
  name: '',
  description: '',
  categoryType: 'EXPENSE' as Schema['categoryType']
});

const submitting = ref(false);
const categoriesApi = apiRouter.categoryApi();
const { mutate: createCategory } = categoriesApi.createCategory();

const errorMsg = ref('')
const open = ref(false);
const queryClient = useQueryClient();

async function onSubmit(event: FormSubmitEvent<Schema>) {
  submitting.value = true;
  errorMsg.value = '';
  try {
    console.log(event.data);
    const req = {
      name: event.data.name,
      description: event.data.description,
      categoryType: event.data.categoryType,
    };
    await createCategory({ req });

    await queryClient.invalidateQueries({
      queryKey: ['categories'],
    })
    await queryClient.invalidateQueries({
      queryKey: ['categories', 'all'],
    })
    await queryClient.invalidateQueries({
      queryKey: ['transactions', 'page'],
    })
    await queryClient.invalidateQueries({
      queryKey: ['account', 'get'],
    })

        open.value = false;

  }
  catch (error) {
    errorMsg.value = error ? getErrorMessage(error) : 'An error occurred while creating the category.';
  }
  finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div>
    <UModal v-model:open="open" :ui="{ content: 'sm:max-w-3xl' }">
      <!-- Trigger button -->
      <UButton label="Create Category" icon="i-lucide-plus" color="primary" variant="solid" size="md" />

      <template #content="{ close }">
        <div class="form-wrapper">
          <div class="form-creation-header">
            <h2 class="form-title">Create Category</h2>
            <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="sm" aria-label="Close" @click="close()" />
          </div>

          <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
            <div class="modal-row">
              <UFormField label="Category Name" name="name">
                <UInput v-model="state.name" class="w-full" placeholder="Amazon Purchases" />
              </UFormField>

              <UFormField label="Category Type" name="categoryType">
                <USelect v-model="state.categoryType" :items="[
                  'INCOME',
                  'EXPENSE',
                  'TRANSFER_FROM',
                  'TRANSFER_TO',
                  'ADJUSTMENT_PLUS',
                  'ADJUSTMENT_MINUS',
                ]" class="w-full" />
              </UFormField>
            </div>

            <UFormField label="Description" name="description">
              <UTextarea v-model="state.description" class="w-full" :rows="3"
                placeholder="What is this transaction used for?" />
            </UFormField>

            <!-- Form actions -->
            <div class="form-actions">
              <UButton label="Cancel" color="neutral" variant="outline" @click="close()" />
              <UButton type="submit" label="Create category" icon="i-lucide-check" color="primary" variant="solid"
                :loading="submitting" />
            </div>
          </UForm>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.form-wrapper {
  padding: 16px;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.form-creation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid lightgray;
}

.form-title {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 16px;
  margin-top: 8px;
  border-top: 1px solid lightgray;
}

.additional-info-wrapper {
  border: 1px solid lightgray;
  border-radius: 12px;
  overflow: hidden;
}

.add-inf-header {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
  align-items: center;
  padding: 6px 6px 6px 12px;
  border-bottom: 1px solid lightgray;
  background-color: #efeff5;
}

.add-inf-content {
  display: flex;
  flex-direction: column;
}

.modal-row-5 {
  display: grid;
  grid-template-columns: 1.4fr 1.4fr 1.2fr 1.2fr 32px;
  align-items: start;
  gap: 12px;
  padding: 12px;
}

.modal-row-5:not(:last-child) {
  border-bottom: 1px solid lightgray;
}

.row-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-top: 26px;
  flex-shrink: 0;
}

.check-box-custom-date {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-top: 16px;
  gap: 8px;
}

.check-box-custom-date span {
  margin-top: -2px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.modal-row-h-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  max-height: 0px;
  overflow: hidden;
  gap: 16px;
  transition: max-height 0.5s ease;
}

.modal-row-h-3.mshow {
  max-height: 300px;
}

@media (max-width: 720px) {
  .modal-row-h-3 {
    grid-template-columns: 1fr 1fr;
  }

  .modal-row-5 {
    grid-template-columns: 1fr 1fr;
  }

  .row-actions {
    grid-column: 1 / -1;
    justify-content: flex-end;
    margin-top: 0;
  }
}

@media (max-width: 520px) {
  .modal-row {
    grid-template-columns: 1fr;
  }

  .modal-row-h-3 {
    grid-template-columns: 1fr;
  }

  .modal-row-5 {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions :deep(button) {
    width: 100%;
    justify-content: center;
  }
}
</style>
