import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  HnToggleGroup,
  HnToggleGroupItem,
  type HnToggleGroupProps,
} from './index'

function View(props: HnToggleGroupProps) {
  return (
    <HnToggleGroup aria-label="View" defaultValue={['list']} {...props}>
      <HnToggleGroupItem value="list">List</HnToggleGroupItem>
      <HnToggleGroupItem value="map">Map</HnToggleGroupItem>
    </HnToggleGroup>
  )
}

const toggles = () => screen.getAllByRole<HTMLButtonElement>('button')
const pressed = () => toggles().map((toggle) => toggle.ariaPressed === 'true')
const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('HnToggleGroup', () => {
  it('keeps at most one toggle pressed', async () => {
    const changed = vi.fn()
    render(<View className="mine" onValueChange={changed} />)
    expect(screen.getByRole('group', { name: 'View' }).className).toBe(
      'hn-toggle-group mine',
    )
    expect(pressed()).toEqual([true, false])
    await press('Map')
    expect(pressed()).toEqual([false, true])
    await press('Map')
    expect(pressed()).toEqual([false, false])
    expect(changed.mock.calls).toEqual([[['map']], [[]]])
  })

  it('can keep several toggles pressed', async () => {
    render(<View multiple />)
    await press('Map')
    expect(pressed()).toEqual([true, true])
    await press('List')
    expect(pressed()).toEqual([false, true])
  })

  it('does not release the last toggle when a choice is required', async () => {
    render(<View required />)
    await press('List')
    expect(pressed()).toEqual([true, false])
    await press('Map')
    expect(pressed()).toEqual([false, true])
  })

  it('stays as the app says', async () => {
    render(<View value={['map']} />)
    await press('List')
    expect(pressed()).toEqual([false, true])
  })

  it('disables every toggle', () => {
    render(<View disabled />)
    expect(toggles().map(({ disabled }) => disabled)).toEqual([true, true])
  })
})
