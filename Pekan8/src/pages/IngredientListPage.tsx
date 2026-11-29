import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState'
import IngredientChip from '../components/IngredientChip'
import PageHeader from '../components/PageHeader'
import { useApiData } from '../hooks/useApiData'
import { getIngredients } from '../services/meals'

export default function IngredientListPage() {
  const { data: ingredients, loading, error, reload } = useApiData(() => getIngredients(), [])

  return (
    <div>
      <PageHeader
        title="Ingredients"
        subtitle="Pilih bahan untuk melihat resep yang memakainya."
        action={<button type="button" className="btn btn-sm" onClick={reload}>Muat ulang</button>}
      />
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {ingredients?.length === 0 && !loading && !error && <EmptyState message="Belum ada bahan." />}
      <div className="flex flex-wrap gap-2">
        {ingredients?.map((item) => <IngredientChip key={item.strIngredient} name={item.strIngredient} />)}
      </div>
    </div>
  )
}
