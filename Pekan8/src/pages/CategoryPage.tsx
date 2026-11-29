import { useParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState'
import MealCard from '../components/MealCard'
import PageHeader from '../components/PageHeader'
import { useApiData } from '../hooks/useApiData'
import { getCategories, getMealsByCategory } from '../services/meals'

export default function CategoryPage() {
  const { name = '' } = useParams()
  let decoded = name
  try { decoded = decodeURIComponent(name) } catch { /* keep raw param */ }

  const { data: meals, loading, error, reload } = useApiData(
    () => getMealsByCategory(decoded),
    [decoded],
  )
  const { data: categories } = useApiData(() => getCategories(), [])
  const category = categories?.find((item) => item.strCategory.toLowerCase() === decoded.toLowerCase())

  return (
    <div>
      <PageHeader
        title={decoded}
        subtitle={`Resep dalam kategori ${decoded}`}
        action={<button type="button" className="btn btn-sm" onClick={reload}>Muat ulang</button>}
      />
      {category && (
        <section className="card card-side bg-base-100 shadow-sm mb-6">
          <figure className="w-32 sm:w-48"><img src={category.strCategoryThumb} alt="" /></figure>
          <div className="card-body"><p>{category.strCategoryDescription}</p></div>
        </section>
      )}
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {meals?.length === 0 && !loading && !error && <EmptyState message="Belum ada meal dalam kategori ini." />}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {meals?.map((meal) => <MealCard key={meal.idMeal} meal={meal} />)}
      </div>
    </div>
  )
}
