import { api } from '../lib/api'
import type { Category, Ingredient, MealDetail, MealStub, RawMeal } from '../types'

const asArray = <T>(value: T[] | null | undefined): T[] =>
  Array.isArray(value) ? value : []

const toStub = (meal: RawMeal): MealStub => ({
  idMeal: meal.idMeal ?? '',
  strMeal: meal.strMeal ?? '',
  strMealThumb: meal.strMealThumb ?? '',
})

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<{ categories?: Category[] | null }>('/categories.php')
  return asArray(data.categories)
}

export async function getIngredients(): Promise<Ingredient[]> {
  const { data } = await api.get<{ meals?: Ingredient[] | null }>('/list.php?i=list')
  return asArray(data.meals).filter((item) => Boolean(item.strIngredient))
}

export async function getMealsByCategory(name: string): Promise<MealStub[]> {
  const { data } = await api.get<{ meals?: RawMeal[] | null }>(
    `/filter.php?c=${encodeURIComponent(name)}`,
  )
  return asArray(data.meals).map(toStub)
}

export async function getMealsByIngredient(name: string): Promise<MealStub[]> {
  const { data } = await api.get<{ meals?: RawMeal[] | null }>(
    `/filter.php?i=${encodeURIComponent(name)}`,
  )
  return asArray(data.meals).map(toStub)
}

export async function getMealById(id: string): Promise<MealDetail | null> {
  const { data } = await api.get<{ meals?: RawMeal[] | null }>(
    `/lookup.php?i=${encodeURIComponent(id)}`,
  )
  const meal = asArray(data.meals)[0]
  if (!meal) return null

  const ingredients = Array.from({ length: 20 }, (_, i) => {
    const name = meal[`strIngredient${i + 1}`]?.trim() ?? ''
    const measure = meal[`strMeasure${i + 1}`]?.trim() ?? ''
    return name ? { name, measure } : null
  }).filter((item): item is { name: string; measure: string } => item !== null)

  return {
    id: meal.idMeal ?? '',
    title: meal.strMeal ?? '',
    thumbnail: meal.strMealThumb ?? '',
    category: meal.strCategory ?? '',
    area: meal.strArea ?? '',
    instructions: meal.strInstructions ?? '',
    youtube: meal.strYoutube ?? '',
    tags: meal.strTags ?? '',
    ingredients,
  }
}

export async function searchMealsByLetter(letter: string): Promise<MealStub[]> {
  const first = letter.slice(0, 1).toLowerCase()
  const { data } = await api.get<{ meals?: RawMeal[] | null }>(`/search.php?f=${first}`)
  return asArray(data.meals).map(toStub)
}
