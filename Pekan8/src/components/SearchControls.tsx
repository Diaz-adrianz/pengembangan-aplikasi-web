import { Search } from 'lucide-react'

interface SearchControlsProps {
  query: string
  letter: string
  sort: 'asc' | 'desc'
  onQueryChange: (value: string) => void
  onLetterChange: (value: string) => void
  onSortChange: (value: 'asc' | 'desc') => void
}

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function SearchControls({
  query, letter, sort, onQueryChange, onLetterChange, onSortChange,
}: SearchControlsProps) {
  return (
    <div className="space-y-4">
      <div className="join w-full">
        <input
          type="search"
          className="input input-bordered join-item w-full"
          placeholder="Cari meal..."
          aria-label="Cari meal"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <span className="btn join-item btn-square btn-primary"><Search size={18} /></span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          className="select select-bordered select-sm"
          aria-label="Urutkan"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as 'asc' | 'desc')}
        >
          <option value="asc">A - Z</option>
          <option value="desc">Z - A</option>
        </select>

        <div className="flex flex-wrap gap-1" aria-label="Filter huruf awal">
          <button
            type="button"
            className={`btn btn-xs ${letter === '' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onLetterChange('')}
          >
            Semua
          </button>
          {letters.map((item) => (
            <button
              key={item}
              type="button"
              className={`btn btn-xs ${letter === item ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onLetterChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
