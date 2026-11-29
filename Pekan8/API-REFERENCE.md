# API Reference

Here themealdb API reference used in NextJS.

```
async function getIngredients(
  query: string = ''
): Promise<ActionResponse<Ingredient[] | null>> {
  try {
    const data = await api.get<{ meals: Ingredient[] }>('/list.php?i=list');

    const items = Array.isArray(data.data.meals) ? data.data.meals : [];

    const q = query.trim();
    const filtered =
      q.length > 0
        ? (() => {
            const re = new RegExp(
              q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
              'i'
            );
            return items.filter((item) => re.test(item.strIngredient));
          })()
        : items;

    return {
      status: true,
      message: `${filtered.length} ingredient(s) retrieved`,
      data: filtered,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}

async function getCategories(): Promise<ActionResponse<Category[] | null>> {
  try {
    const data = await api.get<{ categories: Category[] }>('/categories.php');

    return {
      status: true,
      message: `${data.data.categories.length} Category(s) retrieved`,
      data: data.data.categories,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}

async function getMealsByIngredient(
  ingredient: string,
  query: string = ''
): Promise<ActionResponse<Meal[] | null>> {
  try {
    const data = await api.get<{ meals: Meal[] | null }>(
      `/filter.php?i=${ingredient}`
    );
    const items = Array.isArray(data.data.meals) ? data.data.meals : [];

    const q = query.trim().toLowerCase();
    const filtered =
      q.length > 0
        ? items.filter((item) => item.strMeal.toLowerCase().includes(q))
        : items;

    return {
      status: true,
      message: `${filtered.length} meal(s) retrieved`,
      data: filtered,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}

async function getMealsByCategory(
  category: string,
  query: string = ''
): Promise<ActionResponse<Meal[] | null>> {
  try {
    const data = await api.get<{ meals: Meal[] | null }>(
      `/filter.php?c=${category}`
    );
    const items = Array.isArray(data.data.meals) ? data.data.meals : [];

    const q = query.trim().toLowerCase();
    const filtered =
      q.length > 0
        ? items.filter((item) => item.strMeal.toLowerCase().includes(q))
        : items;

    return {
      status: true,
      message: `${filtered.length} meal(s) retrieved`,
      data: filtered,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}

async function getMealById(id: string): Promise<ActionResponse<Meal | null>> {
  try {
    const data = await api.get<{ meals: Meal[] }>(`/lookup.php?i=${id}`);

    const item = data.data.meals?.at(0);
    if (!item)
      return {
        status: false,
        message: 'Meal not found',
        data: null,
      };

    return {
      status: true,
      message: 'Meal retrieved',
      data: item,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}

async function searchMeals(
  query: string
): Promise<ActionResponse<Meal[] | null>> {
  try {
    const data = await api.get<{ meals: Meal[] }>(`/search.php?f=${query}`);
    const items = Array.isArray(data.data.meals) ? data.data.meals : [];

    return {
      status: true,
      message: `${items.length} meal(s) retrieved`,
      data: items,
    };
  } catch (error) {
    return errorResponseAction(error);
  }
}
```
