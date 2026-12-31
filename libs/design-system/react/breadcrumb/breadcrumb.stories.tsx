import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnBreadcrumb } from '@hieno/react/breadcrumb'

const meta: Meta<typeof HnBreadcrumb> = {
  title: 'Components/Breadcrumb',
  component: HnBreadcrumb,
  // breadcrumb.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnBreadcrumb>

/** The last item is the page itself. */
export const Default: Story = {
  render: () => (
    <HnBreadcrumb>
      <ol>
        <li>
          <a href="#0">Front page</a>
        </li>
        <li>
          <a href="#1">Services</a>
        </li>
        <li>
          <a href="#2">Books</a>
        </li>
        <li>
          <span aria-current="page">Loans</span>
        </li>
      </ol>
    </HnBreadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('navigation', { name: 'Breadcrumb' }),
    ).toBeVisible()
    await userEvent.tab()
    const link = canvas.getByRole('link', { name: 'Front page' })
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    // The link would load another page in the test.
    const pressed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', pressed, { once: true })
    await userEvent.keyboard('{Enter}')
    await expect(pressed).toHaveBeenCalledTimes(1)
  },
}

/** When the heading of the page is right below, the last item can be left out. */
export const WithoutCurrentPage: Story = {
  render: () => (
    <HnBreadcrumb>
      <ol>
        <li>
          <a href="#home">Front page</a>
        </li>
        <li>
          <a href="#services">Services</a>
        </li>
      </ol>
    </HnBreadcrumb>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnBreadcrumb>
      <ol>
        <li>
          <a href="#0">Front page</a>
        </li>
        <li>
          <a href="#1">Services</a>
        </li>
        <li>
          <a href="#2">Books</a>
        </li>
        <li>
          <span aria-current="page">Loans</span>
        </li>
      </ol>
    </HnBreadcrumb>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnBreadcrumb>
      <ol>
        <li>
          <a href="#0">Front page</a>
        </li>
        <li>
          <a href="#1">Services</a>
        </li>
        <li>
          <a href="#2">Books</a>
        </li>
        <li>
          <span aria-current="page">Loans</span>
        </li>
      </ol>
    </HnBreadcrumb>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <HnBreadcrumb>
        <ol>
          <li>
            <a href="#0">Front page</a>
          </li>
          <li>
            <a href="#1">Donaudampfschifffahrtsgesellschaftskapitän</a>
          </li>
          <li>
            <span aria-current="page">What else to know about old words</span>
          </li>
        </ol>
      </HnBreadcrumb>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('nav')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnBreadcrumb aria-label="مسار التنقل">
        <ol>
          <li>
            <a href="#0">الصفحة الرئيسية</a>
          </li>
          <li>
            <a href="#1">الخدمات</a>
          </li>
          <li>
            <span aria-current="page">الكتب</span>
          </li>
        </ol>
      </HnBreadcrumb>
    </div>
  ),
}
