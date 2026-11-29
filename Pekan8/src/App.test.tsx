import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { FavoritesProvider } from './context/FavoritesContext'
import { FAVORITES_KEY } from './storage/favorites'

vi.mock('./services/meals', () => ({
  getCategories: vi.fn().mockResolvedValue([{
    idCategory: '1', strCategory: 'Chicken', strCategoryThumb: 't', strCategoryDescription: 'd',
  }]),
  getIngredients: vi.fn().mockResolvedValue([{ strIngredient: 'Chicken' }]),
  getMealsByCategory: vi.fn().mockResolvedValue([]),
  getMealsByIngredient: vi.fn().mockResolvedValue([]),
  getMealById: vi.fn().mockResolvedValue({
    id: '52772', title: 'Teriyaki', thumbnail: 't', category: 'Chicken', area: 'Japanese',
    instructions: 'Cook the chicken.', youtube: 'https://www.youtube.com/watch?v=abc123',
    tags: 'dinner', ingredients: [{ name: 'Chicken', measure: '200 g' }],
  }),
  searchMealsByLetter: vi.fn().mockResolvedValue([]),
}))

const renderAt = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <FavoritesProvider><App /></FavoritesProvider>
  </MemoryRouter>,
)

beforeEach(() => localStorage.clear())

describe('Meal Catalog', () => {
  it('renders hero and category link from nested home route', async () => {
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'Meal Catalog' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ingredients' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Chicken/ })).toHaveAttribute('href', '/categories/Chicken')
  })

  it('renders deep-linked meal detail and persists favorite with note', async () => {
    const user = userEvent.setup()
    renderAt('/meals/52772')
    expect(await screen.findByText('Cook the chicken.')).toBeInTheDocument()
    expect(screen.getByText(/200 g Chicken/)).toBeInTheDocument()
    expect(document.querySelector('.lty-playbtn')).not.toBeNull()

    await user.click(screen.getByRole('button', { name: /tambah favorit/i }))
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '{}')['52772']).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /catatan/i }))
    await user.type(screen.getByLabelText(/catatan/i), 'Enak sekali')
    await user.click(screen.getByRole('button', { name: /simpan catatan/i, hidden: true }))
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '{}')['52772'].note).toBe('Enak sekali')
  })
})
