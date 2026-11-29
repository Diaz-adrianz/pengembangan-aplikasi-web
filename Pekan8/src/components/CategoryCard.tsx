import { Link } from 'react-router-dom'
import type { Category } from '../types'

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/categories/${encodeURIComponent(category.strCategory)}`}
      className="card bg-base-100 shadow-sm hover:shadow-md"
    >
      <figure className="aspect-square">
        <img src={category.strCategoryThumb} alt="" loading="lazy" className="object-cover" />
      </figure>
      <div className="card-body p-4">
        <h3 className="card-title text-base">{category.strCategory}</h3>
        <p className="text-sm line-clamp-2">{category.strCategoryDescription}</p>
      </div>
    </Link>
  )
}
