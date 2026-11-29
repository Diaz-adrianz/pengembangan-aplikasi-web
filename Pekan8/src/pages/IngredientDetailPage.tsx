import { useParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState'
import MealCard from '../components/MealCard'
import PageHeader from '../components/PageHeader'
import { useApiData } from '../hooks/useApiData'
import { getIngredients, getMealsByIngredient } from '../services/meals'

export default function IngredientDetailPage() {
  const { name = '' } = useParams()
  let decoded = name
  try { decoded = decodeURIComponent(name) } catch { /* keep raw param */ }

  const { data: meals, loading, error, reload } = useApiData(
    () => getMealsByIngredient(decoded),
    [decoded],
  )
  const { data: ingredients } = useApiData(() => getIngredients(), [])
  const ingredient = ingredients?.find((item) => item.strIngredient.toLowerCase() === decoded.toLowerCase())

  return (
    <div>
      <PageHeader
        title={`Ingredient: ${decoded}`}
        subtitle={`Resep yang memakai ${decoded}`}
        action={<button type="button" className="btn btn-sm" onClick={reload}>Muat ulang</button>}
      />
      {ingredient && (
        <div className="alert mb-6">
          <span>{ingredient.strDescription || `Bahan: ${ingredient.strIngredient}`}</span>
          {ingredient.strType && <span className="badge badge-outline">{ingredient.strType}</span>}
        </div>
      )}
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {meals?.length === 0 && !loading && !error && (
        <EmptyState message="Belum ada meal dengan bahan ini." />
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {meals?.map((meal) => <MealCard key={meal.idMeal} meal={meal} />)}
      </div>
    </div>
  )
}
