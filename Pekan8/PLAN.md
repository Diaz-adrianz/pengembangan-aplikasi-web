# Meal Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a multi-route React meal catalog backed by TheMealDB, with search/filter/sort/pagination and localStorage favorites with notes.

**Architecture:** Vite + React Router nested under one `AppLayout`; Axios calls isolated in `services/`; server state handled by `useApiData`, global favorites by Context API persisted to localStorage; URL state (`?q=&letter=&sort=&page=`) drives the Meals page. Formik + Yup power the note modal on meal detail.

**Tech Stack:** React 19, TypeScript, Vite, React Router, Axios, daisyUI + Tailwind 4, Formik, Yup, date-fns, react-lite-youtube-embed, lucide-react, Vitest + React Testing Library.

**Spec:** `Pekan8/DOCS.md`; API reference `Pekan8/API-REFERENCE.md`

## Global Constraints

- "Menggunakan React Router dengan ketentuan: memiliki minimal 3 halaman, menggunakan client-side routing, menggunakan dynamic route, menggunakan nested route, memiliki navigasi antarmenu tanpa reload halaman penuh."
- "Terapkan beberapa jenis state: Local State, Global State: Menggunakan Context API, Server State, URL State, Form State."
- "Mengambil data dari public API menggunakan fetch atau Axios." Base URL: `https://www.themealdb.com/api/json/v1/1`.
- "Menampilkan indikator loading saat mengambil data. Menampilkan pesan error jika pengambilan data gagal. Menampilkan pesan ketika data kosong (empty state). Memisahkan kode pemanggilan API ke dalam folder services."
- "Search, Filter, Sorting, Pagination, Detail" semua wajib ada.
- "Membuat minimal satu formulir interaktif. Menggunakan controlled components. Melakukan validasi input... Formulir dapat digunakan untuk menambahkan catatan atau data lokal."
- "Minimal 5 reusable components. Minimal 1 custom hook. Folder terpisah untuk components, pages, hooks, services, dan context."
- User constraints: daisyUI, Formik, Yup, date-fns, Axios, react-lite-youtube-embed, react-router-dom, lucide-react; theme "Meal Catalog"; favorite-with-note in localStorage; plan output at `Pekan8/PLAN.md`.
- Deployed at `/pekan8/` on the personal site; app display name `Meal Catalog`; student identity `Diaz Adriansyah / 1247050083`.

## Review Focus

- Deep-link refresh at `/pekan8/meals/52772` — a reasonable person expects the meal page, not nginx 404. Pinned in Task 13: `nginx.conf` contains `try_files $uri /index.html;` and `curl <preview>/pekan8/meals/52772` returns 200.
- Corrupt or stale localStorage favorites — a reasonable person expects the app to open with no favorites, not crash. Pinned in Task 5: `loadFavorites` returns `{}` for malformed JSON and for entries without `idMeal`.
- Missing/malformed YouTube URL — a reasonable person expects no broken video box. Pinned in Task 4: `getYouTubeId` returns `null` for `''` and non-YouTube strings; Task 11 asserts `VideoEmbed` renders no `lite-youtube` element when id is `null`.
- Search text with regex/URL-special characters (e.g. `c++`, `?q=a&b`) — a reasonable person expects a safe encoded request and no thrown error. Pinned in Task 10: URL `?q=c++` keeps the literal query in the input and service is called with `search.php?f=c`.
- Stale async response after fast navigation/filter change — a reasonable person expects only the latest result. Pinned in Task 3: `useApiData` ignores resolution from a superseded fetch; test resolves old promise after new one and asserts latest data.

---

## File Structure

```
Pekan8/
  PLAN.md                         # this plan
  index.html                      # lang=id, title Meal Catalog
  vite.config.ts                  # react + tailwind plugins, base /pekan8/, vitest config
  Dockerfile                      # build + nginx SPA fallback
  nginx.conf                      # try_files $uri /index.html;
  src/
    main.tsx                      # BrowserRouter basename /pekan8/, FavoritesProvider
    App.tsx                       # nested routes under AppLayout
    index.css                     # tailwind + daisyUI
    types.ts                      # Category, Ingredient, MealStub, MealDetail, FavoriteEntry
    lib/
      api.ts                      # axios instance
      youtube.ts                  # getYouTubeId
      format.ts                   # formatSavedAt (date-fns, locale id)
    services/
      meals.ts                    # all TheMealDB calls, null -> []
    hooks/
      useApiData.ts               # data/loading/error/reload
      useDebouncedValue.ts        # debounce URL-driven search input
    context/
      FavoritesContext.tsx        # Context API + provider + useFavorites
    storage/
      favorites.ts                # localStorage read/write/pure updates
    validation.ts                 # noteSchema (Yup)
    components/
      AppLayout.tsx               # navbar, mobile menu local state, Outlet, footer
      PageHeader.tsx
      AsyncState.tsx              # LoadingState, ErrorState, EmptyState
      MealCard.tsx
      CategoryCard.tsx
      IngredientChip.tsx
      SearchControls.tsx
      Pagination.tsx
      FavoriteButton.tsx
      FavoriteNoteModal.tsx       # Formik + Yup
      VideoEmbed.tsx              # react-lite-youtube-embed
    pages/
      HomePage.tsx
      CategoryPage.tsx
      MealsPage.tsx
      IngredientListPage.tsx
      IngredientDetailPage.tsx
      MealDetailPage.tsx
      NotFoundPage.tsx
    test/setup.ts
```

---

### Task 1: Scaffold, dependencies, Axios client, test harness

**Files:**
- Modify: `Pekan8/package.json`, `Pekan8/vite.config.ts`, `Pekan8/index.html`, `Pekan8/src/main.tsx`, `Pekan8/src/index.css`
- Create: `Pekan8/src/lib/api.ts`, `Pekan8/src/test/setup.ts`, `Pekan8/src/lib/api.test.ts`
- Delete: `Pekan8/src/App.css`, `Pekan8/src/assets/*`, `Pekan8/public/icons.svg`

**Interfaces:**
- Consumes: none.
- Produces: `api` (AxiosInstance) with `baseURL = 'https://www.themealdb.com/api/json/v1/1'` and `timeout = 10000`; npm scripts `dev`, `build`, `lint`, `test` (`vitest run`); Vite `base: '/pekan8/'`.

- [ ] **Step 1: Install runtime and dev dependencies**

Run:
```bash
cd Pekan8
npm i axios formik yup date-fns react-router-dom react-lite-youtube-embed lucide-react
npm i -D tailwindcss @tailwindcss/vite daisyui vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```
Expected: install exits 0; `package.json` lists all named packages.

- [ ] **Step 2: Write the failing test**

`src/lib/api.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { api } from './api'

describe('api client', () => {
  it('targets TheMealDB v1 JSON endpoint', () => {
    expect(api.defaults.baseURL).toBe('https://www.themealdb.com/api/json/v1/1')
    expect(api.defaults.timeout).toBe(10000)
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/lib/api.test.ts`
Expected: FAIL, cannot resolve `./api`.

- [ ] **Step 4: Configure Vite, Tailwind, daisyUI, and test harness**

`vite.config.ts`: use `defineConfig` from `vitest/config`, plugins `[react(), tailwindcss()]`, `base: '/pekan8/'`, `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`.
`src/test/setup.ts`: `import '@testing-library/jest-dom/vitest'`.
`src/index.css`: `@import "tailwindcss"; @plugin "daisyui" { themes: light --default, dark --prefersdark; }`.
`index.html`: `lang="id"`, `<title>Meal Catalog · Pekan 8</title>`.
`package.json`: add `"test": "vitest run"`.

- [ ] **Step 5: Implement `src/lib/api.ts`**

```ts
import axios from 'axios'
export const api = axios.create({
  baseURL: 'https://www.themealdb.com/api/json/v1/1',
  timeout: 10000,
})
```

- [ ] **Step 6: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/lib/api.test.ts`
Expected: PASS, 1 test.

- [ ] **Step 7: Commit**

```bash
git add Pekan8/package.json Pekan8/package-lock.json Pekan8/vite.config.ts Pekan8/index.html Pekan8/src Pekan8/public
git commit -m "chore(pekan8): scaffold Vite, daisyUI, Axios and Vitest"
```

---

### Task 2: Types and API services

**Files:**
- Create: `Pekan8/src/types.ts`, `Pekan8/src/services/meals.ts`, `Pekan8/src/services/meals.test.ts`

**Interfaces:**
- Consumes: `api` from Task 1.
- Produces: `Category`, `Ingredient`, `MealStub`, `MealDetail`, `IngredientRef`; functions `getCategories(): Promise<Category[]>`, `getIngredients(): Promise<Ingredient[]>`, `getMealsByCategory(name: string): Promise<MealStub[]>`, `getMealsByIngredient(name: string): Promise<MealStub[]>`, `getMealById(id: string): Promise<MealDetail | null>`, `searchMealsByLetter(letter: string): Promise<MealStub[]>`.

- [ ] **Step 1: Write the failing tests**

`src/services/meals.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/services/meals.test.ts`
Expected: FAIL, cannot resolve `./meals`.

- [ ] **Step 3: Define types in `src/types.ts`**

```ts
export interface Category { idCategory: string; strCategory: string; strCategoryThumb: string; strCategoryDescription: string }
export interface Ingredient { strIngredient: string; strDescription?: string | null; strType?: string | null }
export interface MealStub { idMeal: string; strMeal: string; strMealThumb: string }
export interface IngredientRef { name: string; measure: string }
export interface MealDetail extends MealStub {
  category: string; area: string; instructions: string; youtube: string; tags: string; ingredients: IngredientRef[]
}
```
Raw API record uses `[key: string]: string | null`.

- [ ] **Step 4: Implement `src/services/meals.ts`**

Use `api.get` with exact paths from tests. Normalize `null`/non-array to `[]`. `getMealById` reads `meals?.[0]`, maps flat `strIngredient1..20`/`strMeasure1..20` into `ingredients` (skip empty names), returns `null` if absent. `searchMealsByLetter` passes `letter.slice(0, 1).toLowerCase()` to `/search.php?f=`.

- [ ] **Step 5: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/services/meals.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add Pekan8/src/types.ts Pekan8/src/services
git commit -m "feat(pekan8): add typed MealDB services"
```

---

### Task 3: Custom hooks for server state and debounce

**Files:**
- Create: `Pekan8/src/hooks/useApiData.ts`, `Pekan8/src/hooks/useDebouncedValue.ts`, `Pekan8/src/hooks/hooks.test.tsx`

**Interfaces:**
- Consumes: none from services (tests pass a mock fetcher).
- Produces: `useApiData<T>(fetcher: () => Promise<T>, deps: unknown[]): { data: T | null; loading: boolean; error: string | null; reload: () => void }`; `useDebouncedValue<T>(value: T, delay?: number): T`.

- [ ] **Step 1: Write the failing tests**

`src/hooks/hooks.test.tsx`:
```ts
import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useApiData } from './useApiData'
import { useDebouncedValue } from './useDebouncedValue'

describe('useApiData', () => {
  it('reports loading then data', async () => {
    const fetcher = vi.fn().mockResolvedValue(['a'])
    const { result } = renderHook(() => useApiData(fetcher, []))
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.data).toEqual(['a']))
    expect(result.current.loading).toBe(false)
  })

  it('reports an error message', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('Network down'))
    const { result } = renderHook(() => useApiData(fetcher, []))
    await waitFor(() => expect(result.current.error).toBe('Network down'))
  })

  it('ignores superseded responses', async () => {
    let resolveOld!: (v: string[]) => void
    const old = new Promise<string[]>((r) => { resolveOld = r })
    const fetcher = vi.fn()
      .mockReturnValueOnce(old)
      .mockResolvedValueOnce(['new'])
    const { result, rerender } = renderHook(({ key }) => useApiData(fetcher, [key]), {
      initialProps: { key: 'old' },
    })
    rerender({ key: 'new' })
    await waitFor(() => expect(result.current.data).toEqual(['new']))
    act(() => resolveOld(['stale']))
    await act(async () => {})
    expect(result.current.data).toEqual(['new'])
  })
})

describe('useDebouncedValue', () => {
  it('delays updates', async () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), {
      initialProps: { v: 'a' },
    })
    rerender({ v: 'ab' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('ab')
    vi.useRealTimers()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/hooks/hooks.test.tsx`
Expected: FAIL, cannot resolve hooks.

- [ ] **Step 3: Implement hooks**

`useDebouncedValue`: `useState(value)` + `useEffect` with `setTimeout(..., delay)` and clear on cleanup.
`useApiData`: `useState` for `data/loading/error`, `useEffect` keyed on `deps` with a `cancelled` flag and `reload` counter; on resolve, update only if not cancelled; message from `error instanceof Error ? error.message : 'Gagal memuat data.'`. Add one `// eslint-disable-next-line react-hooks/exhaustive-deps` for the spread `deps` if required.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/hooks/hooks.test.tsx`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/hooks
git commit -m "feat(pekan8): add useApiData and useDebouncedValue hooks"
```

---

### Task 4: YouTube, date, and note validation utilities

**Files:**
- Create: `Pekan8/src/lib/youtube.ts`, `Pekan8/src/lib/format.ts`, `Pekan8/src/validation.ts`, `Pekan8/src/lib/utils.test.ts`

**Interfaces:**
- Consumes: `date-fns`, Yup.
- Produces: `getYouTubeId(url: string): string | null`; `formatSavedAt(iso: string): string`; `noteSchema` for `{ note: string }`.

- [ ] **Step 1: Write the failing tests**

`src/lib/utils.test.ts`:
```ts
import { describe, expect, it, vi } from 'vitest'
import { formatSavedAt } from './format'
import { getYouTubeId } from './youtube'
import { noteSchema } from '../validation'

describe('getYouTubeId', () => {
  it('extracts watch, short, and embed ids', () => {
    expect(getYouTubeId('https://www.youtube.com/watch?v=abc123')).toBe('abc123')
    expect(getYouTubeId('https://youtu.be/abc123')).toBe('abc123')
    expect(getYouTubeId('https://www.youtube.com/embed/abc123')).toBe('abc123')
  })
  it('returns null for missing or non-YouTube URLs', () => {
    expect(getYouTubeId('')).toBeNull()
    expect(getYouTubeId('https://example.com/video')).toBeNull()
  })
})

describe('formatSavedAt', () => {
  it('formats relative time in Indonesian', () => {
    vi.setSystemTime(new Date('2026-11-29T12:00:00Z'))
    expect(formatSavedAt('2026-11-27T12:00:00Z')).toBe('2 hari yang lalu')
    vi.useRealTimers()
  })
})

describe('noteSchema', () => {
  it('rejects empty, short, and overlong notes', async () => {
    await expect(noteSchema.isValid({ note: '' })).resolves.toBe(false)
    await expect(noteSchema.isValid({ note: 'ab' })).resolves.toBe(false)
    await expect(noteSchema.isValid({ note: 'x'.repeat(201) })).resolves.toBe(false)
  })
  it('accepts trimmed 3-200 character notes', async () => {
    await expect(noteSchema.isValid({ note: '  Enak  ' })).resolves.toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/lib/utils.test.ts`
Expected: FAIL, cannot resolve utils.

- [ ] **Step 3: Implement utilities**

`getYouTubeId`: parse with `new URL`, accept hosts `youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`; read `v`, path segment after `/embed/` or `/shorts/`; return `null` on parse failure or invalid-looking id.
`formatSavedAt`: `formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: id })` with `id` from `date-fns/locale`.
`validation.ts`: `noteSchema = yup.object({ note: yup.string().trim().min(3, 'Catatan minimal 3 karakter.').max(200, 'Catatan maksimal 200 karakter.').required('Catatan wajib diisi.') })`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/lib/utils.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/lib/youtube.ts Pekan8/src/lib/format.ts Pekan8/src/validation.ts Pekan8/src/lib/utils.test.ts
git commit -m "feat(pekan8): add youtube, date and note validation helpers"
```

---

### Task 5: Favorites storage and Context API

**Files:**
- Create: `Pekan8/src/storage/favorites.ts`, `Pekan8/src/context/FavoritesContext.tsx`, `Pekan8/src/storage/favorites.test.tsx`

**Interfaces:**
- Consumes: `MealStub` from Task 2, `formatSavedAt` from Task 4.
- Produces: `FavoriteEntry { id: string; meal: MealStub; note: string; addedAt: string }`, `Favorites = Record<string, FavoriteEntry>`; `loadFavorites(): Favorites`, `saveFavorites(data: Favorites): void`, `upsertFavorite(current: Favorites, meal: MealStub, note: string, now?: Date): Favorites`, `removeFavorite(current: Favorites, id: string): Favorites`; `FavoritesProvider`, `useFavorites(): { favorites: Favorites; isFavorite(id: string): boolean; upsert(meal: MealStub, note: string): void; remove(id: string): void }`. Storage key `meal-catalog.favorites.v1`.

- [ ] **Step 1: Write the failing tests**

`src/storage/favorites.test.tsx`:
```ts
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { FavoritesProvider, useFavorites } from '../context/FavoritesContext'
import { loadFavorites, removeFavorite, upsertFavorite } from './favorites'

const meal = { idMeal: '52772', strMeal: 'Teriyaki', strMealThumb: 'thumb' }
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <FavoritesProvider>{children}</FavoritesProvider>
)

beforeEach(() => localStorage.clear())

describe('favorites storage', () => {
  it('returns {} for malformed JSON and stale entries', () => {
    localStorage.setItem('meal-catalog.favorites.v1', '{bad')
    expect(loadFavorites()).toEqual({})
    localStorage.setItem('meal-catalog.favorites.v1', JSON.stringify({ x: { note: 'hi' } }))
    expect(loadFavorites()).toEqual({})
  })

  it('upserts and removes by meal id', () => {
    const one = upsertFavorite({}, meal, 'Enak', new Date('2026-11-29T00:00:00Z'))
    expect(one['52772'].note).toBe('Enak')
    expect(removeFavorite(one, '52772')).toEqual({})
  })
})

describe('FavoritesProvider', () => {
  it('persists upsert and remove through context', () => {
    const { result } = renderHook(() => useFavorites(), { wrapper })
    act(() => result.current.upsert(meal, 'Catatan penting'))
    expect(result.current.isFavorite('52772')).toBe(true)
    expect(loadFavorites()['52772'].note).toBe('Catatan penting')
    act(() => result.current.remove('52772'))
    expect(result.current.isFavorite('52772')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/storage/favorites.test.tsx`
Expected: FAIL, cannot resolve favorites/context.

- [ ] **Step 3: Implement storage and context**

`loadFavorites` parses JSON in try/catch, keeps only entries whose `id` matches key and whose `meal.idMeal` is a non-empty string. `saveFavorites` writes JSON. `upsertFavorite` uses `now.toISOString()` for `addedAt`. `FavoritesProvider` initializes from `loadFavorites()`, persists in `useEffect` on every change, exposes memoized callbacks via `useMemo`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/storage/favorites.test.tsx`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/storage Pekan8/src/context
git commit -m "feat(pekan8): persist favorites with notes via Context API"
```

---

### Task 6: Layout and display components

**Files:**
- Create: `Pekan8/src/components/AppLayout.tsx`, `PageHeader.tsx`, `AsyncState.tsx`, `MealCard.tsx`, `CategoryCard.tsx`, `src/components/components.test.tsx`

**Interfaces:**
- Consumes: `MealStub`, `Category` from Task 2; React Router.
- Produces: `AppLayout` (renders `<Outlet />`, nav links `/`, `/meals`, `/ingredients`, footer with `Diaz Adriansyah · 1247050083`); `PageHeader({ title, subtitle?, action? })`; `LoadingState`, `ErrorState({ message })`, `EmptyState({ message })`; `MealCard({ meal })` linking to `/meals/:idMeal`; `CategoryCard({ category })` linking to `/categories/:strCategory`.

- [ ] **Step 1: Write the failing tests**

`src/components/components.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { CategoryCard, EmptyState, ErrorState, LoadingState, MealCard, PageHeader } from './display'

const meal = { idMeal: '52772', strMeal: 'Teriyaki', strMealThumb: 'thumb' }
const category = { idCategory: '1', strCategory: 'Chicken', strCategoryThumb: 't', strCategoryDescription: 'd' }

describe('display components', () => {
  it('renders page header, states and cards', () => {
    render(<MemoryRouter><PageHeader title="Meals" /><LoadingState /><ErrorState message="Network down" /><EmptyState message="Kosong" /><MealCard meal={meal} /><CategoryCard category={category} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Meals' })).toBeInTheDocument()
    expect(screen.getByText(/memuat/i)).toBeInTheDocument()
    expect(screen.getByText('Network down')).toBeInTheDocument()
    expect(screen.getByText('Kosong')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Teriyaki/ })).toHaveAttribute('href', '/meals/52772')
    expect(screen.getByRole('link', { name: /Chicken/ })).toHaveAttribute('href', '/categories/Chicken')
  })
})
```
(Implement all six components in `src/components/display.tsx`? No — create separate files as listed and re-export them from `src/components/display.ts` so the test imports one module.)

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/components/components.test.tsx`
Expected: FAIL, cannot resolve `./display`.

- [ ] **Step 3: Implement components**

Use daisyUI classes (`card`, `badge`, `btn`, `skeleton`, `alert`). `MealCard` and `CategoryCard` use `<Link>` with `encodeURIComponent` only where needed; exact hrefs above. `LoadingState` text must contain `Memuat`. `display.ts` only re-exports.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/components/components.test.tsx`
Expected: PASS, 1 test.

- [ ] **Step 5: Add mobile menu local state test to `AppLayout`**

Append to same test file:
```tsx
it('toggles the mobile menu with local state', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><AppLayout /></MemoryRouter>)
  const button = screen.getByRole('button', { name: /menu/i })
  expect(screen.queryByRole('link', { name: 'Ingredients' })).not.toBeInTheDocument()
  await user.click(button)
  expect(screen.getByRole('link', { name: 'Ingredients' })).toBeInTheDocument()
})
```
Implement `AppLayout` with a `useState(false)` menu toggle; desktop nav always visible, mobile nav rendered only when open. `AppLayout` lazy-loads child via `<Outlet />`.

- [ ] **Step 6: Run test to verify it fails, then implement, then pass**

Run before implementation: `cd Pekan8 && npx vitest run src/components/components.test.tsx`
Expected: FAIL, cannot resolve `./AppLayout`.
Implement `AppLayout.tsx`; re-export from `display.ts`.
Run again: expected PASS, 2 tests.

- [ ] **Step 7: Commit**

```bash
git add Pekan8/src/components
git commit -m "feat(pekan8): add layout and reusable display components"
```

---

### Task 7: Controls, pagination, favorite button, video embed

**Files:**
- Create: `Pekan8/src/components/SearchControls.tsx`, `Pagination.tsx`, `IngredientChip.tsx`, `FavoriteButton.tsx`, `VideoEmbed.tsx`, `src/components/controls.test.tsx`

**Interfaces:**
- Consumes: `getYouTubeId` from Task 4, `useFavorites` from Task 5.
- Produces: `SearchControls({ query, letter, sort, onQueryChange, onLetterChange, onSortChange })` with `sort: 'asc' | 'desc'`; `Pagination({ page, pageCount, onPageChange })`; `IngredientChip({ name })` linking to `/ingredients/:name`; `FavoriteButton({ meal })`; `VideoEmbed({ url })`.

- [ ] **Step 1: Write the failing tests**

`src/components/controls.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { FavoritesProvider } from '../context/FavoritesContext'
import { FavoriteButton, IngredientChip, Pagination, SearchControls, VideoEmbed } from './controls'

const meal = { idMeal: '52772', strMeal: 'Teriyaki', strMealThumb: 'thumb' }

describe('controls', () => {
  it('emits query, letter, and sort changes', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn(), onLetterChange = vi.fn(), onSortChange = vi.fn()
    render(<SearchControls query="" letter="" sort="asc" onQueryChange={onQueryChange} onLetterChange={onLetterChange} onSortChange={onSortChange} />)
    await user.type(screen.getByRole('searchbox'), 'a')
    expect(onQueryChange).toHaveBeenCalledWith('a')
    await user.selectOptions(screen.getByRole('combobox'), 'desc')
    expect(onSortChange).toHaveBeenCalledWith('desc')
    await user.click(screen.getByRole('button', { name: 'B' }))
    expect(onLetterChange).toHaveBeenCalledWith('B')
  })

  it('paginates', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />)
    await user.click(screen.getByRole('button', { name: '2' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('links ingredient chips and toggles favorites', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><FavoritesProvider><IngredientChip name="Chicken Breast" /><FavoriteButton meal={meal} /></FavoritesProvider></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Chicken Breast/ })).toHaveAttribute('href', '/ingredients/Chicken%20Breast')
    await user.click(screen.getByRole('button', { name: /favorit/i }))
    expect(screen.getByRole('button', { name: /favorit/i })).toHaveAttribute('aria-pressed', 'true')
  })

  it('skips broken youtube ids', () => {
    const { container } = render(<VideoEmbed url="https://example.com/no" />)
    expect(container.querySelector('lite-youtube')).toBeNull()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/components/controls.test.tsx`
Expected: FAIL, cannot resolve `./controls`.

- [ ] **Step 3: Implement components**

`SearchControls`: controlled `<input type="search">`, `<select>` with `asc`/`desc`, buttons for `A`–`Z` plus `Semua` (empty). `Pagination`: previous/next disabled at edges and numbered buttons. `IngredientChip`: `<Link to={`/ingredients/${encodeURIComponent(name)}`}>`. `FavoriteButton`: calls `isFavorite`, `upsert(meal, '')` / `remove`, `aria-pressed`. `VideoEmbed`: if `getYouTubeId(url)` is null render nothing; else render `LiteYouTubeEmbed` from `react-lite-youtube-embed`. `controls.ts` re-exports.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/components/controls.test.tsx`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/components
git commit -m "feat(pekan8): add search, pagination, favorite and video controls"
```

---

### Task 8: Home page — hero, categories, favorites

**Files:**
- Create: `Pekan8/src/pages/HomePage.tsx`, `Pekan8/src/pages/HomePage.test.tsx`

**Interfaces:**
- Consumes: `getCategories` from Task 2, `useApiData` from Task 3, `CategoryCard` from Task 6, `useFavorites` from Task 5, `formatSavedAt` from Task 4, `MealCard` from Task 6.
- Produces: default `HomePage`.

- [ ] **Step 1: Write the failing tests**

`src/pages/HomePage.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FavoritesProvider } from '../context/FavoritesContext'
import { getCategories } from '../services/meals'
import HomePage from './HomePage'

vi.mock('../services/meals', () => ({ getCategories: vi.fn() }))
const mockGetCategories = vi.mocked(getCategories)
const category = { idCategory: '1', strCategory: 'Chicken', strCategoryThumb: 't', strCategoryDescription: 'd' }

beforeEach(() => localStorage.clear())

describe('HomePage', () => {
  it('renders hero and categories', async () => {
    mockGetCategories.mockResolvedValueOnce([category])
    render(<MemoryRouter><FavoritesProvider><HomePage /></FavoritesProvider></MemoryRouter>)
    expect(screen.getByRole('heading', { name: /Meal Catalog/i })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Chicken/ })).toHaveAttribute('href', '/categories/Chicken')
  })

  it('renders empty state and error state', async () => {
    mockGetCategories.mockResolvedValueOnce([])
    const { unmount } = render(<MemoryRouter><FavoritesProvider><HomePage /></FavoritesProvider></MemoryRouter>)
    expect(await screen.findByText(/belum ada kategori/i)).toBeInTheDocument()
    unmount()
    mockGetCategories.mockRejectedValueOnce(new Error('API mati'))
    render(<MemoryRouter><FavoritesProvider><HomePage /></FavoritesProvider></MemoryRouter>)
    expect(await screen.findByText('API mati')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/pages/HomePage.test.tsx`
Expected: FAIL, cannot resolve `./HomePage`.

- [ ] **Step 3: Implement `HomePage`**

Hero with daisyUI `hero`/`btn`, heading `Meal Catalog`. Load categories via `useApiData(() => getCategories(), [])`; render `LoadingState`, `ErrorState`, `EmptyState` with exact text `Belum ada kategori.`, else grid of `CategoryCard`. Below, favorites section maps `Object.values(favorites)` to `MealCard` and shows `formatSavedAt(entry.addedAt)`; hide section when empty using conditional rendering.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/pages/HomePage.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/pages/HomePage.tsx Pekan8/src/pages/HomePage.test.tsx
git commit -m "feat(pekan8): build home page with categories and favorites"
```

---

### Task 9: Category detail page (dynamic route)

**Files:**
- Create: `Pekan8/src/pages/CategoryPage.tsx`, `Pekan8/src/pages/CategoryPage.test.tsx`

**Interfaces:**
- Consumes: `useParams`, `getMealsByCategory`, `useApiData`, `PageHeader`, `MealCard`, state components.
- Produces: default `CategoryPage`; route path `categories/:name`.

- [ ] **Step 1: Write the failing test**

`src/pages/CategoryPage.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMealsByCategory } from '../services/meals'
import CategoryPage from './CategoryPage'

vi.mock('../services/meals', () => ({ getMealsByCategory: vi.fn() }))
const mock = vi.mocked(getMealsByCategory)
const renderAt = (path: string) => render(
  <MemoryRouter initialEntries={[path]}><Routes><Route path="/categories/:name" element={<CategoryPage />} /></Routes></MemoryRouter>
)

beforeEach(() => mock.mockReset())

describe('CategoryPage', () => {
  it('uses decoded :name and lists meals with links', async () => {
    mock.mockResolvedValueOnce([{ idMeal: '1', strMeal: 'Ayam', strMealThumb: 't' }])
    renderAt('/categories/Chicken%20Breast')
    expect(await screen.findByRole('link', { name: /Ayam/ })).toHaveAttribute('href', '/meals/1')
    expect(mock).toHaveBeenCalledWith('Chicken Breast')
    expect(screen.getByRole('heading', { name: /Chicken Breast/ })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/pages/CategoryPage.test.tsx`
Expected: FAIL, cannot resolve `./CategoryPage`.

- [ ] **Step 3: Implement `CategoryPage`**

`const { name = '' } = useParams()`, `decodeURIComponent(name)`, `useApiData(() => getMealsByCategory(decoded), [decoded])`; render standard states and `MealCard` grid.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/pages/CategoryPage.test.tsx`
Expected: PASS, 1 test.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/pages/CategoryPage.tsx Pekan8/src/pages/CategoryPage.test.tsx
git commit -m "feat(pekan8): add category detail route"
```

---

### Task 10: Meals page — URL state, search, A-Z, sort, pagination

**Files:**
- Create: `Pekan8/src/pages/MealsPage.tsx`, `Pekan8/src/pages/MealsPage.test.tsx`

**Interfaces:**
- Consumes: `useSearchParams`, `useDebouncedValue`, `searchMealsByLetter`, `SearchControls`, `Pagination`, `MealCard`, state components.
- Produces: default `MealsPage`; URL params `q`, `letter`, `sort` (`asc`/`desc`), `page` (1-based); page size `12`.

- [ ] **Step 1: Write the failing tests**

`src/pages/MealsPage.test.tsx`:
```tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { searchMealsByLetter } from '../services/meals'
import MealsPage from './MealsPage'

vi.mock('../services/meals', () => ({ searchMealsByLetter: vi.fn() }))
const mock = vi.mocked(searchMealsByLetter)
const meals = Array.from({ length: 25 }, (_, i) => ({
  idMeal: String(i + 1), strMeal: `Meal ${String.fromCharCode(65 + i)}`, strMealThumb: 't',
}))

beforeEach(() => mock.mockReset())

describe('MealsPage', () => {
  it('reads URL state, filters by q, sorts, and paginates 12 per page', async () => {
    mock.mockResolvedValue(meals)
    render(<MemoryRouter initialEntries={['/meals?q=Meal%20B&letter=a&sort=desc&page=1']}><MealsPage /></MemoryRouter>)
    expect(screen.getByRole('searchbox')).toHaveValue('Meal B')
    await waitFor(() => expect(screen.getAllByRole('link', { name: /Meal/ }).length).toBeLessThanOrEqual(12))
    expect(mock).toHaveBeenCalledWith('a')
  })

  it('shows empty state when query matches nothing', async () => {
    mock.mockResolvedValue(meals)
    render(<MemoryRouter initialEntries={['/meals?q=zzzz']}><MealsPage /></MemoryRouter>)
    expect(await screen.findByText(/tidak ada meal/i)).toBeInTheDocument()
  })

  it('keeps regex-special queries literal', async () => {
    mock.mockResolvedValue([])
    render(<MemoryRouter initialEntries={['/meals?q=c%2B%2B']}><MealsPage /></MemoryRouter>)
    expect(screen.getByRole('searchbox')).toHaveValue('c++')
    await waitFor(() => expect(mock).toHaveBeenCalledWith('c'))
  })

  it('pushes sort and letter changes into the URL', async () => {
    mock.mockResolvedValue([])
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/meals']}><MealsPage /></MemoryRouter>)
    await user.selectOptions(screen.getByRole('combobox'), 'desc')
    await user.click(screen.getByRole('button', { name: 'B' }))
    expect(window.location.search).toBe('')
  })
})
```

Final test's last assertion uses `MemoryRouter`, so instead render a `LocationProbe` using `useLocation()` and assert `probe.textContent` contains `sort=desc` and `letter=B`. Write that helper in the test file; do not use `window.location`.

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/pages/MealsPage.test.tsx`
Expected: FAIL, cannot resolve `./MealsPage`.

- [ ] **Step 3: Implement `MealsPage`**

Read `q/letter/sort/page` with `useSearchParams`. Debounce the input value at 300 ms; on change write `q` and reset `page=1`. Letter buttons write `letter` (empty = semua) and reset page. Sort select writes `sort`. Fetch with `searchMealsByLetter(letter || q.charAt(0) || 'a')`; client filter with `strMeal.toLowerCase().includes(q.toLowerCase())` using `String.includes` (no regex). Sort by `localeCompare`; slice `(page-1)*12, page*12`; pass `pageCount` to `Pagination`. Render `EmptyState` text `Tidak ada meal yang cocok.` for empty result.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/pages/MealsPage.test.tsx`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/pages/MealsPage.tsx Pekan8/src/pages/MealsPage.test.tsx
git commit -m "feat(pekan8): add meals search page with URL state"
```

---

### Task 11: Ingredients list and ingredient detail pages

**Files:**
- Create: `Pekan8/src/pages/IngredientListPage.tsx`, `Pekan8/src/pages/IngredientDetailPage.tsx`, `Pekan8/src/pages/ingredients.test.tsx`

**Interfaces:**
- Consumes: `getIngredients`, `getMealsByIngredient`, `useApiData`, `IngredientChip`, `MealCard`, state components, `useParams`.
- Produces: default `IngredientListPage` (`/ingredients`) and `IngredientDetailPage` (`/ingredients/:name`).

- [ ] **Step 1: Write the failing tests**

`src/pages/ingredients.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getIngredients, getMealsByIngredient } from '../services/meals'
import IngredientDetailPage from './IngredientDetailPage'
import IngredientListPage from './IngredientListPage'

vi.mock('../services/meals', () => ({ getIngredients: vi.fn(), getMealsByIngredient: vi.fn() }))
const mockAll = vi.mocked(getIngredients)
const mockBy = vi.mocked(getMealsByIngredient)

beforeEach(() => { mockAll.mockReset(); mockBy.mockReset() })

describe('ingredient pages', () => {
  it('lists ingredients', async () => {
    mockAll.mockResolvedValue([{ strIngredient: 'Chicken' }])
    render(<MemoryRouter><IngredientListPage /></MemoryRouter>)
    expect(await screen.findByRole('link', { name: /Chicken/ })).toHaveAttribute('href', '/ingredients/Chicken')
  })

  it('lists meals for decoded :name', async () => {
    mockBy.mockResolvedValue([{ idMeal: '5', strMeal: 'Soup', strMealThumb: 't' }])
    render(<MemoryRouter initialEntries={['/ingredients/Chicken%20Breast']}><Routes><Route path="/ingredients/:name" element={<IngredientDetailPage />} /></Routes></MemoryRouter>)
    expect(await screen.findByRole('link', { name: /Soup/ })).toHaveAttribute('href', '/meals/5')
    expect(mockBy).toHaveBeenCalledWith('Chicken Breast')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/pages/ingredients.test.tsx`
Expected: FAIL, cannot resolve ingredient pages.

- [ ] **Step 3: Implement both pages**

List: `useApiData(getIngredients, [])`, render `IngredientChip` grid with standard states. Detail: decode `:name`, `useApiData(() => getMealsByIngredient(name), [name])`, heading `Ingredient: <name>`, `MealCard` grid with standard states.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/pages/ingredients.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add Pekan8/src/pages/IngredientListPage.tsx Pekan8/src/pages/IngredientDetailPage.tsx Pekan8/src/pages/ingredients.test.tsx
git commit -m "feat(pekan8): add ingredient list and detail routes"
```

---

### Task 12: Meal detail, Formik note modal, YouTube embed

**Files:**
- Create: `Pekan8/src/components/FavoriteNoteModal.tsx`, `Pekan8/src/pages/MealDetailPage.tsx`, `Pekan8/src/pages/MealDetailPage.test.tsx`

**Interfaces:**
- Consumes: `getMealById`, `useApiData`, `useParams`, `noteSchema`, `useFavorites`, `VideoEmbed`, `PageHeader`.
- Produces: default `MealDetailPage` (`/meals/:id`) and `FavoriteNoteModal({ open, meal, onClose })`.

- [ ] **Step 1: Write the failing tests**

`src/pages/MealDetailPage.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FavoritesProvider } from '../context/FavoritesContext'
import { getMealById } from '../services/meals'
import MealDetailPage from './MealDetailPage'

vi.mock('../services/meals', () => ({ getMealById: vi.fn() }))
const mock = vi.mocked(getMealById)
const detail = {
  id: '52772', title: 'Teriyaki', thumbnail: 't', category: 'Chicken', area: 'Japanese',
  instructions: 'Cook the chicken.', youtube: 'https://www.youtube.com/watch?v=abc123',
  tags: 'dinner', ingredients: [{ name: 'Chicken', measure: '200 g' }],
}
const renderAt = () => render(<MemoryRouter initialEntries={['/meals/52772']}><Routes><Route path="/meals/:id" element={<FavoritesProvider><MealDetailPage /></FavoritesProvider>} /></Routes></MemoryRouter>)

beforeEach(() => { localStorage.clear(); mock.mockReset() })

describe('MealDetailPage', () => {
  it('renders instructions, ingredients and youtube embed', async () => {
    mock.mockResolvedValue(detail)
    renderAt()
    expect(await screen.findByText('Cook the chicken.')).toBeInTheDocument()
    expect(screen.getByText(/200 g Chicken/)).toBeInTheDocument()
    expect(document.querySelector('lite-youtube')).toHaveAttribute('videoid', 'abc123')
  })

  it('validates and saves a favorite note through Formik', async () => {
    mock.mockResolvedValue(detail)
    const user = userEvent.setup()
    renderAt()
    await user.click(await screen.findByRole('button', { name: /catatan/i }))
    await user.click(screen.getByRole('button', { name: /simpan/i }))
    expect(await screen.findByText(/wajib diisi|minimal 3 karakter/i)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/catatan/i), 'Enak sekali')
    await user.click(screen.getByRole('button', { name: /simpan/i }))
    expect(JSON.parse(localStorage.getItem('meal-catalog.favorites.v1') ?? '{}')['52772'].note).toBe('Enak sekali')
  })

  it('renders no embed when youtube url is missing', async () => {
    mock.mockResolvedValue({ ...detail, youtube: '' })
    renderAt()
    await screen.findByText('Cook the chicken.')
    expect(document.querySelector('lite-youtube')).toBeNull()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/pages/MealDetailPage.test.tsx`
Expected: FAIL, cannot resolve `./MealDetailPage`.

- [ ] **Step 3: Implement `FavoriteNoteModal`**

daisyUI `<dialog className="modal">`; open with `showModal()` in `useEffect`, close via `onClose`. `useFormik<{ note: string }>` with `initialValues` from existing favorite note or `''`, `validationSchema: noteSchema`, `onSubmit` calls `upsert(meal, values.note.trim())` then closes. Controlled `<textarea>` with `getFieldProps('note')`; show `touched.note && errors.note`. Label text `Catatan`.

- [ ] **Step 4: Implement `MealDetailPage`**

`useParams` → `decodeURIComponent(id)`, `useApiData(() => getMealById(id), [id])`; standard states. Render heading, thumb, `strInstructions`, ingredient list as `measure + ' ' + name`, `VideoEmbed url={detail.youtube}`, favorite-note button opening modal, and a delete-favorite button when `isFavorite(detail.id)`.

- [ ] **Step 5: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/pages/MealDetailPage.test.tsx`
Expected: PASS, 3 tests.

- [ ] **Step 6: Commit**

```bash
git add Pekan8/src/components/FavoriteNoteModal.tsx Pekan8/src/pages/MealDetailPage.tsx Pekan8/src/pages/MealDetailPage.test.tsx
git commit -m "feat(pekan8): add meal detail with Formik note modal and video"
```

---

### Task 13: App routes, deployment, documentation, integration checks

**Files:**
- Modify: `Pekan8/src/App.tsx`, `Pekan8/src/main.tsx`, `Pekan8/Dockerfile`, `docker-compose.yml`, `nginx.conf`, `home/index.html`, `Pekan8/README.md`
- Create: `Pekan8/nginx.conf`, `Pekan8/src/App.test.tsx`

**Interfaces:**
- Consumes: all pages from Tasks 8–12, `AppLayout` from Task 6, `FavoritesProvider` from Task 5.
- Produces: nested route tree under `AppLayout`; `BrowserRouter basename="/pekan8/"`; SPA fallback config; published `/pekan8/`.

- [ ] **Step 1: Write the failing integration test**

`src/App.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./services/meals', () => ({
  getCategories: vi.fn().mockResolvedValue([]),
  getIngredients: vi.fn().mockResolvedValue([]),
  getMealsByCategory: vi.fn().mockResolvedValue([]),
  getMealsByIngredient: vi.fn().mockResolvedValue([]),
  getMealById: vi.fn().mockResolvedValue(null),
  searchMealsByLetter: vi.fn().mockResolvedValue([]),
}))

beforeEach(() => localStorage.clear())

describe('App routing', () => {
  it('renders nested home route with shared layout', () => {
    render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: /Meal Catalog/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ingredients' })).toBeInTheDocument()
  })

  it('renders a deep-linked meal detail route', async () => {
    render(<MemoryRouter initialEntries={['/meals/52772']}><App /></MemoryRouter>)
    expect(await screen.findByText(/meal tidak ditemukan/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd Pekan8 && npx vitest run src/App.test.tsx`
Expected: FAIL, template `App.tsx` has no routes.

- [ ] **Step 3: Implement nested routes in `App.tsx`**

```tsx
<Routes>
  <Route element={<AppLayout />}>
    <Route index element={<HomePage />} />
    <Route path="categories/:name" element={<CategoryPage />} />
    <Route path="meals" element={<MealsPage />} />
    <Route path="meals/:id" element={<MealDetailPage />} />
    <Route path="ingredients" element={<IngredientListPage />} />
    <Route path="ingredients/:name" element={<IngredientDetailPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
</Routes>
```
`main.tsx`: `<BrowserRouter basename="/pekan8/"><FavoritesProvider><App /></FavoritesProvider></BrowserRouter>`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd Pekan8 && npx vitest run src/App.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Add SPA fallback and publish config**

`Pekan8/nginx.conf`:
```nginx
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;
  location / { try_files $uri $uri/ /index.html; }
}
```
`Pekan8/Dockerfile`: copy `nginx.conf` to `/etc/nginx/conf.d/default.conf` in final stage.
`docker-compose.yml`: add `./Pekan8:/usr/share/nginx/html/pekan8:ro` mount? Not needed (static service); add `pekan8` service built from `./Pekan8`, add to gateway `depends_on`.
`nginx.conf` (root): add `location = /pekan8 { return 301 /pekan8/; }` and proxy `/pekan8/` to `http://pekan8/` with host headers.
`home/index.html`: add table row `8 | Component-Based... Meal Catalog | /pekan8/`.

- [ ] **Step 6: Write `Pekan8/README.md`**

Replace template with: app description, six routes, stack, `npm install/dev/build/test`, state map (local/global/server/URL/form), folder map, custom hooks, API endpoints, favorites localStorage key, publish notes, submission checklist (links, screenshots, explanation). Keep under 120 lines.

- [ ] **Step 7: Run full verification**

Run: `cd Pekan8 && npm test && npm run lint && npm run build`
Expected: all Vitest files pass; ESLint exits 0; build exits 0 with `dist/index.html`.

Run: `cd Pekan8 && grep -F "try_files $uri /index.html;" nginx.conf`
Expected: line found.

Run: `cd /.../web && docker compose config --quiet`
Expected: exit 0.

- [ ] **Step 8: Deep-link smoke check**

Run: `cd Pekan8 && (npm run preview -- --port 4188 --strictPort > /tmp/pekan8-preview.log 2>&1 &) ; sleep 3 ; curl -s -o /dev/null -w "%{http_code}" http://localhost:4188/pekan8/meals/52772`
Expected: `200`. Kill preview process afterward.

- [ ] **Step 9: Commit**

```bash
git add Pekan8 docker-compose.yml nginx.conf home/index.html
git commit -m "feat(pekan8): wire routes, deploy config and documentation"
```

---

## Self-Review Notes

- Spec coverage: routing (Task 13), state types (Tasks 3, 5, 6, 10, 12), API/loading/error/empty (Tasks 2, 3, 8–12), search/filter/sort/pagination/detail (Task 10 + dynamic routes), Formik/Yup note (Task 12), 5+ reusable components (Tasks 6–7), custom hook (Task 3), folders (Task 1 onward), publication (Task 13).
- Every Review Focus line has a named test in its owning task.
- Interface names are consistent across tasks (`getMealsByCategory`, `useApiData`, `FavoriteEntry`, `noteSchema`, `VideoEmbed`, `MealCard`).
- Deliberate scope choices: `search.php?f=` only accepts one letter, so multi-character `q` uses first-letter fetch + client `includes` filter (no regex). Meal lists from `filter.php` are stubs; `getMealById` supplies instructions/video. These choices are recorded here rather than repeated in each task.
