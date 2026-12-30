import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnAttachment,
  HnAttachmentActions,
  HnAttachmentGroup,
  HnAttachmentMedia,
  HnAttachmentName,
  type HnAttachmentState,
  HnAttachmentText,
} from './index'

@Component({
  imports: [
    HnAttachment,
    HnAttachmentActions,
    HnAttachmentGroup,
    HnAttachmentMedia,
    HnAttachmentName,
    HnAttachmentText,
  ],
  template: `
    <ul hnAttachmentGroup>
      <li hnAttachment class="mine" [state]="state()">
        <div hnAttachmentActions><button type="button">Remove</button></div>
        <a hnAttachmentName href="#file">Application.pdf</a>
        <span hnAttachmentText>140 kB</span>
      </li>
      <li hnAttachment layout="vertical">
        <span hnAttachmentName>Lake.jpg</span>
        <img hnAttachmentMedia alt="" />
      </li>
    </ul>
  `,
})
class Host {
  readonly state = signal<HnAttachmentState>('done')
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [file, photo] = host.querySelectorAll('li')
  if (!file || !photo) throw new Error('The host did not render')
  return { app: fixture.componentInstance, file, fixture, host, photo }
}

describe('HnAttachment', () => {
  it('has the icon first, then the texts, then the actions', async () => {
    const { file } = await setup()
    const [icon, content, actions] = file.children

    expect(file.children).toHaveLength(3)
    expect(icon?.classList).toContain('hn-attachment-icon')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(content?.textContent).toContain('Application.pdf')
    expect(content?.textContent).toContain('140 kB')
    expect(actions?.textContent).toBe('Remove')
  })

  it('shows an image in the place of the icon', async () => {
    const { photo } = await setup()

    expect(photo.querySelector('.hn-attachment-icon')).toBeNull()
    expect(photo.firstElementChild?.tagName).toBe('IMG')
    expect(photo.dataset['layout']).toBe('vertical')
  })

  it('passes its state to the styles', async () => {
    const { app, file, fixture } = await setup()
    expect(file.classList).toContain('mine')
    expect(file.dataset['state']).toBe('done')

    app.state.set('error')
    await fixture.whenStable()
    expect(file.dataset['state']).toBe('error')
  })

  it('stays a list in Safari, which ignores lists without markers', async () => {
    const { host } = await setup()

    expect(host.querySelector('ul')?.getAttribute('role')).toBe('list')
  })
})
