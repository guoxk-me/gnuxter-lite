import { createPinia, setActivePinia } from 'pinia'
import { safeParse } from 'valibot'
import { describe, expect, it } from 'vitest'
import { useUserStore } from '../../app/stores/user'
import { getVisitorName, visitorNameSchema } from '../../shared/utils/visitor-name'

describe('visitor names', () => {
  it('accepts up to forty Unicode code points and removes redundant whitespace', () => {
    expect(getVisitorName('  小林   🌿  ')).toBe('小林 🌿')
    expect(getVisitorName('🌿'.repeat(42))).toBe('🌿'.repeat(40))
    expect(getVisitorName(' .. ')).toBe('')
  })

  it('rejects empty names, dot segments and non-string inputs at the schema boundary', () => {
    for (const invalidName of [null, 123, '  ', '.', ' .. '])
      expect(safeParse(visitorNameSchema, invalidName).success).toBe(false)
    expect(safeParse(visitorNameSchema, '  A   B  ').output).toBe('A B')
  })

  it('keeps the current name and five distinct names in visit order', () => {
    setActivePinia(createPinia())
    const user = useUserStore()
    for (const name of [
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      ' C ',
      'C',
      ' ',
    ])
      user.setNewName(name)
    expect(user.savedName).toBe('C')
    expect(user.otherNames).toEqual(['G', 'F', 'E', 'D', 'B'])

    user.clearOtherNames()
    expect(user.savedName).toBe('C')
    expect(user.otherNames).toEqual([])
  })
})
