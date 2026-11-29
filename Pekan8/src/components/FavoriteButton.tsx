import { Heart } from 'lucide-react'
import { useFavorites } from '../context/FavoritesContext'
import type { MealStub } from '../types'

export default function FavoriteButton({ meal }: { meal: MealStub }) {
  const { isFavorite, upsert, remove } = useFavorites()
  const active = isFavorite(meal.idMeal)

  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? 'btn-error' : 'btn-outline'}`}
      aria-pressed={active}
      aria-label={active ? 'Hapus favorit' : 'Tambah favorit'}
      onClick={() => (active ? remove(meal.idMeal) : upsert(meal, ''))}
    >
      <Heart size={16} fill={active ? 'currentColor' : 'none'} />
      {active ? 'Favorit' : 'Simpan'}
    </button>
  )
}
