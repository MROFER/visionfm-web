import { describe, expect, it } from 'vitest'

import { slugLibre } from '@/base/lib/slug'

describe('slug libre', () => {
  it('si nadie lo usa, queda igual', () => {
    expect(slugLibre('rambla', [])).toBe('rambla')
    expect(slugLibre('rambla', ['rambla-nueva'])).toBe('rambla')
  })
  it('si ya está, le suma el primer número libre', () => {
    expect(slugLibre('rambla', ['rambla'])).toBe('rambla-2')
    expect(slugLibre('rambla', ['rambla', 'rambla-2', 'rambla-3'])).toBe('rambla-4')
    expect(slugLibre('rambla', ['rambla', 'rambla-3'])).toBe('rambla-2')
  })
})
