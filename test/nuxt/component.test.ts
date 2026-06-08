import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h } from 'vue'
import DefaultLayout from '../../app/layouts/default.vue'

describe('component test example', () => {
  it('can mount components', async () => {
    const TestComponent = defineComponent({
      setup() {
        return () => h('div', 'Hello Nuxt!')
      },
    })
    
    const component = await mountSuspended(TestComponent)
    
    expect(component.text()).toBe('Hello Nuxt!')
  })
})

describe('default layout', () => {
  it('renders the page slot and direct preference controls', async () => {
    const component = await mountSuspended(DefaultLayout, {
      slots: {
        default: '<p>Starter page content</p>',
      },
    })

    // AI modified: assert the layout owns shell composition after removing the wrapper component.
    expect(component.text()).toContain('Starter page content')
    expect(component.findComponent({ name: 'LanguageSwitch' }).exists()).toBe(true)
    expect(component.findComponent({ name: 'ColorModeSwitch' }).exists()).toBe(true)
  })
})
