import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { HnProgress } from './index'

const bar = () => screen.getByRole<HTMLProgressElement>('progressbar')

describe('HnProgress', () => {
  it('is a native progress bar, which a label can name', () => {
    const ref = createRef<HTMLProgressElement>()
    render(
      <>
        <label htmlFor="upload">Uploading</label>
        <HnProgress ref={ref} id="upload" className="mine" value={40} />
      </>,
    )

    expect(ref.current).toBe(bar())
    expect(bar().className).toBe('hn-progress mine')
    expect(bar().labels[0]?.textContent).toBe('Uploading')
    expect(bar().position).toBe(0.4)
  })

  it('follows the value, also when nobody knows it', () => {
    const { rerender } = render(<HnProgress value={40} />)

    for (const value of [null, undefined, Number.NaN]) {
      rerender(<HnProgress value={value} />)
      expect(bar().position).toBe(-1)
    }

    rerender(<HnProgress value={0} />)
    expect(bar().position).toBe(0)
  })

  it('takes a value outside the limits, such as when the maximum changes first', () => {
    const { rerender } = render(<HnProgress value={40} max={20} />)
    expect(bar().position).toBe(1)

    rerender(<HnProgress value={-5} max={20} />)
    expect(bar().position).toBe(0)
  })
})
