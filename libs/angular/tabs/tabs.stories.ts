import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnTab, HnTabs } from './tabs'

const meta: Meta<HnTabs> = {
  title: 'Components/Tabs',
  component: HnTabs,
  subcomponents: { HnTab },
  // tabs.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnTab, HnTabs] })],
  parameters: { controls: { exclude: ['activeChange', 'aria-label'] } },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
}

export default meta

type Story = StoryObj<HnTabs>

/** Use the controls to try each input. */
export const Default: Story = {
  args: { size: 'medium', active: 'daycare' },
  render: (args) => ({
    props: args,
    template: `<hn-tabs aria-label="Services for children" [size]="size" [(active)]="active">
  <hn-tab key="daycare" label="Daycare"><p>Places for children under seven.</p></hn-tab>
  <hn-tab key="school" label="School"><p>Lessons, meals and holidays.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>For the first two years of school.</p></hn-tab>
</hn-tabs>`,
  }),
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
  render: () => ({
    template: `<hn-tabs aria-label="Services for children" size="small">
  <hn-tab key="daycare" label="Daycare"><p>Places for children under seven.</p></hn-tab>
  <hn-tab key="school" label="School"><p>Lessons, meals and holidays.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>For the first two years of school.</p></hn-tab>
</hn-tabs>`,
  }),
}

export const Disabled: Story = {
  render: () => ({
    template: `<hn-tabs aria-label="Services for children">
  <hn-tab key="daycare" label="Daycare"><p>Places for children under seven.</p></hn-tab>
  <hn-tab key="school" label="School" disabled><p>Lessons, meals and holidays.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>For the first two years of school.</p></hn-tab>
</hn-tabs>`,
  }),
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
  render: () => ({
    template: `<div style="inline-size: 24rem"><hn-tabs aria-label="Services for children" active="school">
  <hn-tab key="daycare" label="Daycare"><p>Places.</p></hn-tab>
  <hn-tab key="preschool" label="Preschool"><p>For one year.</p></hn-tab>
  <hn-tab key="school" label="School"><p>Lessons.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>After school.</p></hn-tab>
  <hn-tab key="sports" label="Sports"><p>Every week.</p></hn-tab>
</hn-tabs></div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('.hn-tabs-scroll')
    await waitFor(() => expect(area?.scrollLeft).toBeGreaterThan(0))
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-tabs aria-label="Services for children">
  <hn-tab key="daycare" label="Daycare"><p>Places for children under seven.</p></hn-tab>
  <hn-tab key="school" label="School"><p>Lessons, meals and holidays.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>For the first two years of school.</p></hn-tab>
</hn-tabs>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-tabs aria-label="Services for children">
  <hn-tab key="daycare" label="Daycare"><p>Places for children under seven.</p></hn-tab>
  <hn-tab key="school" label="School"><p>Lessons, meals and holidays.</p></hn-tab>
  <hn-tab key="club" label="Afternoon club"><p>For the first two years of school.</p></hn-tab>
</hn-tabs>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem"><hn-tabs aria-label="Services for children">
  <hn-tab key="a" label="Donaudampfschifffahrtsgesellschaftskapitän"><p>Donaudampfschifffahrtsgesellschaftskapitän</p></hn-tab>
  <hn-tab key="b" label="Other old words"><p>More</p></hn-tab>
</hn-tabs></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('hn-tabs')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><hn-tabs aria-label="الخدمات">
  <hn-tab key="daycare" label="الروضة"><p>أماكن للأطفال.</p></hn-tab>
  <hn-tab key="school" label="المدرسة"><p>الدروس والعطل.</p></hn-tab>
</hn-tabs></div>`,
  }),
}
