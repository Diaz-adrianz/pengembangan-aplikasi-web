import { describe, expect, it } from 'vitest'
import { api } from './api'

describe('api client', () => {
  it('targets TheMealDB v1 JSON endpoint', () => {
    expect(api.defaults.baseURL).toBe('https://www.themealdb.com/api/json/v1/1')
    expect(api.defaults.timeout).toBe(10000)
  })
})
