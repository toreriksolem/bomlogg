export function usePersistence() {
  function load<T>(key: string): T | null {
    const json = localStorage.getItem(key)

    if (!json) {
      return null
    }

    try {
      return JSON.parse(json) as T
    } catch (error) {
      console.error(`Kunne ikke lese '${key}' fra localStorage.`, error)
      return null
    }
  }

  function save<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value))
  }

  function remove(key: string): void {
    localStorage.removeItem(key)
  }

  return {
    load,
    save,
    remove,
  }
}