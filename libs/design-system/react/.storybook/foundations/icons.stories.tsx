import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { IconPage } from './icon-page'

const meta: Meta<typeof IconPage> = {
  title: 'Foundations/Icons',
  component: IconPage,
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

export const Icons: StoryObj<typeof IconPage> = {
  play: async ({ canvasElement }) => {
    const rows = within(canvasElement).getAllByRole('row').slice(1)

    await expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      await expect(row.querySelector('svg')).toBeVisible()
    }
    await expect(
      within(canvasElement).getByRole('rowheader', { name: 'Check' }),
    ).toBeVisible()
  },
}
