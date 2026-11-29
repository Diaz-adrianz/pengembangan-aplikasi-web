import type { Favorites, MealStub } from '../types'

export const FAVORITES_KEY = 'meal-catalog.favorites.v1'

export function loadFavorites(): Favorites {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return Object.entries(parsed as Record<string, unknown>).reduce<Favorites>((acc, [key, value]) => {
      const entry = value as Partial<Favorites[string]> | null
      if (
        entry &&
        entry.id === key &&
        entry.meal &&
        typeof entry.meal.idMeal === 'string' &&
        entry.meal.idMeal.length > 0
      ) {
        acc[key] = {
          id: key,
          meal: {
            idMeal: entry.meal.idMeal,
            strMeal: entry.meal.strMeal ?? '',
            strMealThumb: entry.meal.strMealThumb ?? '',
          },
          note: typeof entry.note === 'string' ? entry.note : '',
          addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : new Date().toISOString(),
        }
      }
      return acc
    }, {})
  } catch {
    return {}
  }
}

export function saveFavorites(data: Favorites): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(data))
}

export function upsertFavorite(
  current: Favorites,
  meal: MealStub,
  note: string,
  now = new Date(),
): Favorites {
  return {
    ...current,
    [meal.idMeal]: {
      id: meal.idMeal,
      meal,
      note,
      addedAt: current[meal.idMeal]?.addedAt ?? now.toISOString(),
    },
  }
}

export function removeFavorite(current: Favorites, id: string): Favorites {
  const next = { ...current }
  delete next[id]
  return next
}
