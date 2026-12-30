import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnPagination } from './pagination'

const meta: Meta<HnPagination> = {
  title: 'Components/Pagination',
  component: HnPagination,
  // pagination.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnPagination] })],
  parameters: {
    controls: { exclude: ['aria-label', 'pageChange', 'pageHref', 'texts'] },
  },
}

export default meta

type Story = StoryObj<HnPagination>

/** Use the controls to try each input. */
export const Default: Story = {
  args: {
    page: 1,
    pageCount: 9,
    siblingCount: 1,
    hidePrevious: false,
    hideNext: false,
  },
  render: (args) => ({
    props: args,
    template: `<hn-pagination [pageCount]="pageCount" [siblingCount]="siblingCount" [hidePrevious]="hidePrevious" [hideNext]="hideNext" [(page)]="page" />`,
  }),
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
  render: () => ({
    props: { page: 1, pageHref: (page: number) => '?page=' + page },
    template: `<hn-pagination [pageCount]="9" [pageHref]="pageHref" [(page)]="page" />`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Page 4' })
    await expect(link).toHaveAttribute('href', '?page=4')
    await userEvent.click(link)
    await waitFor(() => expect(link).toHaveAttribute('aria-current', 'page'))
  },
}

export const Many: Story = {
  render: () => ({
    props: { page: 125 },
    template: `<hn-pagination [pageCount]="250" [(page)]="page" />
<br />
<hn-pagination [pageCount]="250" [siblingCount]="2" aria-label="Pagination with more pages" [(page)]="page" />`,
  }),
}

export const LastPage: Story = {
  render: () => ({
    props: { page: 9 },
    template: `<hn-pagination [pageCount]="9" [(page)]="page" />`,
  }),
}

/** The app can leave out the buttons at the ends. */
export const OnlyPages: Story = {
  render: () => ({
    props: { page: 2 },
    template: `<hn-pagination hidePrevious hideNext [pageCount]="5" [(page)]="page" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('button', { name: 'Previous' })).toBeNull()
    await expect(canvas.queryByRole('button', { name: 'Next' })).toBeNull()
    await expect(canvas.getAllByRole('button')).toHaveLength(5)
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    props: { page: 5 },
    template: `<hn-pagination [pageCount]="9" [(page)]="page" />`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    props: { page: 5 },
    template: `<hn-pagination [pageCount]="9" [(page)]="page" />`,
  }),
}

/** In a small space, the buttons at the ends have only an icon. */
export const SmallSpace: Story = {
  render: () => ({
    props: { page: 125 },
    template: `<div style="inline-size: 20rem"><hn-pagination [pageCount]="250" [(page)]="page" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('hn-pagination')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: { page: 5 },
    template: `<div dir="rtl" lang="ar"><hn-pagination [pageCount]="9" aria-label="الصفحات" [texts]="{ previous: 'السابق', next: 'التالي' }" [(page)]="page" /></div>`,
  }),
}
