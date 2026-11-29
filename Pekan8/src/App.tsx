import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import CategoryPage from './pages/CategoryPage';
import HomePage from './pages/HomePage';
import IngredientDetailPage from './pages/IngredientDetailPage';
import IngredientListPage from './pages/IngredientListPage';
import MealDetailPage from './pages/MealDetailPage';
import MealsPage from './pages/MealsPage';
import NotFoundPage from './pages/NotFoundPage';
import FavoritesPage from './pages/FavoritesPage';

export default function App() {
	return (
		<Routes>
			<Route element={<AppLayout />}>
				<Route index element={<HomePage />} />
				<Route path="categories/:name" element={<CategoryPage />} />
				<Route path="meals" element={<MealsPage />} />
				<Route path="meals/:id" element={<MealDetailPage />} />
				<Route path="ingredients" element={<IngredientListPage />} />
				<Route path="ingredients/:name" element={<IngredientDetailPage />} />
				<Route path="favorites" element={<FavoritesPage />} />
				<Route path="*" element={<NotFoundPage />} />
			</Route>
		</Routes>
	);
}

