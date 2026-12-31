import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core'
import data from '@hieno/tokens/tokens.json'

interface Token {
  name: string
  tier: string
  category: string
  group: string
  value: string
  reference?: string
  description?: string
}

/** The style that makes a sample show its token. The other styles are in docs.css. */
function sampleStyle({ group, name }: Token): Record<string, string> {
  const value = `var(${name})`
  switch (group) {
    case 'color':
      return { 'background-color': value }
    case 'spacing':
    case 'layout-spacing':
    case 'size':
      return { 'inline-size': value }
    case 'breakpoint':
    case 'container-width':
      // One eighth of the real width, so that the widest one fits.
      return { 'inline-size': `calc(${value} / 8)` }
    case 'border-width':
      return { 'border-block-start-width': value }
    case 'shadow':
      return { 'box-shadow': value }
    case 'font-family':
    case 'font-size':
    case 'font-weight':
    case 'line-height':
      return { [group]: value }
    default:
      throw new Error(`"${group}" has no sample`)
  }
}

const tokens = data.map((token: Token) => ({
  ...token,
  sampleStyle: sampleStyle(token),
}))

/** Shows every token of one category, from the data that the tokens build generates. */
@Component({
  selector: 'docs-token-page',
  template: `
    <main class="docs">
      <h1>{{ heading() }}</h1>

      @for (tier of tiers(); track tier.heading) {
        <h2>{{ tier.heading }}</h2>
        <p>{{ tier.introduction }}</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Sample</th>
              <th scope="col">Name</th>
              <th scope="col">Value</th>
              @if (tier.isRole) {
                <th scope="col">Points to</th>
                <th scope="col">Purpose</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (token of tier.tokens; track token.name) {
              <tr>
                <td>
                  <div
                    class="docs-sample"
                    aria-hidden="true"
                    [attr.data-group]="token.group"
                    [style]="token.sampleStyle"
                  >
                    @if (category() === 'typography') {
                      Hieno<br />Aa Åå 123
                    }
                  </div>
                </td>
                <th scope="row">
                  <code>{{ token.name }}</code>
                </th>
                <td>{{ token.value }}</td>
                @if (tier.isRole) {
                  <td>
                    <code>{{ token.reference }}</code>
                  </td>
                  <td>{{ token.description }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      }
    </main>
  `,
  styleUrl: '../docs.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokenPage {
  readonly heading = input.required<string>()
  readonly category = input.required<string>()

  protected readonly tiers = computed(() => {
    const inCategory = tokens.filter(
      (token) => token.category === this.category(),
    )
    return [
      {
        heading: 'Role Tokens',
        introduction: 'Named purposes. Components use only these.',
        isRole: true,
        tokens: inCategory.filter((token) => token.tier === 'role'),
      },
      {
        heading: 'Primitive Tokens',
        introduction: 'Raw values that Role Tokens point to.',
        isRole: false,
        tokens: inCategory.filter((token) => token.tier === 'primitive'),
      },
    ]
  })
}
