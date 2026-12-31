import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { NoticesPage } from './notices-page'

const meta: Meta<typeof NoticesPage> = {
  title: 'Status/Licences',
  component: NoticesPage,
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

export const Licences: StoryObj<typeof NoticesPage> = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText(
        /not affiliated with the City of Helsinki/,
        { selector: 'p' },
      ),
    ).toBeVisible()
    for (const holder of [
      'Hien Pham',
      'City of Helsinki',
      'Material-UI SAS',
      'Lucide Icons and Contributors',
      'Cole Bemis',
      'The Inter Project Authors',
    ]) {
      await expect(canvasElement).toHaveTextContent(
        new RegExp(`Copyright .*${holder}`),
      )
    }
  },
}
