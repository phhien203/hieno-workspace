# @hieno/react

The React components of the [Hieno Design System](../../../README.md), on [Base UI](https://base-ui.com), with the conventions of [shadcn/ui](https://ui.shadcn.com) and plain CSS. React 19 and a bundler that handles CSS are required.

```tsx
import { HnButton } from '@hieno/react/button'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'

export function Newsletter() {
  return (
    <form>
      <HnField>
        <HnLabel>Email</HnLabel>
        <HnInput type="email" name="email" required />
        <HnFieldError />
      </HnField>
      <HnButton>Subscribe</HnButton>
    </form>
  )
}
```

The documentation is in [Storybook](https://hieno-react-design-system.vercel.app).
