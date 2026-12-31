import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnLoadingSpinner } from './loading-spinner'

const meta: Meta<HnLoadingSpinner> = {
  title: 'Components/Loading Spinner',
  component: HnLoadingSpinner,
  // loading-spinner.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnButton, HnLoadingSpinner] })],
  parameters: { controls: { exclude: ['texts'] } },
  argTypes: { size: { control: 'inline-radio', options: ['medium', 'small'] } },
}

export default meta

type Story = StoryObj<HnLoadingSpinner>

/** Screen readers say that the page is loading. */
export const Default: Story = {
  args: { size: 'medium' },
  render: (args) => ({
    props: args,
    template: `<hn-loading-spinner [size]="size" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('.hn-loading-spinner'),
    ).toHaveStyle({ height: '64px', width: '64px' })
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'The page is loading',
      ),
    )
  },
}

export const Small: Story = {
  render: () => ({ template: `<hn-loading-spinner size="small" />` }),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('.hn-loading-spinner'),
    ).toHaveStyle({ height: '24px', width: '24px' })
  },
}

/** The texts say what is loading. */
export const OwnTexts: Story = {
  render: () => ({
    props: { isSearching: false },
    template: `<div style="align-items: center; display: flex; gap: 1rem">
<button hnButton type="button" (click)="isSearching = !isSearching">Search</button>
@if (isSearching) {
  <hn-loading-spinner size="small" [texts]="{ loading: 'Searching', finished: 'Search finished' }" />
}
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Searching'),
    )
  },
}

/** In a button, the spinner has the colour of the text. */
export const InButton: Story = {
  render: () => ({
    template: `<button hnButton type="button" aria-disabled="true">
  <hn-loading-spinner hnIconStart size="small" [texts]="{ loading: 'Saving', finished: 'Saved' }" />
  Saving
</button>`,
  }),
}
