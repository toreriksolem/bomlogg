<script setup lang="ts">
type Tab = 'register' | 'history' | 'settings'

defineProps<{
  activeTab: Tab
}>()

const emit = defineEmits<{
  changeTab: [tab: Tab]
}>()
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 backdrop-blur"
    aria-label="Hovedmeny"
  >
    <div class="mx-auto grid max-w-md grid-cols-3">
      <!-- REGISTRER -->
      <button
        type="button"
        class="flex flex-col items-center gap-1 rounded-2xl px-3 py-2 transition active:scale-95"
        :class="
          activeTab === 'register'
            ? 'text-emerald-800'
            : 'text-slate-400'
        "
        :aria-current="activeTab === 'register' ? 'page' : undefined"
        @click="emit('changeTab', 'register')"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-6 w-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>

        <span class="text-xs font-medium">
          Registrer
        </span>
      </button>

      <!-- HISTORIKK -->
      <button
        type="button"
        class="flex flex-col items-center gap-1 rounded-2xl px-3 py-2 transition active:scale-95"
        :class="
          activeTab === 'history'
            ? 'text-emerald-800'
            : 'text-slate-400'
        "
        :aria-current="activeTab === 'history' ? 'page' : undefined"
        @click="emit('changeTab', 'history')"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-6 w-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>

        <span class="text-xs font-medium">
          Historikk
        </span>
      </button>

      <!-- INNSTILLINGER -->
      <button
        type="button"
        class="flex flex-col items-center gap-1 rounded-2xl px-3 py-2 transition active:scale-95"
        :class="
          activeTab === 'settings'
            ? 'text-emerald-800'
            : 'text-slate-400'
        "
        :aria-current="activeTab === 'settings' ? 'page' : undefined"
        @click="emit('changeTab', 'settings')"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-6 w-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
          />
          <path
            d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9.6v-.1a1.7 1.7 0 0 0-.4-1.1 1.7 1.7 0 0 0-1-.6 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 3.8 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H2V9.6h.1a1.7 1.7 0 0 0 1.1-.4 1.7 1.7 0 0 0 .6-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8.2 3.8a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V2h4v.1a1.7 1.7 0 0 0 .4 1.1 1.7 1.7 0 0 0 1 .6 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 8.2a1.7 1.7 0 0 0 .6 1 1.7 1.7 0 0 0 1.1.4h.1v4h-.1a1.7 1.7 0 0 0-1.1.4 1.7 1.7 0 0 0-.6 1Z"
          />
        </svg>

        <span class="text-xs font-medium">
          Innstillinger
        </span>
      </button>
    </div>
  </nav>
</template>