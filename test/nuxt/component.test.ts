import { mountSuspended } from '@nuxt/test-utils/runtime'
import { toast } from '@ui-sdk/vue/toast'
import { afterEach, describe, expect, it, vi } from 'vitest'
import InputEntry from '../../app/components/InputEntry.vue'
import UiInput from '../../app/components/ui/UiInput.vue'
import UiToaster from '../../app/components/ui/UiToaster.vue'
import DefaultLayout from '../../app/layouts/default.vue'
import GreetingPage from '../../app/pages/hi/[name].vue'
import { useUserStore } from '../../app/stores/user'

describe('minimal starter', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('renders the page slot and four dock controls', async () => {
    const layout = await mountSuspended(DefaultLayout, {
      slots: { default: '<p>Starter page content</p>' },
    })
    expect(layout.get('a[href="#main-content"]').text()).toBe('跳至正文')
    expect(layout.get('main').attributes('id')).toBe('main-content')
    expect(layout.get('main').text()).toBe('Starter page content')
    expect(layout.get('footer a[aria-label="首页"]').attributes('href')).toBe('/')
    // AI modified: generated projects can point their footer at their own repository.
    expect(layout.get('footer a[aria-label="GitHub"]').attributes('href')).toBe(useAppConfig().repoUrl)
    expect(layout.findAll('footer button[aria-haspopup="menu"]').map(button => button.attributes('aria-label'))).toEqual(['选择外观', '选择语言'])
    // AI modified: the dock must expose one menu button per preference without native hints.
    expect(layout.find('footer [title]').exists()).toBe(false)
    layout.unmount()
  })

  it('keeps input frame overrides separate from text classes', async () => {
    const field = await mountSuspended(UiInput, {
      props: {
        modelValue: '',
        clearLabel: 'Clear',
        groupClass: 'h-12',
        class: 'text-base',
      },
    })
    expect(field.classes()).toContain('h-12')
    expect(field.get('input').classes()).toContain('text-base')
    expect(field.get('input').classes()).not.toContain('h-12')
    field.unmount()
  })

  it('opens the appearance menu with the keyboard and restores focus on Escape', async () => {
    const layout = await mountSuspended(DefaultLayout, { attachTo: document.body })
    try {
      // AI modified: the shared tooltip trigger must still route keyboard input to the menu.
      const trigger = layout.get<HTMLButtonElement>('button[aria-label="选择外观"]')
      trigger.element.focus()
      await trigger.trigger('keydown', { key: 'ArrowDown' })
      await vi.waitFor(() => expect(trigger.attributes('aria-expanded')).toBe('true'))
      const menu = document.querySelector('[role="menu"]')
      expect(menu?.textContent).toContain('跟随系统')
      menu?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await vi.waitFor(() => expect(trigger.attributes('aria-expanded')).toBe('false'))
      await vi.waitFor(() => expect(document.activeElement).toBe(trigger.element))
    }
    finally {
      layout.unmount()
    }
  })

  it('enables submission for a name and disables it again after clearing', async () => {
    const form = await mountSuspended(InputEntry, { attachTo: document.body })
    // AI modified: both forms keep the submit action separate from the clearable field.
    const submit = form.get('form > button[type="submit"]')
    expect(submit.text()).toBe('出发')
    expect(submit.attributes('disabled')).toBeDefined()
    await form.get('input').setValue('  ')
    expect(submit.attributes('disabled')).toBeDefined()
    await form.get('input').setValue('Nuxt')
    expect(submit.attributes('disabled')).toBeUndefined()
    await form.get('button[aria-label="清空名字"]').trigger('click')
    expect(form.get('input').element.value).toBe('')
    expect(document.activeElement).toBe(form.get('input').element)
    expect(submit.attributes('disabled')).toBeDefined()
    form.unmount()
  })

  it('switches the greeting and remembers the previous name after submit', async () => {
    vi.stubGlobal('defineOgImage', vi.fn())
    const router = useRouter()
    const user = useUserStore()
    const page = await mountSuspended(GreetingPage, { route: '/hi/Nuxt' })
    try {
      user.clearOtherNames()
      const field = page.get<HTMLInputElement>('form input')
      const submit = page.get('form > button[type="submit"]')
      expect(submit.text()).toBe('切换')
      expect(submit.attributes('disabled')).toBeDefined()
      await field.setValue('Nuxt')
      expect(submit.attributes('disabled')).toBeDefined()
      await field.setValue(' A/B ')
      expect(submit.attributes('disabled')).toBeUndefined()

      // AI modified: exercise the real navigation and the watcher that updates history.
      await page.get('form').trigger('submit')
      await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe('/hi/A%2FB'))
      await vi.waitFor(() => expect(page.get('h1').text()).toBe('你好，A/B'))
      expect(user.savedName).toBe('A/B')
      expect(user.otherNames).toEqual(['Nuxt'])
      expect(page.get('nav a').attributes('href')).toBe('/hi/Nuxt')
      expect(field.element.value).toBe('')
      expect(submit.attributes('disabled')).toBeDefined()
    }
    finally {
      page.unmount()
    }
  })

  it('clears history and selects the share link if clipboard access fails', async () => {
    // OG auto-imports are server-only in the component test environment.
    vi.stubGlobal('defineOgImage', vi.fn())
    useUserStore().setNewName('Vue')
    const page = await mountSuspended(GreetingPage, { route: '/hi/Nuxt', attachTo: document.body })
    expect(page.get('h1').text()).toBe('你好，Nuxt')
    // AI modified: sharing stays in the header and the address is only shown for manual copying.
    const copyLink = page.get('header button[data-agent-confirm]')
    expect(copyLink.text()).toBe('复制链接')
    expect(page.text()).not.toContain('/hi/Nuxt')
    expect(page.find('input[readonly]').exists()).toBe(false)
    expect(page.get('form + nav a').attributes('href')).toBe('/hi/Vue')

    const notifications = await mountSuspended(UiToaster, { attachTo: document.body })
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    try {
      await copyLink.trigger('click')
      expect(writeText).toHaveBeenCalledWith(window.location.href)
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')?.textContent).toBe('分享链接已复制'))
      expect(copyLink.text()).toBe('已复制')
      expect(page.find('input[readonly]').exists()).toBe(false)
      expect(document.querySelector('[data-slot="toast"] .text-success')).toBeTruthy()
      document.querySelector<HTMLButtonElement>('button[aria-label="关闭提示"]')!.click()
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')).toBeNull())
      writeText.mockRejectedValueOnce(new Error('Clipboard denied'))
      await copyLink.trigger('click')
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')?.textContent).toBe('复制失败，请手动复制链接'))
      expect(document.querySelector('[data-slot="toast"] .text-destructive')).toBeTruthy()
      const link = page.get<HTMLInputElement>('input[readonly][aria-label="分享链接"]').element
      expect(link.value).toBe(window.location.href)
      expect(document.activeElement).toBe(link)
      expect([link.selectionStart, link.selectionEnd]).toEqual([0, link.value.length])
      await copyLink.trigger('click')
      await vi.waitFor(() => expect(page.find('input[readonly]').exists()).toBe(false))

      const clearHistory = page.findAll('button').find(button => button.text() === '清空')
      expect(clearHistory).toBeDefined()
      await clearHistory!.trigger('click')
      expect(page.find('nav').exists()).toBe(false)
    }
    finally {
      writeText.mockRestore()
      toast.dismiss()
      notifications.unmount()
      page.unmount()
    }
  })

  it('keeps literal percent escapes when a visitor submits the form', async () => {
    const form = await mountSuspended(InputEntry)
    const router = useRouter()
    try {
      await form.get('input').setValue('X%2FY')
      await form.get('form').trigger('submit')
      await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe('/hi/X%252FY'))
      expect(router.currentRoute.value.params.name).toBe('X%2FY')
    }
    finally {
      form.unmount()
    }
  })
})
