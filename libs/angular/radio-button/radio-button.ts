import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core'
import { AbstractControl } from '@angular/forms'
import { FORM_FIELD } from '@angular/forms/signals'
import { hnIsRequired } from '@hieno/angular/field'
import { HnGroupRadio, HnSelectionGroup } from '@hieno/angular/selection-group'
import {
  BrnFieldControl,
  BrnFieldControlDescribedBy,
  provideBrnLabelable,
} from '@spartan-ng/brain/field'

let nextId = 0

/**
 * A native radio button with the Hieno appearance. Place each one in its own `hn-field`,
 * before its label, and all of them in a `hnSelectionGroup`.
 *
 * @import import { HnRadioButton } from '@hieno/angular/radio-button'
 */
@Component({
  selector: 'input[type=radio][hnRadioButton]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/radio-button.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideBrnLabelable(forwardRef(() => HnRadioButton)),
    { provide: HnGroupRadio, useExisting: forwardRef(() => HnRadioButton) },
  ],
  // Not `HnFieldControl`: the invalid and required states belong to the group.
  hostDirectives: [
    BrnFieldControl,
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    class: 'hn-radio-button',
    '[id]': 'id()',
    '[attr.name]': 'nativeName()',
  },
})
export class HnRadioButton implements HnGroupRadio {
  private readonly fieldControl = inject(BrnFieldControl, { self: true })
  private readonly group = inject(HnSelectionGroup, { optional: true })
  private readonly formField = inject(FORM_FIELD, {
    optional: true,
    self: true,
  })

  /** The native `id`. The label follows it. */
  readonly id = input(`hn-radio-button-${++nextId}`)

  /** The native `name`. By default all radio buttons in a group have the same one. */
  readonly name = input<string>()

  // Without a name in common, arrow keys do not work and each radio button is a tab stop.
  // Reactive Forms does not set one.
  protected readonly nativeName = computed(
    () =>
      this.name() ?? this.formField?.state().name() ?? this.group?.radioName,
  )

  /** @internal */
  readonly labelableId = this.id

  /** @internal */
  readonly boundControl = computed(() => {
    if (this.formField) return this.formField.field()

    // The state is a signal, and tells when Angular has found the control.
    this.fieldControl.controlState()
    const control = this.fieldControl.ngControl?.control
    return control instanceof AbstractControl ? control : undefined
  })

  /** @internal */
  isRequired(): boolean {
    return this.formField
      ? Boolean(this.formField.state().required?.())
      : hnIsRequired(this.fieldControl.ngControl?.control)
  }
}
