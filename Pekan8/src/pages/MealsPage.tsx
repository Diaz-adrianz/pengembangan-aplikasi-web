import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState'
import MealCard from '../components/MealCard'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import SearchControls from '../components/SearchControls'
import { useApiData } from '../hooks/useApiData'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { searchMealsByLetter } from '../services/meals'

const PAGE_SIZE = 12

export default function MealsPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const letter = params.get('letter') ?? ''
  const sort = params.get('sort') === 'desc' ? 'desc' : 'asc'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const debouncedQuery = useDebouncedValue(query, 300)

  const update = (key: string, value: string) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if (value) next.set(key, value)
      else next.delete(key)
      if (key !== 'page') next.delete('page')
      return next
    }, { replace: true })
  }

  const { data, loading, error, reload } = useApiData(
    () => searchMealsByLetter(letter || debouncedQuery.trim().charAt(0) || 'a'),
    [letter, debouncedQuery],
  )

  const needle = debouncedQuery.trim().toLowerCase()
  const filtered = (data ?? [])
    .filter((meal) => meal.strMeal.toLowerCase().includes(needle))
    .sort((a, b) => a.strMeal.localeCompare(b.strMeal, 'id') * (sort === 'desc' ? -1 : 1))
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div>
      <PageHeader
        title="Meals"
        subtitle="Cari resep, filter huruf awal, urutkan, dan halaman."
        action={<button type="button" className="btn btn-sm" onClick={reload}>Muat ulang</button>}
      />
      <div className="card bg-base-100 shadow-sm p-4 mb-6">
        <SearchControls
          query={query}
          letter={letter}
          sort={sort}
          onQueryChange={(value) => update('q', value)}
          onLetterChange={(value) => update('letter', value)}
          onSortChange={(value) => update('sort', value)}
        />
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {!loading && !error && visible.length === 0 && (
        <EmptyState message="Tidak ada meal yang cocok." />
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {visible.map((meal) => <MealCard key={meal.idMeal} meal={meal} />)}
      </div>
      <Pagination page={currentPage} pageCount={pageCount} onPageChange={(value) => update('page', String(value))} />
    </div>
  )
}
