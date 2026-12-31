import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
} from '@angular/core'
import { HN_TRACE_TEXTS, type HnTraceTexts } from './trace-texts'

/** How far a step is. */
export type HnTraceStepState = 'pending' | 'running' | 'done' | 'error'

let nextId = 0

/**
 * What an assistant or another automatic process did, as a list of steps that people open when
 * they want to check it.
 *
 * @import import { HnTrace, HnTraceStep } from '@hieno/angular/trace'
 */
@Component({
  selector: 'hn-trace',
  template: `
    <button
      class="hn-trace-button"
      type="button"
      [attr.aria-controls]="id"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      {{ label() }}
    </button>
    <div
      class="hn-trace-content"
      [id]="id"
      [attr.hidden]="open() ? null : 'until-found'"
      (beforematch)="open.set(true)"
    >
      <div class="hn-trace-list" role="list"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/trace.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-trace' },
})
export class HnTrace {
  private readonly sharedTexts = inject(HN_TRACE_TEXTS)
  protected readonly id = `hn-trace-${nextId++}`

  /** What happened, in a few words. People press it to see the steps. */
  readonly label = input.required<string>()

  /** Whether people see the steps. Use `[(open)]` to follow it. */
  readonly open = model(false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnTraceTexts>>({})

  /** @internal */
  readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
}

/** One step, in an `hn-trace`. Its content is below the label. */
@Component({
  selector: 'hn-trace-step',
  template: `
    <span class="hn-trace-icon" aria-hidden="true"></span>
    <div class="hn-trace-text">
      <span class="hn-trace-label">{{ label() }}</span>&ngsp;<span
        class="hn-trace-state"
        [class.hn-visually-hidden]="state() !== 'error'"
        >{{ stateText() }}</span
      >&ngsp;
      @if (detail(); as detail) {
        <span class="hn-trace-detail">{{ detail }}</span>&ngsp;
      }
      <div class="hn-trace-result"><ng-content /></div>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-trace-step',
    role: 'listitem',
    '[attr.data-state]': 'state()',
  },
})
export class HnTraceStep {
  private readonly trace = inject(HnTrace)

  /** What happens in the step. */
  readonly label = input.required<string>()

  /** How far the step is. People see an icon, and screen readers say it. */
  readonly state = input<HnTraceStepState>('done')

  /** A short text after the label, such as how long the step took. */
  readonly detail = input<string>()

  protected readonly stateText = computed(
    () => this.trace.allTexts()[this.state()],
  )
}
