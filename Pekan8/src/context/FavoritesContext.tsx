/* eslint-disable react-refresh/only-export-components -- provider and hook share one context */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { loadFavorites, removeFavorite, saveFavorites, upsertFavorite } from '../storage/favorites'
import type { Favorites, MealStub } from '../types'

interface FavoritesContextValue {
  favorites: Favorites
  isFavorite: (id: string) => boolean
  upsert: (meal: MealStub, note: string) => void
  remove: (id: string) => void
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Favorites>(() => loadFavorites())

  useEffect(() => saveFavorites(favorites), [favorites])

  const value = useMemo<FavoritesContextValue>(() => ({
    favorites,
    isFavorite: (id) => Boolean(favorites[id]),
    upsert: (meal, note) => setFavorites((current) => upsertFavorite(current, meal, note)),
    remove: (id) => setFavorites((current) => removeFavorite(current, id)),
  }), [favorites])

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites must be used inside FavoritesProvider')
  return context
}
