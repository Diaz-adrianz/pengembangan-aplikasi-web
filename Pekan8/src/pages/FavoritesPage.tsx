import MealCard from '../components/MealCard';
import PageHeader from '../components/PageHeader';
import { useFavorites } from '../context/FavoritesContext';
import { formatSavedAt } from '../lib/format';

export default function FavoritesPage() {
	const { favorites } = useFavorites();
	const saved = Object.values(favorites);

	return (
		<div>
			<PageHeader title={'Favorit'} subtitle="Lihat kembali resep yang kamu sukai" />

			<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
				{saved.map((entry) => (
					<div key={entry.id} className="space-y-1">
						<MealCard meal={entry.meal} />
						<div className="p-2">
							<p className="text-sm text-base-content/60">Disimpan {formatSavedAt(entry.addedAt)}</p>
							{entry.note && <p className="text-sm italic">“{entry.note}”</p>}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

