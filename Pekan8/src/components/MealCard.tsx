import { Link } from 'react-router-dom';
import type { MealStub } from '../types';

export default function MealCard({ meal }: { meal: MealStub }) {
	return (
		<div className=" hover:shadow-2xl hover:scale-120 transition-all hover:rotate-2 hover:z-10 hover:aura-dual hover:aura group">
			<Link to={`/meals/${meal.idMeal}`} className="card bg-base-100 h-full">
				<figure className="aspect-video">
					<img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" className="object-cover" />
				</figure>
				<div className="card-body p-4">
					<h3 className="card-title text-base">{meal.strMeal}</h3>
				</div>
			</Link>
		</div>
	);
}

