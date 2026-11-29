import { Link } from 'react-router-dom';
import type { Category } from '../types';

export default function CategoryCard({ category }: { category: Category }) {
	return (
		<div className=" hover:shadow-2xl hover:scale-110 transition-all hover:rotate-2 hover:z-10 hover:aura-dual hover:aura group">
			<Link to={`/categories/${encodeURIComponent(category.strCategory)}`} className="card bg-base-100 ">
				<figure className="aspect-square">
					<img src={category.strCategoryThumb} alt="" loading="lazy" className="object-cover" />
				</figure>
				<div className="card-body p-4">
					<h3 className="card-title text-base">{category.strCategory}</h3>
					<p className="text-sm line-clamp-2">{category.strCategoryDescription}</p>
				</div>
			</Link>
		</div>
	);
}

