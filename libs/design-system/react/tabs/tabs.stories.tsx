import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnTabs, HnTabsList, HnTabsPanel, HnTabsTab } from '@hieno/react/tabs'

const meta: Meta<typeof HnTabs> = {
  title: 'Components/Tabs',
  component: HnTabs,
  subcomponents: { HnTabsList, HnTabsTab, HnTabsPanel },
  // tabs.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['onValueChange', 'value'] } },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
}

export default meta

type Story = StoryObj<typeof HnTabs>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { size: 'medium', defaultValue: 'daycare' },
  render: (args) => (
    <HnTabs {...args} key={args.defaultValue}>
      <HnTabsList aria-label="Services for children">
        <HnTabsTab value="daycare">Daycare</HnTabsTab>
        <HnTabsTab value="school">School</HnTabsTab>
        <HnTabsTab value="club">Afternoon club</HnTabsTab>
      </HnTabsList>
      <HnTabsPanel value="daycare">
        <p>Places for children under seven.</p>
      </HnTabsPanel>
      <HnTabsPanel value="school">
        <p>Lessons, meals and holidays.</p>
      </HnTabsPanel>
      <HnTabsPanel value="club">
        <p>For the first two years of school.</p>
      </HnTabsPanel>
    </HnTabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const tab = (name: string) => canvas.getByRole('tab', { name })
    await userEvent.tab()
    await expect(tab('Daycare')).toHaveFocus()
    await expect(tab('Daycare')).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.keyboard('{ArrowRight}')
    await expect(tab('School')).toHaveFocus()
    await expect(
      await canvas.findByRole('tabpanel', { name: 'School' }),
    ).toHaveTextContent('Lessons, meals and holidays.')
    await expect(canvas.getAllByRole('tabpanel')).toHaveLength(1)
    await userEvent.keyboard('{End}')
    await expect(tab('Afternoon club')).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(tab('School')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    await expect(tab('Daycare')).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('tabpanel')).toHaveFocus()
  },
}

export const Small: Story = {
  render: () => (
    <HnTabs size="small" defaultValue="daycare">
      <HnTabsList aria-label="Services for children">
        <HnTabsTab value="daycare">Daycare</HnTabsTab>
        <HnTabsTab value="school">School</HnTabsTab>
        <HnTabsTab value="club">Afternoon club</HnTabsTab>
      </HnTabsList>
      <HnTabsPanel value="daycare">
        <p>Places for children under seven.</p>
      </HnTabsPanel>
      <HnTabsPanel value="school">
        <p>Lessons, meals and holidays.</p>
      </HnTabsPanel>
      <HnTabsPanel value="club">
        <p>For the first two years of school.</p>
      </HnTabsPanel>
    </HnTabs>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnTabs defaultValue="daycare">
      <HnTabsList aria-label="Services for children">
        <HnTabsTab value="daycare">Daycare</HnTabsTab>
        <HnTabsTab value="school" disabled>
          School
        </HnTabsTab>
        <HnTabsTab value="club">Afternoon club</HnTabsTab>
      </HnTabsList>
      <HnTabsPanel value="daycare">
        <p>Places for children under seven.</p>
      </HnTabsPanel>
      <HnTabsPanel value="school">
        <p>Lessons, meals and holidays.</p>
      </HnTabsPanel>
      <HnTabsPanel value="club">
        <p>For the first two years of school.</p>
      </HnTabsPanel>
    </HnTabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    await expect(
      canvas.getByRole('tab', { name: 'Afternoon club' }),
    ).toHaveFocus()
    await expect(canvas.getByRole('tab', { name: 'School' })).toBeDisabled()
    // `toBeVisible` looks only at the `hidden` attribute.
    const closed = canvas.getByText('Lessons, meals and holidays.')
    await expect(closed.checkVisibility()).toBe(false)
  },
}

/** Tabs that do not fit scroll. The open one is always visible. */
export const Many: Story = {
  render: () => (
    <div style={{ inlineSize: '24rem' }}>
      <HnTabs defaultValue="school">
        <HnTabsList aria-label="Services for children">
          <HnTabsTab value="daycare">Daycare</HnTabsTab>
          <HnTabsTab value="preschool">Preschool</HnTabsTab>
          <HnTabsTab value="school">School</HnTabsTab>
          <HnTabsTab value="club">Afternoon club</HnTabsTab>
          <HnTabsTab value="sports">Sports</HnTabsTab>
        </HnTabsList>
        <HnTabsPanel value="daycare">
          <p>Places.</p>
        </HnTabsPanel>
        <HnTabsPanel value="preschool">
          <p>For one year.</p>
        </HnTabsPanel>
        <HnTabsPanel value="school">
          <p>Lessons.</p>
        </HnTabsPanel>
        <HnTabsPanel value="club">
          <p>After school.</p>
        </HnTabsPanel>
        <HnTabsPanel value="sports">
          <p>Every week.</p>
        </HnTabsPanel>
      </HnTabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('.hn-tabs-scroll')
    await waitFor(() => expect(area?.scrollLeft).toBeGreaterThan(0))
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnTabs defaultValue="daycare">
      <HnTabsList aria-label="Services for children">
        <HnTabsTab value="daycare">Daycare</HnTabsTab>
        <HnTabsTab value="school">School</HnTabsTab>
        <HnTabsTab value="club">Afternoon club</HnTabsTab>
      </HnTabsList>
      <HnTabsPanel value="daycare">
        <p>Places for children under seven.</p>
      </HnTabsPanel>
      <HnTabsPanel value="school">
        <p>Lessons, meals and holidays.</p>
      </HnTabsPanel>
      <HnTabsPanel value="club">
        <p>For the first two years of school.</p>
      </HnTabsPanel>
    </HnTabs>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnTabs defaultValue="daycare">
      <HnTabsList aria-label="Services for children">
        <HnTabsTab value="daycare">Daycare</HnTabsTab>
        <HnTabsTab value="school">School</HnTabsTab>
        <HnTabsTab value="club">Afternoon club</HnTabsTab>
      </HnTabsList>
      <HnTabsPanel value="daycare">
        <p>Places for children under seven.</p>
      </HnTabsPanel>
      <HnTabsPanel value="school">
        <p>Lessons, meals and holidays.</p>
      </HnTabsPanel>
      <HnTabsPanel value="club">
        <p>For the first two years of school.</p>
      </HnTabsPanel>
    </HnTabs>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnTabs defaultValue="a">
        <HnTabsList aria-label="Services for children">
          <HnTabsTab value="a">
            Donaudampfschifffahrtsgesellschaftskapitän
          </HnTabsTab>
          <HnTabsTab value="b">Other old words</HnTabsTab>
        </HnTabsList>
        <HnTabsPanel value="a">
          <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
        </HnTabsPanel>
        <HnTabsPanel value="b">
          <p>More</p>
        </HnTabsPanel>
      </HnTabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-tabs')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnTabs defaultValue="daycare">
        <HnTabsList aria-label="الخدمات">
          <HnTabsTab value="daycare">الروضة</HnTabsTab>
          <HnTabsTab value="school">المدرسة</HnTabsTab>
        </HnTabsList>
        <HnTabsPanel value="daycare">
          <p>أماكن للأطفال.</p>
        </HnTabsPanel>
        <HnTabsPanel value="school">
          <p>الدروس والعطل.</p>
        </HnTabsPanel>
      </HnTabs>
    </div>
  ),
}
