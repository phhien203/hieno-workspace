'use client'
import '@hieno/styles/file-input.css'
import '@hieno/tokens/tokens.css'
import {
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  type Ref,
  useRef,
  useState,
} from 'react'
import { FieldControl } from '../field/field-control'
import {
  cx,
  flag,
  useControllable,
  useFormReset,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '../shared'
import { type HnFileInputTexts, useFileInputTexts } from './file-input-texts'
import { formatSize, isAccepted, isSameFile, updateNativeFiles } from './files'

interface RejectedFile {
  readonly name: string
  readonly reason: 'type' | 'size'
}

const NO_FILES: readonly File[] = []

export interface HnFileInputProps extends Omit<
  ComponentProps<'input'>,
  'children' | 'defaultValue' | 'ref' | 'type' | 'value'
> {
  /** The chosen files, when the app decides. It is a list also when people can choose only one. */
  value?: readonly File[]
  /** The files at first, when the app does not decide. */
  defaultValue?: readonly File[]
  /** Runs when people add or remove files. */
  onValueChange?: (files: readonly File[]) => void
  /** The largest size of one file, in bytes. */
  maxSize?: number
  /** Shows only the list of files. Browsers have no read-only file input. */
  readOnly?: boolean
  /** Shows a larger area, so that people see that they can drop files on it. */
  dropArea?: boolean
  /** The language of the file sizes, such as `fi-FI`. */
  locale?: string
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnFileInputTexts>
  ref?: Ref<HTMLInputElement>
}

/**
 * Lets people choose files with a native `<input type="file">`, and lists the files with a button
 * to remove each. People can also drop files on it. Place it in an `HnField`.
 *
 * `className` and `style` are for the element around all of it. Everything else goes to the
 * native input.
 */
export function HnFileInput({
  value,
  defaultValue = NO_FILES,
  onValueChange,
  maxSize,
  readOnly = false,
  dropArea = false,
  locale = 'en-US',
  texts,
  accept = '',
  multiple = false,
  required,
  className,
  style,
  ref,
  onBlur,
  onChange,
  ...props
}: HnFileInputProps) {
  const allTexts = useFileInputTexts(texts)
  const [files, setFiles] = useControllable(value, defaultValue, onValueChange)
  // The files of the last choice that were not added.
  const [rejected, setRejected] = useState<readonly RejectedFile[]>([])
  // Not set at first, because nobody needs to hear about files that were already there.
  const [lastChange, setLastChange] = useState<'choice' | File>()
  const [isDraggedOver, setIsDraggedOver] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const latestFiles = useRef(files)

  useIsomorphicLayoutEffect(() => {
    latestFiles.current = files
    const input = inputRef.current
    if (input && updateNativeFiles(input, files)) {
      // The field reads the native input again.
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })

  useFormReset(inputRef, () => {
    setRejected([])
    setLastChange(undefined)
    if (value === undefined) setFiles(defaultValue)
    // The browser empties the native input after this event.
    setTimeout(() => {
      if (inputRef.current) {
        updateNativeFiles(inputRef.current, latestFiles.current)
      }
    })
  })

  const add = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const chosen = [...(input.files ?? [])]
    // People can close the file dialog without choosing.
    if (chosen.length === 0 || readOnly) {
      updateNativeFiles(input, files)
      return
    }

    // The dialog helps people to choose the right type, but they can turn that off, and it does
    // not apply to files that they drop.
    const reasonToReject = (file: File) => {
      if (!isAccepted(file, accept)) return 'type'
      return maxSize !== undefined && file.size > maxSize ? 'size' : undefined
    }
    const current = multiple ? files : NO_FILES
    const added = chosen.filter(
      (file) =>
        !reasonToReject(file) &&
        !current.some((other) => isSameFile(file, other)),
    )
    const next = added.length > 0 ? [...current, ...added] : files

    setRejected(
      chosen.flatMap((file) => {
        const reason = reasonToReject(file)
        return reason ? { name: file.name, reason } : []
      }),
    )
    setLastChange('choice')
    if (next !== files) setFiles(next)
    // Now, because the field reads the native input after this.
    updateNativeFiles(input, next)
    onChange?.(event)
  }

  const remove = (file: File, index: number) => {
    // The button goes away, so focus has to move before that. Otherwise it would look as if
    // people left the field.
    const buttons =
      hostRef.current?.querySelectorAll<HTMLElement>('.hn-file-input-remove') ??
      []
    const target = buttons[index + 1] ?? buttons[index - 1] ?? inputRef.current
    target?.focus()

    setRejected([])
    setLastChange(file)
    setFiles(files.filter((other) => other !== file))
  }

  const explain = ({ name, reason }: RejectedFile) =>
    reason === 'size'
      ? allTexts.tooLarge(name, formatSize(maxSize ?? 0, locale))
      : allTexts.wrongType(name, accept.replace(/\s*,\s*/g, ', '))

  let status = ''
  if (lastChange instanceof File) status = allTexts.removed(lastChange.name)
  else if (lastChange && files.length > 0) {
    status = allTexts.chosen(files.length)
  }

  // The field knows whether the control is disabled, and what its label is. The native input
  // covers the area, so the browser itself handles clicks and drops.
  return (
    <FieldControl
      data-slot="file-input"
      {...props}
      ref={useMergedRefs<HTMLElement>(
        inputRef as Ref<HTMLElement>,
        ref as Ref<HTMLElement>,
      )}
      type="file"
      accept={accept || undefined}
      multiple={multiple}
      // People cannot add a file that is missing.
      required={required && !readOnly}
      onChange={add}
      onBlur={(event: FocusEvent<HTMLInputElement>) => {
        // The file dialog takes focus from the window, but not from the input.
        if (event.currentTarget.ownerDocument.activeElement === event.target) {
          event.stopPropagation()
          return
        }
        onBlur?.(event)
      }}
      render={(inputProps, { disabled }) => (
        <div
          ref={hostRef}
          className={cx('hn-file-input', className)}
          style={style}
          data-drop-area={flag(dropArea)}
          data-readonly={flag(readOnly)}
          data-dragging={flag(isDraggedOver && !disabled)}
        >
          <div
            className="hn-file-input-area"
            onDragEnter={() => setIsDraggedOver(true)}
            onDragLeave={() => setIsDraggedOver(false)}
            onDrop={() => setIsDraggedOver(false)}
          >
            <span className="hn-file-input-prompt" aria-hidden="true">
              {dropArea && <span>{allTexts.drop}</span>}
              <span className="hn-file-input-button">
                {multiple ? allTexts.chooseSeveral : allTexts.choose}
              </span>
            </span>
            <input {...inputProps} className="hn-file" />
          </div>
          <div className="hn-file-input-messages" aria-live="polite">
            {rejected.map((file, index) => (
              <p key={index} className="hn-field-error-message">
                {explain(file)}
              </p>
            ))}
          </div>
          <span className="hn-file-input-status" aria-live="polite">
            {status}
          </span>
          {files.length > 0 && (
            <ul
              className="hn-file-input-list"
              role="list"
              aria-labelledby={inputProps['aria-labelledby']}
            >
              {files.map((file, index) => (
                <li
                  key={`${file.name} ${file.size} ${file.lastModified}`}
                  className="hn-file-input-file"
                >
                  <span className="hn-file-input-name">{file.name}</span>{' '}
                  <span className="hn-file-input-size">
                    {formatSize(file.size, locale)}
                  </span>
                  {!readOnly && (
                    <button
                      className="hn-file-input-remove"
                      type="button"
                      aria-label={allTexts.remove(file.name)}
                      disabled={disabled}
                      // Safari does not move focus to a button that people press, so it would
                      // look as if they left the field.
                      onMouseDown={(event) => {
                        event.preventDefault()
                        event.currentTarget.focus()
                      }}
                      onClick={() => remove(file, index)}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    />
  )
}
