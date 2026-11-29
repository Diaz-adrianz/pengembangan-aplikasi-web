export interface Category {
  idCategory: string
  strCategory: string
  strCategoryThumb: string
  strCategoryDescription: string
}

export interface Ingredient {
  strIngredient: string
  strDescription?: string | null
  strType?: string | null
}

export interface MealStub {
  idMeal: string
  strMeal: string
  strMealThumb: string
}

export interface IngredientRef {
  name: string
  measure: string
}

export interface MealDetail {
  id: string
  title: string
  thumbnail: string
  category: string
  area: string
  instructions: string
  youtube: string
  tags: string
  ingredients: IngredientRef[]
}

export type RawMeal = Record<string, string | null>

export interface FavoriteEntry {
  id: string
  meal: MealStub
  note: string
  addedAt: string
}

export type Favorites = Record<string, FavoriteEntry>
