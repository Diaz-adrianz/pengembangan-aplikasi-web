import { Link } from 'react-router-dom';

export default function IngredientChip({ name }: { name: string }) {
	return (
		<Link
			to={`/ingredients/${encodeURIComponent(name)}`}
			className="badge badge-outline badge-lg gap-1 hover:badge-accent hover:bg-accent hover:text-accent-content"
		>
			{name}
		</Link>
	);
}

