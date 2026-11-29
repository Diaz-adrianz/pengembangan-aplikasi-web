import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../lib/api'
import {
  getCategories, getIngredients, getMealById,
  getMealsByCategory, getMealsByIngredient, searchMealsByLetter,
} from './meals'

vi.mock('../lib/api', () => ({ api: { get: vi.fn() } }))
const get = vi.mocked(api.get)

beforeEach(() => get.mockReset())

describe('meal services', () => {
  it('normalizes null categories to []', async () => {
    get.mockResolvedValueOnce({ data: { categories: null } })
    await expect(getCategories()).resolves.toEqual([])
  })

  it('encodes category names in filter.php?c=', async () => {
    get.mockResolvedValueOnce({ data: { meals: [{ idMeal: '1', strMeal: 'Kebab', strMealThumb: 'x' }] } })
    await getMealsByCategory('Chicken & Beef')
    expect(get).toHaveBeenCalledWith('/filter.php?c=Chicken%20%26%20Beef')
  })

  it('encodes ingredient names in filter.php?i=', async () => {
    get.mockResolvedValueOnce({ data: { meals: null } })
    await expect(getMealsByIngredient('Chicken Breast')).resolves.toEqual([])
    expect(get).toHaveBeenCalledWith('/filter.php?i=Chicken%20Breast')
  })

  it('maps meal detail ingredients and returns null when missing', async () => {
    get.mockResolvedValueOnce({ data: { meals: [{
      idMeal: '52772', strMeal: 'Teriyaki', strMealThumb: 'thumb',
      strCategory: 'Chicken', strArea: 'Japanese', strInstructions: 'Cook it.',
      strYoutube: 'https://www.youtube.com/watch?v=abc', strTags: 'dinner',
      strIngredient1: 'Chicken', strMeasure1: '200 g', strIngredient2: null, strMeasure2: '',
    }] } })
    const detail = await getMealById('52772')
    expect(detail).toMatchObject({ id: '52772', title: 'Teriyaki', instructions: 'Cook it.' })
    expect(detail?.ingredients).toEqual([{ name: 'Chicken', measure: '200 g' }])

    get.mockResolvedValueOnce({ data: { meals: null } })
    await expect(getMealById('nope')).resolves.toBeNull()
  })

  it('calls search.php?f with one letter and uses first-letter fallback', async () => {
    get.mockResolvedValueOnce({ data: { meals: null } })
    await expect(searchMealsByLetter('a')).resolves.toEqual([])
    expect(get).toHaveBeenCalledWith('/search.php?f=a')
  })

  it('returns ingredients list', async () => {
    get.mockResolvedValueOnce({ data: { meals: [{ strIngredient: 'Chicken' }] } })
    await expect(getIngredients()).resolves.toEqual([{ strIngredient: 'Chicken' }])
    expect(get).toHaveBeenCalledWith('/list.php?i=list')
  })
})
