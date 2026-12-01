import { mountSuspended } from '@nuxt/test-utils/runtime'
import { toast } from '@ui-sdk/vue/toast'
import { afterEach, describe, expect, it, vi } from 'vitest'
import InputEntry from '../../app/components/InputEntry.vue'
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
    layout.unmount()
  })

  it('enables submission for a name and disables it again after clearing', async () => {
    const form = await mountSuspended(InputEntry, { attachTo: document.body })
    const submit = form.get('button[type="submit"]')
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

  it('greets the route name, switches names, clears history, and copies the share link', async () => {
    // OG auto-imports are server-only in the component test environment.
    vi.stubGlobal('defineOgImage', vi.fn())
    useUserStore().setNewName('Vue')
    const page = await mountSuspended(GreetingPage, { route: '/hi/Nuxt' })
    expect(page.get('article span[aria-hidden]').text()).toBe('N')
    expect(page.get('h1').text()).toBe('你好，Nuxt')
    expect(page.get('nav a').attributes('href')).toBe('/hi/Vue')
    const shareClasses = page.get('button[data-agent-confirm]').classes()
    expect(shareClasses).toEqual(expect.arrayContaining(['px-2.5', 'text-xs', 'text-foreground']))
    expect(shareClasses).not.toContain('px-3')
    expect(shareClasses).not.toContain('text-sm')

    const switchSubmit = page.get('form button[type="submit"]')
    expect(switchSubmit.attributes('disabled')).toBeDefined()
    await page.get('form input').setValue('Nuxt')
    expect(switchSubmit.attributes('disabled')).toBeDefined()
    await page.get('form input').setValue('Vite')
    expect(switchSubmit.attributes('disabled')).toBeUndefined()

    const notifications = await mountSuspended(UiToaster, { attachTo: document.body })
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    try {
      await page.get('button[data-agent-confirm]').trigger('click')
      expect(writeText).toHaveBeenCalledWith(window.location.href)
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')?.textContent).toBe('分享链接已复制'))
      document.querySelector<HTMLButtonElement>('button[aria-label="关闭提示"]')!.click()
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')).toBeNull())
      writeText.mockRejectedValueOnce(new Error('Clipboard denied'))
      await page.get('button[data-agent-confirm]').trigger('click')
      await vi.waitFor(() => expect(document.querySelector('[data-slot="toast-title"]')?.textContent).toBe('复制失败，请手动复制地址栏链接'))
      expect(document.querySelector('[data-slot="toast"] .text-destructive')).toBeTruthy()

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
