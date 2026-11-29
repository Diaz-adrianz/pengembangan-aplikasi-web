import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';
import { useApiData } from '../hooks/useApiData';
import { getCategories } from '../services/meals';

export default function HomePage() {
	const { data: categories, loading, error, reload } = useApiData(() => getCategories(), []);

	return (
		<div className="space-y-12">
			<section className="hero bg-base-200 ">
				<div className="hero-content text-center">
					<div className="max-w-md">
						<h1 className="text-5xl font-bold">RESEP DAHAR</h1>
						<p className="py-6">
							Jelajahi resep dari seluruh dunia, cari berdasarkan bahan, dan simpan favoritmu bersama catatan.
						</p>
						<div className="flex gap-2 justify-center">
							{' '}
							<Link to="/meals" className="btn btn-accent">
								Cari Resep
							</Link>
							<Link to="/ingredients" className="btn ">
								Jelajahi Bahan
							</Link>
						</div>
					</div>
				</div>
			</section>

			<section>
				{loading && <LoadingState />}
				{error && <ErrorState message={error} />}
				{categories?.length === 0 && !loading && !error && <EmptyState message="Belum ada kategori." />}
				{error && (
					<button type="button" className="btn btn-sm mt-3" onClick={reload}>
						Coba lagi
					</button>
				)}
				<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
					{categories?.map((category) => (
						<CategoryCard key={category.idCategory} category={category} />
					))}
				</div>
			</section>
		</div>
	);
}

