import { toast } from '../state/ui'

export async function copyText(text: string, done = 'Copied'): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Older browsers and non-HTTPS pages
    const el = document.createElement('textarea')
    el.value = text
    el.style.cssText = 'position:fixed;opacity:0'
    const host = document.querySelector('dialog[open]') ?? document.body
    host.append(el)
    el.select()
    const ok = document.execCommand?.('copy')
    el.remove()
    if (!ok) {
      toast('Your browser blocked copying. Select the text and copy it by hand.')
      return false
    }
  }
  toast(done)
  return true
}

export async function shareLink(title: string, url: string) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  await copyText(url, 'Link copied')
}
