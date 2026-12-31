'use client'
import '@hieno/styles/questionnaire.css'
import '@hieno/tokens/tokens.css'
import {
  Children,
  type ComponentProps,
  type FormEvent,
  Fragment,
  type ReactElement,
  type ReactNode,
  type RefObject,
  createContext,
  isValidElement,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import { HnButton } from '../button'
import { HnProgress } from '../progress'
import {
  cx,
  useControllable,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '../shared'
import {
  type HnQuestionnaireTexts,
  useQuestionnaireTexts,
} from './questionnaire-texts'

const CONTROLS =
  'input:not([type=hidden], :disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)'

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** What the questionnaire can do with a question. */
interface Handle {
  readonly focus: () => void
  /** Moves focus to the first control with an error. */
  readonly focusError: () => void
  /** Whether the answer is valid. An error appears. */
  readonly check: () => boolean | Promise<boolean>
  readonly skip: () => void
}

const QuestionContext = createContext<{
  readonly positionId?: string
  readonly isCurrent: boolean
  readonly register: (handle: Handle) => () => void
}>({ isCurrent: true, register: () => () => undefined })

/** The questions, also those in a fragment. */
function flatten(
  children: ReactNode,
): ReactElement<Partial<HnQuestionProps>>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<Partial<HnQuestionProps>>(child)) return []
    return child.type === Fragment ? flatten(child.props.children) : [child]
  })
}

export interface HnQuestionnaireProps extends ComponentProps<'div'> {
  /** The index of the question that people see, when the app decides. The first one is 0. */
  selected?: number
  /** The index of the first question that people see, when the app does not decide. */
  defaultSelected?: number
  /** Runs when people go to another question. */
  onSelectedChange?: (index: number) => void
  /**
   * Runs when people send the last question and every answer is valid. It gets the values of all
   * controls with a `name`.
   */
  onFinished?: (answers: FormData) => void
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnQuestionnaireTexts>
  /** The questions. Each child is one `HnQuestion`. */
  children?: ReactNode
}

/**
 * Asks questions one after the other. Each `HnQuestion` inside it holds the form controls of one
 * question. It has a `<form>` of its own, so do not put it in another one.
 */
export function HnQuestionnaire({
  selected: selectedProp,
  defaultSelected = 0,
  onSelectedChange,
  onFinished,
  texts,
  className,
  children,
  ...props
}: HnQuestionnaireProps) {
  const allTexts = useQuestionnaireTexts(texts)
  const positionId = useId()
  const [selected, setSelected] = useControllable(
    selectedProp,
    defaultSelected,
    onSelectedChange,
  )
  const handles = useRef<(Handle | undefined)[]>([])
  const isChecking = useRef(false)
  // What gets focus after the next render. The browser cannot focus a question that is hidden.
  const [focus, setFocus] = useState<{ readonly on: 'question' | 'error' }>()

  const questions = flatten(children)
  // Questions can go away while people answer.
  const index = Math.max(0, Math.min(selected, questions.length - 1))
  const isLast = index === questions.length - 1

  // For the code that runs after a check, which can take a while.
  const latest = useRef({ index, count: questions.length, onFinished })
  useIsomorphicLayoutEffect(() => {
    latest.current = { index, count: questions.length, onFinished }
  })

  useEffect(() => {
    if (!focus) return
    const question = handles.current[latest.current.index]
    if (focus.on === 'error') question?.focusError()
    else question?.focus()
  }, [focus])

  const goTo = (next: number) => {
    setSelected(next)
    setFocus({ on: 'question' })
  }

  const goOn = async (form: HTMLFormElement, checked?: number) => {
    const { index, count } = latest.current
    if (index < count - 1) {
      goTo(index + 1)
      return
    }
    // The app can open any question, and an answer can make another one invalid.
    for (let other = 0; other < count; other++) {
      if (other === checked) continue
      const result = handles.current[other]?.check() ?? true
      if (typeof result === 'boolean' ? result : await result) continue
      setSelected(other)
      setFocus({ on: 'error' })
      return
    }
    latest.current.onFinished?.(new FormData(form))
  }

  /** Does one thing at a time, because a check can wait for a server. */
  const once = async (action: () => Promise<void>) => {
    if (isChecking.current) return
    isChecking.current = true
    try {
      await action()
    } finally {
      isChecking.current = false
    }
  }

  const next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    void once(async () => {
      const result = handles.current[index]?.check() ?? true
      const isValid = typeof result === 'boolean' ? result : await result
      // People can go back during a check that takes a while.
      if (latest.current.index !== index) return
      if (isValid) await goOn(form, index)
      else setFocus({ on: 'error' })
    })
  }

  return (
    <div
      {...props}
      data-slot="questionnaire"
      className={cx('hn-questionnaire', className)}
    >
      <form className="hn-questionnaire-form" noValidate onSubmit={next}>
        <div className="hn-questionnaire-progress">
          <p className="hn-questionnaire-position" id={positionId}>
            {allTexts.position(index + 1, questions.length)}
          </p>
          <HnProgress
            aria-hidden="true"
            max={questions.length}
            value={index + 1}
          />
        </div>
        {questions.map((question, questionIndex) => (
          <QuestionPlace
            key={question.key}
            index={questionIndex}
            handles={handles}
            isCurrent={questionIndex === index}
            positionId={positionId}
          >
            {question}
          </QuestionPlace>
        ))}
        <div className="hn-questionnaire-actions">
          {index > 0 && (
            <HnButton
              type="button"
              variant="secondary"
              onClick={() => goTo(index - 1)}
            >
              {allTexts.back}
            </HnButton>
          )}
          {questions[index]?.props.optional && (
            <HnButton
              type="button"
              variant="supplementary"
              onClick={(event) => {
                const { form } = event.currentTarget as HTMLButtonElement
                void once(async () => {
                  // The app removes the answer before the check of the last question.
                  flushSync(() => handles.current[index]?.skip())
                  if (form) await goOn(form)
                })
              }}
            >
              {allTexts.skip}
            </HnButton>
          )}
          <HnButton type="submit">
            {isLast ? allTexts.send : allTexts.next}
          </HnButton>
        </div>
      </form>
    </div>
  )
}

function QuestionPlace({
  index,
  handles,
  isCurrent,
  positionId,
  children,
}: {
  index: number
  handles: RefObject<(Handle | undefined)[]>
  isCurrent: boolean
  positionId: string
  children: ReactNode
}) {
  const context = useMemo(
    () => ({
      positionId,
      isCurrent,
      register(handle: Handle) {
        const all = handles.current
        all[index] = handle
        return () => {
          if (all[index] === handle) all[index] = undefined
        }
      },
    }),
    [handles, index, isCurrent, positionId],
  )
  return <QuestionContext value={context}>{children}</QuestionContext>
}

export interface HnQuestionProps extends ComponentProps<'div'> {
  /** Whether people can skip the question. */
  optional?: boolean
  /** Runs when people skip the question. Remove an answer that they already gave. */
  onSkipped?: () => void
  /**
   * Checks the answer when people want to go on, after the native rules and the rules of the
   * fields. People stay at the question when it returns `false`, and while a promise waits. A
   * form library has such a function, such as `() => trigger('email')`.
   */
  check?: () => boolean | Promise<boolean>
}

/** One question, in an `HnQuestionnaire`. People go on only when its controls are valid. */
export function HnQuestion({
  // The questionnaire reads it.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  optional: _optional,
  onSkipped,
  check,
  className,
  ref,
  ...props
}: HnQuestionProps) {
  const { positionId, isCurrent, register } = use(QuestionContext)
  const hostRef = useRef<HTMLDivElement>(null)

  useIsomorphicLayoutEffect(() =>
    register({
      focus: () => hostRef.current?.focus(),
      focusError() {
        const host = hostRef.current
        const invalid = host?.querySelector<HTMLElement>('[aria-invalid=true]')
        const control = invalid?.matches(CONTROLS)
          ? invalid
          : (invalid ?? host)?.querySelector<HTMLElement>(CONTROLS)
        ;(control ?? host)?.focus()
      },
      check() {
        const controls = [
          ...(hostRef.current?.querySelectorAll<NativeControl>(
            'input, select, textarea',
          ) ?? []),
        ]
        // Every one of them, so that all errors of the question appear.
        const isValid = controls
          .map((control) => control.checkValidity())
          .every(Boolean)
        return isValid && (check?.() ?? true)
      },
      skip: () => onSkipped?.(),
    }),
  )

  return (
    <div
      role="group"
      aria-labelledby={positionId}
      {...props}
      ref={useMergedRefs(hostRef, ref)}
      data-slot="question"
      className={cx('hn-question', className)}
      tabIndex={-1}
      hidden={!isCurrent}
    />
  )
}
