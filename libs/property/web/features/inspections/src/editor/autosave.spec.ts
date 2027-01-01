// HttpErrorResponse is in a package that is not compiled completely.
import '@angular/compiler'
import { HttpErrorResponse } from '@angular/common/http'
import { signal } from '@angular/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AnswerDraft } from '@property/checklist-form'
import { Autosave, type Save } from './autosave'

const EMPTY = { value: '', picks: [], note: '', photoIds: [] } as const

/** A backend that keeps the rules of the real one, and can lose a request or an answer. */
class Backend {
  version = 1
  lastSaveId = ''
  readonly notes: Record<string, string> = {}
  readonly received: Save[] = []
  trouble: 'request' | 'answer' | 'other-tenant' | number | undefined

  readonly send = async (save: Save, version: number) => {
    await new Promise((resolve) => setTimeout(resolve, 100))
    this.received.push(save)
    if (this.trouble === 'request') throw new HttpErrorResponse({ status: 0 })
    if (this.trouble === 'other-tenant') {
      throw new HttpErrorResponse({
        status: 409,
        error: { code: 'other-tenant' },
      })
    }
    if (typeof this.trouble === 'number') {
      throw new HttpErrorResponse({ status: this.trouble })
    }
    if (save.saveId !== this.lastSaveId) {
      if (version !== this.version) throw new HttpErrorResponse({ status: 409 })
      this.version++
      this.lastSaveId = save.saveId
      this.notes[save.answer.itemId] = save.answer.note
    }
    if (this.trouble === 'answer') throw new HttpErrorResponse({ status: 0 })
    return this.version
  }
}

describe('Autosave', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  function setup() {
    const answers = signal<readonly AnswerDraft[]>([
      { itemId: 'roof', ...EMPTY },
      { itemId: 'yard', ...EMPTY },
    ])
    const backend = new Backend()
    const autosave = new Autosave(answers, 1, backend.send)
    const write = (index: number, note: string) => {
      answers.update((all) =>
        all.map((each, position) =>
          position === index ? { ...each, note } : each,
        ),
      )
      autosave.changed()
    }
    return { autosave, backend, write }
  }

  it('saves once, after people stop typing', async () => {
    const { autosave, backend, write } = setup()
    write(0, 'A')
    await vi.advanceTimersByTimeAsync(300)
    write(0, 'A hole')
    expect(autosave.state()).toBe('saving')
    await vi.advanceTimersByTimeAsync(1000)

    expect(backend.received).toHaveLength(1)
    expect(backend.notes).toEqual({ roof: 'A hole' })
    expect(autosave.state()).toBe('saved')
  })

  it('saves changes that come during a save, one after another', async () => {
    const { autosave, backend, write } = setup()
    write(0, 'First')
    await vi.advanceTimersByTimeAsync(650)
    write(0, 'Second')
    write(1, 'Ice')
    await vi.runAllTimersAsync()

    expect(backend.notes).toEqual({ roof: 'Second', yard: 'Ice' })
    expect(autosave.version).toBe(4)
    expect(autosave.state()).toBe('saved')
  })

  it('tries again by itself, with what people wrote in the meantime', async () => {
    const { autosave, backend, write } = setup()
    backend.trouble = 'request'
    write(0, 'A')
    await vi.advanceTimersByTimeAsync(800)
    expect(autosave.state()).toBe('failed')

    write(0, 'A hole')
    backend.trouble = undefined
    await vi.advanceTimersByTimeAsync(3000)

    expect(backend.notes).toEqual({ roof: 'A hole' })
    expect(autosave.state()).toBe('saved')
  })

  it('does not see a conflict when only the answer was lost', async () => {
    const { autosave, backend, write } = setup()
    backend.trouble = 'answer'
    write(0, 'A hole')
    await vi.advanceTimersByTimeAsync(800)
    backend.trouble = undefined
    await vi.advanceTimersByTimeAsync(3000)

    const [first, second] = backend.received
    expect(second.saveId).toBe(first.saveId)
    expect(autosave.state()).toBe('saved')
    expect(autosave.version).toBe(2)
  })

  it.each([
    [409, 'conflict'],
    [403, 'refused'],
  ])('stops after status %i', async (status, state) => {
    const { autosave, backend, write } = setup()
    backend.trouble = status
    write(0, 'A hole')
    await vi.advanceTimersByTimeAsync(800)
    write(1, 'Ice')
    await vi.runAllTimersAsync()

    expect(autosave.state()).toBe(state)
    expect(backend.received).toHaveLength(1)
    expect(await autosave.flush()).toBe(false)
  })

  it('keeps trying while another company is active', async () => {
    const { autosave, backend, write } = setup()
    backend.trouble = 'other-tenant'
    write(0, 'A hole')
    await vi.advanceTimersByTimeAsync(800)
    expect(autosave.state()).toBe('failed')
    backend.trouble = undefined
    await vi.advanceTimersByTimeAsync(3000)
    expect(autosave.state()).toBe('saved')
  })

  it('flushes without waiting, also during a save', async () => {
    const { autosave, backend, write } = setup()
    write(0, 'First')
    await vi.advanceTimersByTimeAsync(650)
    write(0, 'Second')
    const done = autosave.flush()
    await vi.advanceTimersByTimeAsync(200)

    expect(await done).toBe(true)
    expect(backend.notes).toEqual({ roof: 'Second' })
  })

  it('says when a flush did not work', async () => {
    const { autosave, backend, write } = setup()
    backend.trouble = 'request'
    write(0, 'A')
    const done = autosave.flush()
    await vi.advanceTimersByTimeAsync(100)

    expect(await done).toBe(false)
    autosave.stop()
    backend.received.length = 0
    await vi.runAllTimersAsync()
    expect(backend.received).toEqual([])
  })
})
