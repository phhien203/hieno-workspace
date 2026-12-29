import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnCheckbox } from '@hieno/angular/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { description, example } from '../.storybook/example'
import { LanguagesGroup } from './examples/languages-group'
import languagesGroupSource from './examples/languages-group.ts?raw'
import { ReactiveGroup } from './examples/reactive-group'
import reactiveGroupSource from './examples/reactive-group.ts?raw'
import { HnSelectionGroup } from './selection-group'

const meta: Meta<HnSelectionGroup> = {
  title: 'Components/Selection Group',
  component: HnSelectionGroup,
  subcomponents: { HnLegend, HnField, HnLabel, HnHelperText, HnFieldError },
  // selection-group.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnCheckbox,
        HnField,
        HnHelperText,
        HnLabel,
        HnLegend,
        HnRadioButton,
        HnSelectionGroup,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSelectionGroup>

/** The legend names the group, and its helper text describes it. */
export const Default: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup>
  <legend hnLegend>Topics</legend>
  <hn-field>
    <input type="checkbox" hnCheckbox checked />
    <label hnLabel>Culture</label>
  </hn-field>
  <hn-field>
    <input type="checkbox" hnCheckbox />
    <label hnLabel>Sports</label>
  </hn-field>
  <hn-field>
    <input type="checkbox" hnCheckbox />
    <label hnLabel>Nature</label>
  </hn-field>
  <hn-helper-text>You can change these later.</hn-helper-text>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('group', { name: 'Topics' })
    await expect(description(group)).toBe('You can change these later.')

    // Each checkbox is a tab stop.
    for (const name of ['Culture', 'Sports', 'Nature']) {
      await userEvent.tab()
      await expect(canvas.getByRole('checkbox', { name })).toHaveFocus()
    }
    await userEvent.tab()
  },
}

/** For a few short options. They wrap when there is no room. */
export const Horizontal: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup direction="horizontal">
  <legend hnLegend>Size</legend>
  <hn-field>
    <input type="radio" hnRadioButton value="small" />
    <label hnLabel>Small</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="medium" checked />
    <label hnLabel>Medium</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="large" />
    <label hnLabel>Large</label>
  </hn-field>
  <hn-helper-text>The size of the locker.</hn-helper-text>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const [small, medium] = canvasElement.querySelectorAll('hn-field')
    await expect(small?.getBoundingClientRect().top).toBe(
      medium?.getBoundingClientRect().top,
    )
  },
}

/** `required` marks the legend. Radio buttons in a form with a rule do this themselves. */
export const Required: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup required>
  <legend hnLegend>Topics</legend>
  <hn-field>
    <input type="checkbox" hnCheckbox />
    <label hnLabel>Culture</label>
  </hn-field>
  <hn-field>
    <input type="checkbox" hnCheckbox />
    <label hnLabel>Sports</label>
  </hn-field>
  <hn-helper-text>Choose at least one.</hn-helper-text>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('legend') as HTMLElement
    await expect(getComputedStyle(legend, '::after').content).toContain('*')
    // The options themselves are not required.
    const label = canvasElement.querySelector('label') as HTMLElement
    await expect(getComputedStyle(label, '::after').content).toBe('none')
  },
}

/** The native `disabled` attribute disables every option. */
export const Disabled: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup disabled>
  <legend hnLegend>Topics</legend>
  <hn-field>
    <input type="checkbox" hnCheckbox checked />
    <label hnLabel>Culture</label>
  </hn-field>
  <hn-field>
    <input type="checkbox" hnCheckbox />
    <label hnLabel>Sports</label>
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    for (const box of within(canvasElement).getAllByRole('checkbox')) {
      await expect(box).toBeDisabled()
    }
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A group with Signal Forms. The error waits until people leave the whole group. */
export const Invalid: Story = {
  ...example(LanguagesGroup, languagesGroupSource),
  render: () => ({ template: `<app-languages-group />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const message = 'Choose the languages that you speak'
    const group = canvas.getByRole('group')

    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole('checkbox', { name: 'Swedish' }),
    ).toHaveFocus()
    await expect(canvas.queryByText(message)).toBeNull()

    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await waitFor(() =>
      expect(description(group)).toBe(`Choose at least one. ${message}`),
    )
    await expect(canvas.getByRole('checkbox', { name: 'Finnish' })).toHaveStyle(
      { borderTopColor: 'rgb(176, 16, 56)' },
    )

    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull())
    await userEvent.keyboard(' ')
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
  },
}

/** The same group with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveGroup, reactiveGroupSource),
  render: () => ({ template: `<app-reactive-group />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Choose the languages that you speak'),
    ).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <fieldset hnSelectionGroup direction="horizontal" required>
    <legend hnLegend>المواضيع</legend>
    <hn-field>
      <input type="checkbox" hnCheckbox checked />
      <label hnLabel>الثقافة</label>
    </hn-field>
    <hn-field>
      <input type="checkbox" hnCheckbox />
      <label hnLabel>الرياضة</label>
    </hn-field>
  </fieldset>
</div>`,
  }),
}

/** Options next to each other wrap in a narrow place. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <fieldset hnSelectionGroup direction="horizontal">
    <legend hnLegend>Topics that the association wants to receive news about</legend>
    <hn-field>
      <input type="checkbox" hnCheckbox />
      <label hnLabel>Culture and events for children</label>
    </hn-field>
    <hn-field>
      <input type="checkbox" hnCheckbox />
      <label hnLabel>Sports facilities and their opening hours</label>
    </hn-field>
    <hn-helper-text>We send at most one message in a week for each topic.</hn-helper-text>
  </fieldset>
</div>`,
  }),
}
