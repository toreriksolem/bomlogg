<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SavedToast from './components/SavedToast.vue'
import RegistrationSheet from './components/RegistrationSheet.vue'
import BottomNavigation from './components/BottomNavigation.vue'
import HistoryView from './components/HistoryView.vue'
import type {  LocationData,  TollPassage} from './types/toll'

type Tab = 'register' | 'history' | 'settings'
type LocationStatus = 'idle' | 'loading' | 'success' | 'error'


interface PriceRule {
  id: string
  name: string
  startTime: string
  endTime: string
  price: number
}

interface AppSettings {
  currency: string
  timeRuleEnabled: boolean
  timeRuleMinutes: number
  useHighestPriceInPeriod: boolean
  locationEnabled: boolean
  vehicleName: string
  registrationNumber: string
  priceRules: PriceRule[]
}

const STORAGE_PASSAGES_KEY = 'bomloggen-passages'
const STORAGE_SETTINGS_KEY = 'bomloggen-settings'

const activeTab = ref<Tab>('register')
const passages = ref<TollPassage[]>([])

const defaultSettings: AppSettings = {
  currency: 'kr',
  timeRuleEnabled: true,
  timeRuleMinutes: 60,
  useHighestPriceInPeriod: true,
  locationEnabled: true,
  vehicleName: 'Min bil',
  registrationNumber: '',
  priceRules: [
    {
      id: crypto.randomUUID(),
      name: 'Morgenrush',
      startTime: '06:30',
      endTime: '09:00',
      price: 45,
    },
    {
      id: crypto.randomUUID(),
      name: 'Dagtid',
      startTime: '09:00',
      endTime: '15:00',
      price: 35,
    },
    {
      id: crypto.randomUUID(),
      name: 'Ettermiddagsrush',
      startTime: '15:00',
      endTime: '17:00',
      price: 45,
    },
    {
      id: crypto.randomUUID(),
      name: 'Kveld og natt',
      startTime: '17:00',
      endTime: '06:30',
      price: 25,
    },
  ],
}

const settings = ref<AppSettings>({ ...defaultSettings })

const showRegistrationSheet = ref(false)
const description = ref('')
const registrationTime = ref<Date | null>(null)
const currentLocation = ref<LocationData | null>(null)
const locationStatus = ref<LocationStatus>('idle')
const isSaving = ref(false)

const showSavedToast = ref(false)

let savedToastDelayTimer: ReturnType<typeof setTimeout> | undefined
let savedToastHideTimer: ReturnType<typeof setTimeout> | undefined

const sortedPassages = computed(() =>
  [...passages.value].sort(
    (a, b) =>
      new Date(b.passedAt).getTime() -
      new Date(a.passedAt).getTime(),
  ),
)

const totalPassages = computed(() => passages.value.length)

const payablePassages = computed(
  () =>
    passages.value.filter(
      (passage) => passage.chargedPrice > 0,
    ).length,
)

const totalCost = computed(() =>
  passages.value.reduce(
    (total, passage) => total + passage.chargedPrice,
    0,
  ),
)

const currentMonthPassages = computed(() => {
  const now = new Date()

  return passages.value.filter((passage) => {
    const date = new Date(passage.passedAt)

    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    )
  })
})

const currentMonthTotal = computed(() =>
  currentMonthPassages.value.reduce(
    (total, passage) => total + passage.chargedPrice,
    0,
  ),
)

const currentMonthPayable = computed(
  () =>
    currentMonthPassages.value.filter(
      (passage) => passage.chargedPrice > 0,
    ).length,
)

const currentMonthName = computed(() =>
  new Intl.DateTimeFormat('nb-NO', {
    month: 'long',
  }).format(new Date()),
)

const currentCalculatedPrice = computed(() => {
  if (!registrationTime.value) {
    return 0
  }

  return calculateStandardPrice(registrationTime.value)
})

const descriptionSuggestions = computed(() => {
  const counts = new Map<string, number>()

  for (const passage of passages.value) {
    const value = passage.description.trim()

    if (!value || value === 'Ingen beskrivelse') {
      continue
    }

    counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([value]) => value)
})

const groupedPassages = computed(() => {
  const groups = new Map<string, TollPassage[]>()

  for (const passage of sortedPassages.value) {
    const key = new Intl.DateTimeFormat('sv-SE').format(
      new Date(passage.passedAt),
    )

    const currentGroup = groups.get(key) ?? []
    currentGroup.push(passage)
    groups.set(key, currentGroup)
  }

  return [...groups.entries()].map(([date, items]) => ({
    date,
    label: formatDateHeading(date),
    passages: items,
  }))
})

onMounted(() => {
  loadStoredData()
})

watch(
  passages,
  (value) => {
    localStorage.setItem(
      STORAGE_PASSAGES_KEY,
      JSON.stringify(value),
    )
  },
  { deep: true },
)

watch(
  settings,
  (value) => {
    localStorage.setItem(
      STORAGE_SETTINGS_KEY,
      JSON.stringify(value),
    )
  },
  { deep: true },
)

function loadStoredData() {
  const storedPassages = localStorage.getItem(
    STORAGE_PASSAGES_KEY,
  )

  const storedSettings = localStorage.getItem(
    STORAGE_SETTINGS_KEY,
  )

  if (storedPassages) {
    try {
      passages.value = JSON.parse(storedPassages)
    } catch (error) {
      console.error(
        'Kunne ikke lese lagrede passeringer:',
        error,
      )
    }
  }

  if (storedSettings) {
    try {
      const parsedSettings = JSON.parse(storedSettings)

      settings.value = {
        ...defaultSettings,
        ...parsedSettings,
        priceRules:
          parsedSettings.priceRules ??
          defaultSettings.priceRules,
      }
    } catch (error) {
      console.error(
        'Kunne ikke lese lagrede innstillinger:',
        error,
      )
    }
  }
}

function beginRegistration() {
  registrationTime.value = new Date()
  description.value = ''
  currentLocation.value = null
  showRegistrationSheet.value = true

  if (settings.value.locationEnabled) {
    locationStatus.value = 'loading'
    getCurrentLocation()
  } else {
    locationStatus.value = 'idle'
  }
}

function closeRegistrationSheet() {
  showRegistrationSheet.value = false
  description.value = ''
  registrationTime.value = null
  currentLocation.value = null
  locationStatus.value = 'idle'
}

function useSuggestion(value: string) {
  description.value = value
}

function getCurrentLocation() {
  if (!navigator.geolocation) {
    locationStatus.value = 'error'
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation.value = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? null,
      }

      locationStatus.value = 'success'
    },
    (error) => {
      console.warn('Kunne ikke hente posisjon:', error)
      locationStatus.value = 'error'
    },
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 10000,
    },
  )
}

function savePassage() {
  if (!registrationTime.value || isSaving.value) {
    return
  }

  isSaving.value = true

  try {
    const calculatedPrice = calculateStandardPrice(
      registrationTime.value,
    )

    const period = calculateTimeRule(
      registrationTime.value,
      calculatedPrice,
    )

    passages.value.push({
      id: crypto.randomUUID(),
      passedAt: registrationTime.value.toISOString(),
      description:
        description.value.trim() || 'Ingen beskrivelse',
      calculatedPrice,
      chargedPrice: period.chargedPrice,
      periodId: period.periodId,
      periodStartedAt: period.periodStartedAt,
      location: currentLocation.value,
    })

    closeRegistrationSheet()
    activeTab.value = 'history'
  } finally {
    isSaving.value = false
  }

    showSavedConfirmation()
}

function calculateStandardPrice(date: Date): number {
  const minutes = date.getHours() * 60 + date.getMinutes()

  const matchingRule = settings.value.priceRules.find(
    (rule) =>
      isTimeWithinRule(
        minutes,
        rule.startTime,
        rule.endTime,
      ),
  )

  return matchingRule?.price ?? 0
}

function isTimeWithinRule(
  currentMinutes: number,
  startTime: string,
  endTime: string,
): boolean {
  const startMinutes = timeStringToMinutes(startTime)
  const endMinutes = timeStringToMinutes(endTime)

  if (startMinutes < endMinutes) {
    return (
      currentMinutes >= startMinutes &&
      currentMinutes < endMinutes
    )
  }

  return (
    currentMinutes >= startMinutes ||
    currentMinutes < endMinutes
  )
}

function timeStringToMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time
    .split(':')
    .map(Number)

  return hours * 60 + minutes
}

function calculateTimeRule(
  passedAt: Date,
  calculatedPrice: number,
): {
  periodId: string
  periodStartedAt: string
  chargedPrice: number
} {
  if (
    !settings.value.timeRuleEnabled ||
    passages.value.length === 0
  ) {
    return createNewPeriod(passedAt, calculatedPrice)
  }

  const latestPassage = sortedPassages.value[0]

  if (!latestPassage) {
    return createNewPeriod(passedAt, calculatedPrice)
  }

  const periodStart = new Date(
    latestPassage.periodStartedAt,
  )

  const differenceInMinutes =
    (passedAt.getTime() - periodStart.getTime()) / 60000

  const isWithinTimeRule =
    differenceInMinutes >= 0 &&
    differenceInMinutes <
      settings.value.timeRuleMinutes

  if (!isWithinTimeRule) {
    return createNewPeriod(passedAt, calculatedPrice)
  }

  const passagesInPeriod = passages.value.filter(
    (passage) =>
      passage.periodId === latestPassage.periodId,
  )

  const currentHighestPrice = Math.max(
    0,
    ...passagesInPeriod.map(
      (passage) => passage.calculatedPrice,
    ),
  )

  const chargedPrice =
    settings.value.useHighestPriceInPeriod
      ? Math.max(
          0,
          calculatedPrice - currentHighestPrice,
        )
      : 0

  return {
    periodId: latestPassage.periodId,
    periodStartedAt: latestPassage.periodStartedAt,
    chargedPrice,
  }
}

function createNewPeriod(
  passedAt: Date,
  calculatedPrice: number,
) {
  return {
    periodId: crypto.randomUUID(),
    periodStartedAt: passedAt.toISOString(),
    chargedPrice: calculatedPrice,
  }
}

function deletePassage(id: string) {
  const confirmed = window.confirm(
    'Vil du slette denne passeringen?',
  )

  if (!confirmed) {
    return
  }

  passages.value = passages.value.filter(
    (passage) => passage.id !== id,
  )
}

function addPriceRule() {
  settings.value.priceRules.push({
    id: crypto.randomUUID(),
    name: 'Ny prisperiode',
    startTime: '00:00',
    endTime: '00:00',
    price: 0,
  })
}

function deletePriceRule(id: string) {
  const confirmed = window.confirm(
    'Vil du slette denne prisperioden?',
  )

  if (!confirmed) {
    return
  }

  settings.value.priceRules =
    settings.value.priceRules.filter(
      (rule) => rule.id !== id,
    )
}

function clearAllPassages() {
  const confirmed = window.confirm(
    'Vil du slette alle registrerte passeringer? Dette kan ikke angres.',
  )

  if (confirmed) {
    passages.value = []
  }
}

function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('nb-NO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString))
}

function formatTime(dateString: string): string {
  return new Intl.DateTimeFormat('nb-NO', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString))
}

function formatDateHeading(dateString: string): string {
  const date = new Date(`${dateString}T12:00:00`)
  const today = new Date()
  const yesterday = new Date()

  yesterday.setDate(today.getDate() - 1)

  const dateKey = date.toDateString()

  if (dateKey === today.toDateString()) {
    return 'I dag'
  }

  if (dateKey === yesterday.toDateString()) {
    return 'I går'
  }

  return new Intl.DateTimeFormat('nb-NO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

function formatPrice(price: number): string {
  return `${price.toFixed(0)} ${settings.value.currency}`
}

function isIncludedInTimeRule(
  passage: TollPassage,
): boolean {
  return passage.chargedPrice === 0
}

function locationText(
  location: LocationData | null,
): string {
  if (!location) {
    return 'Ingen posisjon registrert'
  }

  return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
}

function showSavedConfirmation() {
  // Rydd opp dersom brukeren registrerer flere passeringer raskt.
  if (savedToastDelayTimer) {
    clearTimeout(savedToastDelayTimer)
  }

  if (savedToastHideTimer) {
    clearTimeout(savedToastHideTimer)
  }

  showSavedToast.value = false

  // Bunnarket bruker 0,5 sekunder på å gli ned.
  // Toasten vises når bunnarket nesten er borte.
  savedToastDelayTimer = setTimeout(() => {
    showSavedToast.value = true

    // Hvor lenge bekreftelsen står synlig.
    savedToastHideTimer = setTimeout(() => {
      showSavedToast.value = false
    }, 1100)
  }, 450)
}

onBeforeUnmount(() => {
  if (savedToastDelayTimer) {
    clearTimeout(savedToastDelayTimer)
  }

  if (savedToastHideTimer) {
    clearTimeout(savedToastHideTimer)
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-200 text-slate-950">
    <main
      class="relative mx-auto min-h-screen max-w-md overflow-hidden bg-white pb-24 shadow-xl"
    >
      <header class="border-b border-slate-200 px-5 py-5">
        <h1 class="text-2xl font-bold tracking-tight">
          Bomloggen
        </h1>

        <p class="mt-1 text-sm text-slate-500">
          Registrer og følg med på bompasseringene dine
        </p>
      </header>

      <!-- REGISTRER -->
      <section
        v-if="activeTab === 'register'"
        class="flex min-h-[calc(100vh-170px)] flex-col px-5 py-5"
      >
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-2xl bg-slate-100 p-4">
            <p class="text-sm text-slate-500">
              Passeringer
            </p>

            <p class="mt-1 text-3xl font-bold">
              {{ totalPassages }}
            </p>
          </div>

          <div class="rounded-2xl bg-slate-100 p-4">
            <p class="text-sm text-slate-500">
              Total kostnad
            </p>

            <p class="mt-1 text-3xl font-bold">
              {{ formatPrice(totalCost) }}
            </p>
          </div>
        </div>

        <div
          class="flex flex-1 items-center justify-center py-5"
        >
          <button
            type="button"
            class="flex h-64 w-full flex-col items-center justify-center rounded-3xl bg-emerald-800 px-9 text-center text-white shadow-xl shadow-emerald-950/20 transition duration-150 hover:bg-emerald-900 active:scale-[0.98]"
            @click="beginRegistration"
          >
            <span class="text-6xl font-light leading-none">
              +
            </span>

            <span class="mt-3 text-2xl font-semibold leading-tight">
              Registrer
              <br />
              bompassering
            </span>
          </button>
        </div>

        <div
          class="rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div class="flex items-start gap-3">
            <div
              class="mt-1 h-3 w-3 shrink-0 rounded-full"
              :class="
                settings.timeRuleEnabled
                  ? 'bg-emerald-700'
                  : 'bg-slate-300'
              "
            />

            <div>
              <p class="font-semibold">
                Aktiv timesregel
              </p>

              <p
                v-if="settings.timeRuleEnabled"
                class="mt-1 text-sm leading-relaxed text-slate-500"
              >
                Nye passeringer innen
                {{ settings.timeRuleMinutes }} minutter
                samles i samme betalingsperiode.
              </p>

              <p
                v-else
                class="mt-1 text-sm text-slate-500"
              >
                Timesregelen er deaktivert.
              </p>
            </div>
          </div>
        </div>
      </section>



      <!-- INNSTILLINGER -->
      <section
        v-if="activeTab === 'settings'"
        class="space-y-5 bg-slate-100 px-5 py-5"
      >
        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Bomtakster
          </h2>

          <div
            class="mt-2 space-y-4 rounded-3xl bg-white p-4"
          >
            <article
              v-for="rule in settings.priceRules"
              :key="rule.id"
              class="space-y-3 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
            >
              <input
                v-model="rule.name"
                type="text"
                class="w-full border-0 bg-transparent p-0 font-semibold outline-none"
              />

              <div class="grid grid-cols-3 gap-2">
                <label>
                  <span class="text-xs text-slate-500">
                    Fra
                  </span>

                  <input
                    v-model="rule.startTime"
                    type="time"
                    class="mt-1 w-full rounded-xl bg-slate-100 px-2 py-2 text-sm"
                  />
                </label>

                <label>
                  <span class="text-xs text-slate-500">
                    Til
                  </span>

                  <input
                    v-model="rule.endTime"
                    type="time"
                    class="mt-1 w-full rounded-xl bg-slate-100 px-2 py-2 text-sm"
                  />
                </label>

                <label>
                  <span class="text-xs text-slate-500">
                    Pris
                  </span>

                  <input
                    v-model.number="rule.price"
                    type="number"
                    min="0"
                    class="mt-1 w-full rounded-xl bg-slate-100 px-2 py-2 text-sm"
                  />
                </label>
              </div>

              <button
                type="button"
                class="text-xs font-medium text-red-600"
                @click="deletePriceRule(rule.id)"
              >
                Slett prisperiode
              </button>
            </article>

            <button
              type="button"
              class="w-full rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-emerald-800"
              @click="addPriceRule"
            >
              Legg til prisperiode
            </button>
          </div>
        </div>

        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Timesregel
          </h2>

          <div
            class="mt-2 space-y-4 rounded-3xl bg-white p-4"
          >
            <label class="flex items-center justify-between">
              <span class="font-medium">
                Aktiver timesregel
              </span>

              <input
                v-model="settings.timeRuleEnabled"
                type="checkbox"
                class="h-5 w-5 accent-emerald-800"
              />
            </label>

            <label class="block">
              <span class="text-sm text-slate-500">
                Varighet i minutter
              </span>

              <input
                v-model.number="settings.timeRuleMinutes"
                type="number"
                min="1"
                class="mt-2 w-full rounded-xl bg-slate-100 px-3 py-3"
              />
            </label>

            <label class="flex items-center justify-between">
              <span class="text-sm">
                Bruk høyeste pris i perioden
              </span>

              <input
                v-model="
                  settings.useHighestPriceInPeriod
                "
                type="checkbox"
                class="h-5 w-5 accent-emerald-800"
              />
            </label>
          </div>
        </div>

        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Kjøretøy
          </h2>

          <div
            class="mt-2 space-y-3 rounded-3xl bg-white p-4"
          >
            <label class="block">
              <span class="text-sm text-slate-500">
                Navn
              </span>

              <input
                v-model="settings.vehicleName"
                type="text"
                class="mt-2 w-full rounded-xl bg-slate-100 px-3 py-3"
              />
            </label>

            <label class="block">
              <span class="text-sm text-slate-500">
                Registreringsnummer
              </span>

              <input
                v-model="settings.registrationNumber"
                type="text"
                placeholder="For eksempel SV12345"
                class="mt-2 w-full rounded-xl bg-slate-100 px-3 py-3 uppercase"
              />
            </label>
          </div>
        </div>

        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Lokasjon
          </h2>

          <div class="mt-2 rounded-3xl bg-white p-4">
            <label class="flex items-center justify-between">
              <div>
                <p class="font-medium">
                  Registrer posisjon
                </p>

                <p class="mt-1 text-sm text-slate-500">
                  Henter posisjonen når du trykker på
                  registreringsknappen.
                </p>
              </div>

              <input
                v-model="settings.locationEnabled"
                type="checkbox"
                class="ml-4 h-5 w-5 shrink-0 accent-emerald-800"
              />
            </label>
          </div>
        </div>

        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Siri
          </h2>

          <div class="mt-2 rounded-3xl bg-white p-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium">
                  Siri-integrasjon
                </p>

                <p class="mt-1 text-sm text-slate-500">
                  Legges til når appen pakkes som en
                  iPhone-app.
                </p>
              </div>

              <span
                class="ml-4 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500"
              >
                Senere
              </span>
            </div>
          </div>
        </div>

        <div>
          <h2 class="px-1 text-sm font-semibold text-slate-500">
            Backup
          </h2>

          <div class="mt-2 rounded-3xl bg-white p-4">
            <p class="font-medium">
              Lokal lagring
            </p>

            <p class="mt-1 text-sm text-slate-500">
              Dataene lagres foreløpig bare i denne
              nettleseren. Supabase kobles til senere.
            </p>
          </div>
        </div>

        <button
          v-if="passages.length > 0"
          type="button"
          class="w-full rounded-2xl bg-white px-4 py-4 font-semibold text-red-600"
          @click="clearAllPassages"
        >
          Slett alle passeringer
        </button>
      </section>

          <!-- HISTORIKK -->
      <HistoryView
        v-if="activeTab === 'history'"
        :current-month-name="currentMonthName"
        :current-month-passage-count="currentMonthPassages.length"
        :current-month-payable="currentMonthPayable"
        :current-month-total="currentMonthTotal"
        :grouped-passages="groupedPassages"
        :format-price="formatPrice"
        :format-time="formatTime"
        :location-text="locationText"
        :is-included-in-time-rule="isIncludedInTimeRule"
        @delete-passage="deletePassage"
      />
    </main>


    <!-- BUNNARK FOR REGISTRERING -->
    <RegistrationSheet
      :visible="showRegistrationSheet"
      :registration-time="registrationTime"
      :description="description"
      :description-suggestions="descriptionSuggestions"
      :calculated-price="currentCalculatedPrice"
      :location-status="locationStatus"
      :location-enabled="settings.locationEnabled"
      @update:description="description = $event"
      @use-suggestion="useSuggestion"
      @close="closeRegistrationSheet"
      @save="savePassage"
    />

    
    <!-- Bekreftelse på fullført registrering -->
    <SavedToast :visible="showSavedToast" />




    <!-- NAVIGASJON -->
    <BottomNavigation
      :active-tab="activeTab"
      @change-tab="activeTab = $event"
    />
  </div>
</template>

