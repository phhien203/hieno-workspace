import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnLoadingSpinner } from '@hieno/react/loading-spinner'

const meta: Meta<typeof HnLoadingSpinner> = {
  title: 'Components/Loading Spinner',
  component: HnLoadingSpinner,
  // loading-spinner.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['texts'] } },
  argTypes: { size: { control: 'inline-radio', options: ['medium', 'small'] } },
}

export default meta

type Story = StoryObj<typeof HnLoadingSpinner>

/** Screen readers say that the page is loading. */
export const Default: Story = {
  args: { size: 'medium' },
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
  render: () => <HnLoadingSpinner size="small" />,
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('.hn-loading-spinner'),
    ).toHaveStyle({ height: '24px', width: '24px' })
  },
}

/** The texts say what is loading. */
export const OwnTexts: Story = {
  render: function OwnTexts() {
    const [isSearching, setIsSearching] = useState(false)
    return (
      <div style={{ alignItems: 'center', display: 'flex', gap: '1rem' }}>
        <HnButton type="button" onClick={() => setIsSearching(!isSearching)}>
          Search
        </HnButton>
        {isSearching && (
          <HnLoadingSpinner
            size="small"
            texts={{ loading: 'Searching', finished: 'Search finished' }}
          />
        )}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Searching'),
    )
  },
}

/** In a button, the spinner has the colour of the text. */
export const InButton: Story = {
  render: () => (
    <HnButton
      type="button"
      aria-disabled="true"
      iconStart={
        <HnLoadingSpinner
          size="small"
          texts={{ loading: 'Saving', finished: 'Saved' }}
        />
      }
    >
      Saving
    </HnButton>
  ),
}
