<script setup lang="ts">
defineProps<{
  visible: boolean
  registrationTime: Date | null
  description: string
  descriptionSuggestions: string[]
  calculatedPrice: number
  locationStatus: 'idle' | 'loading' | 'success' | 'error'
  locationEnabled: boolean
}>()

const emit = defineEmits<{
  close: []
  save: []
  useSuggestion: [suggestion: string]
  'update:description': [value: string]
}>()

function updateDescription(event: Event) {
  const input = event.target as HTMLInputElement
  emit('update:description', input.value)
}
</script>

<template>
  <Transition name="registration-sheet">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      @click.self="emit('close')"
    >
      <form
        class="registration-sheet-panel w-full max-w-md rounded-t-4xl bg-white px-5 pt-3 pb-8 shadow-2xl"
        @submit.prevent="emit('save')"
      >
        <div
          class="mx-auto mb-5 h-1.5 w-12 rounded-full bg-slate-300"
        />

        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold">
              Ny bompassering
            </h2>

            <p
              v-if="registrationTime"
              class="mt-1 text-sm text-slate-500"
            >
              {{
                registrationTime.toLocaleString('nb-NO', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              }}
            </p>
          </div>

          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500"
            aria-label="Lukk"
            @click="emit('close')"
          >
            ×
          </button>
        </div>

        <label class="mt-6 block">
          <span class="font-semibold">
            Hva er formålet med turen?
          </span>

          <input
            :value="description"
            type="text"
            autofocus
            placeholder="For eksempel: Til jobb"
            class="mt-3 w-full rounded-2xl bg-slate-100 px-4 py-4 text-lg outline-none focus:ring-2 focus:ring-emerald-700"
            @input="updateDescription"
          />
        </label>

        <div
          v-if="descriptionSuggestions.length > 0"
          class="mt-4"
        >
          <p class="text-sm text-slate-500">
            Tidligere brukt
          </p>

          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="suggestion in descriptionSuggestions"
              :key="suggestion"
              type="button"
              class="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-900"
              @click="emit('useSuggestion', suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>
        </div>

        <div class="mt-5 rounded-2xl bg-slate-100 p-4">
          <div class="flex justify-between gap-3">
            <span class="text-sm text-slate-500">
              Beregnet pris
            </span>

            <strong>
              {{
                new Intl.NumberFormat('nb-NO', {
                  style: 'currency',
                  currency: 'NOK',
                  maximumFractionDigits: 0,
                }).format(calculatedPrice)
              }}
            </strong>
          </div>

          <p
            v-if="locationStatus === 'loading'"
            class="mt-3 text-sm text-slate-500"
          >
            Henter posisjon …
          </p>

          <p
            v-else-if="locationStatus === 'success'"
            class="mt-3 text-sm font-medium text-emerald-700"
          >
            Posisjon er registrert.
          </p>

          <p
            v-else-if="locationStatus === 'error'"
            class="mt-3 text-sm text-amber-700"
          >
            Posisjonen kunne ikke hentes. Passeringen kan fortsatt lagres.
          </p>

          <p
            v-else-if="!locationEnabled"
            class="mt-3 text-sm text-slate-500"
          >
            Posisjonsregistrering er deaktivert.
          </p>
        </div>

        <button
          type="submit"
          class="mt-6 w-full rounded-2xl bg-emerald-800 px-5 py-4 text-lg font-semibold text-white transition active:scale-[0.98] active:bg-emerald-900"
        >
          Lagre passering
        </button>

        <button
          type="button"
          class="mt-2 w-full px-5 py-3 font-medium text-slate-500"
          @click="emit('close')"
        >
          Avbryt
        </button>
      </form>
    </div>
  </Transition>
</template>

<style scoped>
.registration-sheet-enter-active,
.registration-sheet-leave-active {
  transition: background-color 0.5s ease;
}

.registration-sheet-enter-active .registration-sheet-panel,
.registration-sheet-leave-active .registration-sheet-panel {
  transition: transform 0.5s ease;
}

.registration-sheet-enter-from,
.registration-sheet-leave-to {
  background-color: rgb(0 0 0 / 0);
}

.registration-sheet-enter-to,
.registration-sheet-leave-from {
  background-color: rgb(0 0 0 / 0.45);
}

.registration-sheet-enter-from .registration-sheet-panel,
.registration-sheet-leave-to .registration-sheet-panel {
  transform: translateY(100%);
}

.registration-sheet-enter-to .registration-sheet-panel,
.registration-sheet-leave-from .registration-sheet-panel {
  transform: translateY(0);
}
</style>