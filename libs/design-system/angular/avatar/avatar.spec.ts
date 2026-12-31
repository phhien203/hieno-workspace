import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnAvatar, HnAvatarImage, type HnAvatarSize } from './index'

@Component({
  imports: [HnAvatar, HnAvatarImage],
  template: `
    <hn-avatar [name]="name()" [size]="size()">
      @if (photo()) {
        <img hnAvatarImage [src]="photo()" />
      }
    </hn-avatar>
    <hn-avatar name="Guest"><svg></svg></hn-avatar>
  `,
})
class Host {
  readonly name = signal('Ada Lovelace')
  readonly size = signal<HnAvatarSize>('medium')
  readonly photo = signal('')
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [avatar, guest] = host.querySelectorAll<HTMLElement>('hn-avatar')
  if (!avatar || !guest) throw new Error('The host did not render')
  const fallback = avatar.querySelector('.hn-avatar-fallback') as HTMLElement
  return {
    app: fixture.componentInstance,
    avatar,
    fallback,
    fixture,
    guest,
    image: () => avatar.querySelector('img') as HTMLImageElement,
    isFallbackShown: () => fallback.style.visibility !== 'hidden',
  }
}

describe('HnAvatar', () => {
  it('is an image with the name of the person', async () => {
    const { app, avatar, fixture } = await setup()
    expect(avatar.getAttribute('role')).toBe('img')
    expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace')
    expect(avatar.dataset['size']).toBe('medium')

    app.size.set('large')
    await fixture.whenStable()
    expect(avatar.dataset['size']).toBe('large')
  })

  it.each([
    ['Ada Lovelace', 'AL'],
    ['ada king lovelace', 'AL'],
    ['  Ada  ', 'A'],
    ['Åsa Öberg', 'ÅÖ'],
    ['𝒜da', '𝒜'],
    ['', ''],
  ])('has the initials of "%s"', async (name, initials) => {
    const { app, fallback, fixture } = await setup()

    app.name.set(name)
    await fixture.whenStable()

    expect(fallback.textContent?.trim()).toBe(initials)
  })

  it('shows other content instead of the initials', async () => {
    const { guest } = await setup()

    expect(guest.querySelector('.hn-avatar-fallback svg')).toBeTruthy()
    expect(guest.textContent?.trim()).toBe('')
  })

  it('shows the initials until the photo has loaded, and when it fails', async () => {
    const { app, fixture, image, isFallbackShown } = await setup()
    app.photo.set('ada.jpg')
    await fixture.whenStable()
    expect(isFallbackShown()).toBe(true)
    expect(image().alt).toBe('')
    // An app can change the place and size with a class.
    expect(image().getAttribute('style')).toBe('visibility: hidden;')

    image().dispatchEvent(new Event('load'))
    await fixture.whenStable()
    expect(isFallbackShown()).toBe(false)

    image().dispatchEvent(new Event('error'))
    await fixture.whenStable()
    expect(isFallbackShown()).toBe(true)
    expect(image().style.visibility).toBe('hidden')

    image().dispatchEvent(new Event('load'))
    await fixture.whenStable()
    app.photo.set('')
    await fixture.whenStable()
    expect(isFallbackShown()).toBe(true)
  })
})
