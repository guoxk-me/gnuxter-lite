import { describe, expect, it } from 'vitest'
import { cn } from '../../app/utils/cn'

describe('component classes', () => {
  it('gives enabled overrides priority while keeping independent utilities and variants', () => {
    expect(cn('px-3 text-sm hover:px-4', [
      'px-2.5',
      { 'text-xs': true, 'hidden': false },
    ]))
      .toBe('hover:px-4 px-2.5 text-xs')
  })
})
