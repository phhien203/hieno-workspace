import type { Meta, StoryObj } from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { COMPONENTS } from './components'
import { StatusPage } from './status-page'

const meta: Meta<StatusPage> = {
  title: 'Status/Components',
  component: StatusPage,
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

export const Components: StoryObj<StatusPage> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const names = canvas
      .getAllByRole('rowheader')
      .map((header) => header.textContent?.trim())

    // The scope agreed in the design system plan.
    await expect(new Set(names).size).toBe(78)
    await expect(names).toHaveLength(78)
    await expect(
      canvas.getAllByRole('cell', { name: 'HDS-based' }),
    ).toHaveLength(41)
    await expect(
      canvas.getAllByRole('cell', { name: 'Hieno Original' }),
    ).toHaveLength(37)

    for (const { name, progress } of COMPONENTS) {
      const row = canvas.getByRole('rowheader', { name }).closest('tr')
      await expect(row).toHaveTextContent(progress)
    }
  },
}
