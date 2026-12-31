import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnPagination } from '@hieno/react/pagination'

const meta: Meta<typeof HnPagination> = {
  title: 'Components/Pagination',
  component: HnPagination,
  // pagination.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: {
      exclude: [
        'aria-label',
        'onPageChange',
        'page',
        'pageHref',
        'renderLink',
        'texts',
      ],
    },
  },
}

export default meta

type Story = StoryObj<typeof HnPagination>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: {
    defaultPage: 1,
    pageCount: 9,
    siblingCount: 1,
    hidePrevious: false,
    hideNext: false,
  },
  render: (args) => <HnPagination {...args} key={args.defaultPage} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const current = () =>
      canvasElement.querySelector('[aria-current=page]')?.textContent?.trim()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Previous' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(current()).toBe('1')

    await userEvent.tab()
    await userEvent.tab()
    const second = canvas.getByRole('button', { name: 'Page 2' })
    await expect(second).toHaveFocus()
    await expect(second).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(current()).toBe('2'))
    await expect(second).toHaveFocus()
    await expect(canvas.getByRole('status')).toHaveTextContent('Page 2 is open')
  },
}

/** With `pageHref`, every page has an address. */
export const Links: Story = {
  render: () => (
    <HnPagination pageCount={9} pageHref={(page) => `?page=${page}`} />
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Page 4' })
    await expect(link).toHaveAttribute('href', '?page=4')
    await userEvent.click(link)
    await waitFor(() => expect(link).toHaveAttribute('aria-current', 'page'))
  },
}

export const Many: Story = {
  render: () => (
    <>
      <HnPagination pageCount={250} defaultPage={125} />
      <br />
      <HnPagination
        pageCount={250}
        siblingCount={2}
        aria-label="Pagination with more pages"
        defaultPage={125}
      />
    </>
  ),
}

export const LastPage: Story = {
  render: () => <HnPagination pageCount={9} defaultPage={9} />,
}

/** The app can leave out the buttons at the ends. */
export const OnlyPages: Story = {
  render: () => (
    <HnPagination pageCount={5} defaultPage={2} hidePrevious hideNext />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('button', { name: 'Previous' })).toBeNull()
    await expect(canvas.queryByRole('button', { name: 'Next' })).toBeNull()
    await expect(canvas.getAllByRole('button')).toHaveLength(5)
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => <HnPagination pageCount={9} defaultPage={5} />,
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => <HnPagination pageCount={9} defaultPage={5} />,
}

/** In a small space, the buttons at the ends have only an icon. */
export const SmallSpace: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <HnPagination pageCount={250} defaultPage={125} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-pagination')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnPagination
        pageCount={9}
        defaultPage={5}
        aria-label="الصفحات"
        texts={{ previous: 'السابق', next: 'التالي' }}
      />
    </div>
  ),
}
