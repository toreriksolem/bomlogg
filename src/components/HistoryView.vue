<script setup lang="ts">
import type {
  LocationData,
  PassageGroup,
  TollPassage,
} from '../types/toll'

defineProps<{
  currentMonthName: string
  currentMonthPassageCount: number
  currentMonthPayable: number
  currentMonthTotal: number
  groupedPassages: PassageGroup[]
  formatPrice: (price: number) => string
  formatTime: (passedAt: string) => string
  locationText: (location: LocationData | null) => string
  isIncludedInTimeRule: (passage: TollPassage) => boolean
}>()

const emit = defineEmits<{
  deletePassage: [id: string]
}>()
</script>

<template>
  <section class="space-y-6 px-5 py-5">
    <!-- MÅNEDSOVERSIKT -->
    <div class="rounded-3xl bg-emerald-900 p-5 text-white">
      <p class="text-sm capitalize text-emerald-100">
        {{ currentMonthName }}
      </p>

      <div class="mt-4 grid grid-cols-3 gap-3">
        <div>
          <p class="text-2xl font-bold">
            {{ currentMonthPassageCount }}
          </p>

          <p class="mt-1 text-xs text-emerald-100">
            Passeringer
          </p>
        </div>

        <div>
          <p class="text-2xl font-bold">
            {{ currentMonthPayable }}
          </p>

          <p class="mt-1 text-xs text-emerald-100">
            Betalbare
          </p>
        </div>

        <div>
          <p class="text-2xl font-bold">
            {{ formatPrice(currentMonthTotal) }}
          </p>

          <p class="mt-1 text-xs text-emerald-100">
            Kostnad
          </p>
        </div>
      </div>
    </div>

    <!-- TOM HISTORIKK -->
    <div
      v-if="groupedPassages.length === 0"
      class="rounded-3xl border border-dashed border-slate-300 px-5 py-14 text-center"
    >
      <p class="font-semibold">
        Ingen passeringer ennå
      </p>

      <p class="mt-2 text-sm text-slate-500">
        Registrer den første passeringen fra forsiden.
      </p>
    </div>

    <!-- GRUPPERTE PASSERINGER -->
    <template v-else>
      <div
        v-for="group in groupedPassages"
        :key="group.date"
        class="space-y-2"
      >
        <h2
          class="px-1 text-sm font-semibold capitalize text-slate-500"
        >
          {{ group.label }}
        </h2>

        <div
          class="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <article
            v-for="(passage, index) in group.passages"
            :key="passage.id"
            class="p-4"
            :class="
              index > 0
                ? 'border-t border-slate-100'
                : ''
            "
          >
            <div class="flex items-start gap-4">
              <div
                class="w-12 shrink-0 pt-0.5 text-sm font-semibold text-slate-500"
              >
                {{ formatTime(passage.passedAt) }}
              </div>

              <div class="min-w-0 flex-1">
                <p class="font-semibold">
                  {{ passage.description }}
                </p>

                <p class="mt-1 truncate text-xs text-slate-500">
                  {{ locationText(passage.location) }}
                </p>

                <p
                  v-if="isIncludedInTimeRule(passage)"
                  class="mt-2 text-xs font-medium text-emerald-700"
                >
                  Inkludert i timesregel
                </p>
              </div>

              <div class="shrink-0 text-right">
                <p class="font-bold">
                  {{ formatPrice(passage.chargedPrice) }}
                </p>

                <button
                  type="button"
                  class="mt-3 text-xs font-medium text-red-600"
                  @click="emit('deletePassage', passage.id)"
                >
                  Slett
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </template>
  </section>
</template>