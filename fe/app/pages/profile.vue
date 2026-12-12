<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { UserInformation } from '~/services/usermanagement/types'
import { apiRouter } from '~/services/serviceWrapper'
import { getErrorMessage } from '~/utilis/getErrormessage'
import AppLoading from '~/components/loading/AppLoading.vue'

const toast = useToast()

const userAPI = apiRouter.userApi();
const { data: user, status, isLoading,isError,error, refetch } = userAPI.fetchUserInfo()


  const errorMessage = computed(() =>
  error.value ? getErrorMessage(error.value) : ""
);

const fields = computed(() => {
  if (!user.value) return []
  return [
    { label: 'Username', value: user.value.userInfo.userName },
    { label: 'Email', value: user.value.userInfo.userEmail },
    { label: 'First name', value: user.value.userInfo.name },
    { label: 'Last name', value: user.value.userInfo.surname },
    { label: 'Role', value: user.value.userInfo.role },
    { label: 'Date of birth', value: user.value.userInfo.dateOfBirth }
  ]
})

// ---- Change password ------------------------------------------------------
const passwordSchema = v.pipe(
  v.object({
    oldPassword: v.pipe(v.string(), v.nonEmpty('Enter your current password')),
    newPassword: v.pipe(
      v.string(),
      v.minLength(8, 'Must be at least 8 characters'),
    v.regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, 'Must contain uppercase, lowercase, number, and special character'),

    ),
    confirmPassword: v.pipe(v.string(), v.nonEmpty('Confirm your new password'))
  }),
  v.forward(
    v.partialCheck(
      [['newPassword'], ['confirmPassword']],
      input => input.newPassword === input.confirmPassword,
      'Passwords do not match'
    ),
    ['confirmPassword']
  ),
  v.forward(
    v.partialCheck(
      [['oldPassword'], ['newPassword']],
      input => input.oldPassword !== input.newPassword,
      'New password must be different from the current one'
    ),
    ['newPassword']
  )
)

type PasswordSchema = v.InferOutput<typeof passwordSchema>

const isPasswordModalOpen = ref(false)
const isSubmitting = ref(false)
const showPasswords = ref(false)

const passwordState = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

function resetPasswordForm() {
  passwordState.oldPassword = ''
  passwordState.newPassword = ''
  passwordState.confirmPassword = ''
  showPasswords.value = false
}

watch(isPasswordModalOpen, (open) => {
  if (!open) resetPasswordForm()
})

const update_password_muttation = userAPI.updateUserPassword()
async function onChangePassword(event: FormSubmitEvent<PasswordSchema>) {
  isSubmitting.value = true
  try {
    // Replace with your real endpoint / payload shape
    await update_password_muttation.mutateAsync({
        oldPassword: event.data.oldPassword,
        newPassword: event.data.newPassword
    })
    toast.add({
      title: 'Password changed',
      description: 'Use your new password next time you sign in.',
      color: 'success'
    })
    isPasswordModalOpen.value = false
  } catch (e: any) {
    toast.add({
      title: 'Could not change password',
      description: e?.data?.message ?? 'Check your current password and try again.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}


definePageMeta({
  middleware: ['require-user-info'],
  layout: 'dashboardlayout'
})
</script>

<template>
  <UContainer class="py-10 max-w-2xl">

  <div v-if="isError" class="dashboard-error">
    <p class="dashboard-error-title">Couldn't load analytics</p>s
    <p class="dashboard-error-message">{{ errorMessage }}</p>
    <UButton @click="refetch()">Retry</UButton>
  </div>


    <AppLoading v-else-if="isLoading"></AppLoading>

    <!-- Profile -->
    <UCard v-else-if="user">
      <template #header>
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-center gap-4 min-w-0">
            <UAvatar
              :alt="`${user.userInfo.name} ${user.userInfo.surname}`"
              size="xl"
            />
            <div class="min-w-0">
              <h1 class="text-xl font-semibold truncate">
                {{ user.userInfo.name }} {{ user.userInfo.surname }}
              </h1>
              <p class="text-sm text-muted truncate">
                @{{ user.userInfo.userName }}
              </p>
            </div>
          </div>

          <UBadge
            :color="user.userInfo.hasVerifiedEmail ? 'success' : 'warning'"
            variant="subtle"
            :icon="user.userInfo.hasVerifiedEmail ? 'i-lucide-badge-check' : 'i-lucide-mail-warning'"
            class="shrink-0"
          >
            {{ user.userInfo.hasVerifiedEmail ? 'Email verified' : 'Email not verified' }}
          </UBadge>
        </div>
      </template>

      <dl class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        <div v-for="field in fields" :key="field.label" class="min-w-0">
          <dt class="text-sm text-muted">
            {{ field.label }}
          </dt>
          <dd class="mt-1 font-medium break-words">
            {{ field.value || '—' }}
          </dd>
        </div>
      </dl>

      <template #footer>
        <div class="flex justify-end">
          <UButton
            icon="i-lucide-key-round"
            color="neutral"
            variant="outline"
            @click="isPasswordModalOpen = true"
          >
            Change password
          </UButton>
        </div>
      </template>
    </UCard>

    <UModal
      v-model:open="isPasswordModalOpen"
      title="Change password"
      description="Enter your current password, then choose a new one."
    >
      <template #body>
        <UForm
          id="change-password-form"
          :schema="passwordSchema"
          :state="passwordState"
          class="space-y-4"
          @submit="onChangePassword"
        >
          <UFormField label="Current password" name="oldPassword" required>
            <UInput
              v-model="passwordState.oldPassword"
              :type="showPasswords ? 'text' : 'password'"
              autocomplete="current-password"
              class="w-full"
              :ui="{ trailing: 'pe-1' }"
            >
              <template #trailing>
                <UButton
                  color="neutral"
                  variant="link"
                  size="sm"
                  :icon="showPasswords ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="showPasswords ? 'Hide passwords' : 'Show passwords'"
                  :aria-pressed="showPasswords"
                  @click="showPasswords = !showPasswords"
                />
              </template>
            </UInput>
          </UFormField>

          <UFormField
            label="New password"
            name="newPassword"
            hint="At least 8 characters, with upper and lower case letters and a number"
            required
          >
            <UInput
              v-model="passwordState.newPassword"
              :type="showPasswords ? 'text' : 'password'"
              autocomplete="new-password"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Confirm new password" name="confirmPassword" required>
            <UInput
              v-model="passwordState.confirmPassword"
              :type="showPasswords ? 'text' : 'password'"
              autocomplete="new-password"
              class="w-full"
            />
          </UFormField>
        </UForm>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-2 w-full">
          <UButton color="neutral" variant="outline" :disabled="isSubmitting" @click="close">
            Cancel
          </UButton>
          <UButton
            type="submit"
            form="change-password-form"
            :loading="isSubmitting"
          >
            Change password
          </UButton>
        </div>
      </template>
    </UModal>
  </UContainer>
</template>