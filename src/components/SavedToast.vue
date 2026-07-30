<script setup lang="ts">
defineProps<{
  visible: boolean
}>()
</script>

<template>
  <Transition name="saved-toast">
    <div
      v-if="visible"
      class="pointer-events-none fixed inset-0 z-60 flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div
        class="flex min-w-36 flex-col items-center rounded-3xl bg-white/95 px-8 py-6 text-slate-900 shadow-2xl ring-1 ring-black/5 backdrop-blur"
      >
        <div
          class="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white"
        >
          <svg
            viewBox="0 0 24 24"
            class="h-8 w-8"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>

        <span class="mt-3 text-lg font-semibold">
          Lagret
        </span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.saved-toast-enter-active {
  transition:
    opacity 0.2s ease-out,
    transform 0.2s ease-out;
}

.saved-toast-leave-active {
  transition: opacity 0.25s ease-in;
}

.saved-toast-enter-from {
  opacity: 0;
  transform: scale(0.92);
}

.saved-toast-enter-to {
  opacity: 1;
  transform: scale(1);
}

.saved-toast-leave-from {
  opacity: 1;
}

.saved-toast-leave-to {
  opacity: 0;
}
</style>