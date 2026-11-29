import { NotebookPen } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';
import FavoriteButton from '../components/FavoriteButton';
import FavoriteNoteModal from '../components/FavoriteNoteModal';
import PageHeader from '../components/PageHeader';
import VideoEmbed from '../components/VideoEmbed';
import { useFavorites } from '../context/FavoritesContext';
import { useApiData } from '../hooks/useApiData';
import { getMealById } from '../services/meals';

export default function MealDetailPage() {
	const { id = '' } = useParams();
	const [noteOpen, setNoteOpen] = useState(false);
	const { favorites } = useFavorites();
	const { data: meal, loading, error, reload } = useApiData(() => getMealById(id), [id]);

	if (loading) return <LoadingState />;
	if (error) return <ErrorState message={error} />;
	if (!meal)
		return (
			<div className="space-y-4">
				<EmptyState message="Meal tidak ditemukan." />
				<button type="button" className="btn btn-sm" onClick={reload}>
					Coba lagi
				</button>
			</div>
		);

	const stub = { idMeal: meal.id, strMeal: meal.title, strMealThumb: meal.thumbnail };
	const savedNote = favorites[meal.id]?.note;

	return (
		<div className="space-y-6">
			<PageHeader
				title={meal.title}
				subtitle={[meal.category, meal.area].filter(Boolean).join(' · ')}
				action={
					<button type="button" className="btn btn-sm" onClick={reload}>
						Muat ulang
					</button>
				}
			/>

			<div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
				<div className="space-y-4">
					<img src={meal.thumbnail} alt={meal.title} className="w-full rounded-box" />
					<div className="flex flex-wrap gap-2">
						<FavoriteButton meal={stub} />
						{favorites[meal.id] && (
							<button type="button" className="btn btn-sm btn-ghost" onClick={() => setNoteOpen(true)}>
								<NotebookPen size={16} /> Tulis catatan
							</button>
						)}
					</div>
					{savedNote && (
						<div className="card bg-base-100">
							<div className="card-body">
								<h2 className="card-title">Catatanku</h2>
								<p>{savedNote}</p>
							</div>
						</div>
					)}
				</div>

				<div className="space-y-6">
					<section>
						<h2 className="text-xl font-bold mb-2">Bahan-bahan</h2>
						<ul className="grid list-disc ps-5 sm:grid-cols-2 gap-2">
							{meal.ingredients.map((item) => (
								<li key={item.name}>
									{item.measure} {item.name}
								</li>
							))}
						</ul>
					</section>

					<section>
						<h2 className="text-xl font-bold mb-2">Instruksi</h2>
						<p className="whitespace-pre-line leading-relaxed">{meal.instructions}</p>
					</section>

					{meal.youtube && (
						<section>
							<h2 className="text-xl font-bold mb-2">Video Tutorial</h2>
							<VideoEmbed url={meal.youtube} />
						</section>
					)}
				</div>
			</div>

			<FavoriteNoteModal open={noteOpen} meal={stub} onClose={() => setNoteOpen(false)} />
		</div>
	);
}

