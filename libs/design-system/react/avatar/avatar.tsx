'use client'
import { Avatar } from '@base-ui/react/avatar'
import '@hieno/styles/avatar.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, createContext, use, useMemo } from 'react'
import { type PartProps, cx } from '../shared'

const AvatarContext = createContext({ name: '', hasPhoto: false })

/** The first letter. A string has two parts for some letters, but an array has one. */
const initial = (word: string) => Array.from(word)[0]?.toUpperCase() ?? ''

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/)
  const last = words.length > 1 ? words.at(-1) : undefined
  return initial(words[0] ?? '') + initial(last ?? '')
}

/** The size of an avatar. */
export type HnAvatarSize = 'small' | 'medium' | 'large'

export interface HnAvatarProps extends Omit<
  PartProps<Avatar.Root.Props>,
  'render'
> {
  /** The name of the person or organisation. Screen readers say it, and it has the initials. */
  name: string
  /** The size. */
  size?: HnAvatarSize
}

/**
 * Stands for a person or an organisation, with a photo or with initials. Without children it
 * shows the initials.
 */
export function HnAvatar({
  name,
  size = 'medium',
  className,
  children = <HnAvatarFallback />,
  ...props
}: HnAvatarProps) {
  return (
    <Avatar.Root
      role="img"
      aria-label={name}
      {...props}
      data-slot="avatar"
      data-size={size}
      className={cx('hn-avatar', className)}
      render={(root, { imageLoadingStatus }) => (
        <AvatarRoot
          {...root}
          name={name}
          hasPhoto={imageLoadingStatus === 'loaded'}
        />
      )}
    >
      {children}
    </Avatar.Root>
  )
}

function AvatarRoot({
  name,
  hasPhoto,
  ...props
}: ComponentProps<'span'> & { name: string; hasPhoto: boolean }) {
  const context = useMemo(() => ({ name, hasPhoto }), [name, hasPhoto])
  return (
    <AvatarContext value={context}>
      <span {...props} />
    </AvatarContext>
  )
}

export type HnAvatarFallbackProps = ComponentProps<'span'>

/**
 * What people see without a photo, until it has loaded, and when it cannot load. Without
 * children, these are the initials.
 */
export function HnAvatarFallback({
  className,
  style,
  children,
  ...props
}: HnAvatarFallbackProps) {
  const { name, hasPhoto } = use(AvatarContext)
  return (
    <span
      {...props}
      data-slot="avatar-fallback"
      className={cx('hn-avatar-fallback', className)}
      style={hasPhoto ? { ...style, visibility: 'hidden' } : style}
    >
      {children ?? initialsOf(name)}
    </span>
  )
}

export type HnAvatarImageProps = Omit<
  PartProps<Avatar.Image.Props>,
  'keepMounted'
>

/**
 * The photo, next to an `HnAvatarFallback`. People see it when it has loaded. It needs no
 * `alt`, because the avatar has the name.
 */
export function HnAvatarImage({
  className,
  style,
  ...props
}: HnAvatarImageProps) {
  return (
    <Avatar.Image
      alt=""
      {...props}
      data-slot="avatar-image"
      className={cx('hn-avatar-image', className)}
      style={({ imageLoadingStatus }) =>
        imageLoadingStatus === 'loaded'
          ? style
          : { ...style, visibility: 'hidden' }
      }
      // The browser loads the element itself, so `srcSet` and `loading` work.
      keepMounted
    />
  )
}
