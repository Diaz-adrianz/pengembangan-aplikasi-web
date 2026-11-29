import { ArrowRight, ChefHat } from 'lucide-react'
import { Link } from 'react-router-dom'
import CategoryCard from '../components/CategoryCard'
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState'
import MealCard from '../components/MealCard'
import { useFavorites } from '../context/FavoritesContext'
import { useApiData } from '../hooks/useApiData'
import { formatSavedAt } from '../lib/format'
import { getCategories } from '../services/meals'

export default function HomePage() {
  const { data: categories, loading, error, reload } = useApiData(() => getCategories(), [])
  const { favorites } = useFavorites()
  const saved = Object.values(favorites)

  return (
    <div className="space-y-12">
      <section className="hero rounded-box bg-primary text-primary-content">
        <div className="hero-content flex-col lg:flex-row-reverse gap-8 py-10">
          <ChefHat size={120} strokeWidth={1} className="hidden lg:block opacity-70" />
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold">Meal Catalog</h1>
            <p className="py-4">
              Jelajahi resep dari seluruh dunia, cari berdasarkan bahan, dan simpan favoritmu
              bersama catatan.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/meals" className="btn">Lihat Meals <ArrowRight size={16} /></Link>
              <Link to="/ingredients" className="btn btn-outline">Jelajahi Bahan</Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Kategori</h2>
        {loading && <LoadingState />}
        {error && <ErrorState message={error} />}
        {categories?.length === 0 && !loading && !error && (
          <EmptyState message="Belum ada kategori." />
        )}
        {error && (
          <button type="button" className="btn btn-sm mt-3" onClick={reload}>Coba lagi</button>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories?.map((category) => <CategoryCard key={category.idCategory} category={category} />)}
        </div>
      </section>

      {saved.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Favorit Saya</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {saved.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <MealCard meal={entry.meal} />
                <p className="text-xs text-base-content/60">Disimpan {formatSavedAt(entry.addedAt)}</p>
                {entry.note && <p className="text-sm italic">“{entry.note}”</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
