import type { CSSProperties } from 'react'
import data from '@hieno/tokens/tokens.json'
import '../docs.css'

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
function sampleStyle({ group, name }: Token): CSSProperties {
  const value = `var(${name})`
  switch (group) {
    case 'color':
      return { backgroundColor: value }
    case 'spacing':
    case 'layout-spacing':
    case 'size':
      return { inlineSize: value }
    case 'breakpoint':
    case 'container-width':
      // One eighth of the real width, so that the widest one fits.
      return { inlineSize: `calc(${value} / 8)` }
    case 'border-width':
      return { borderBlockStartWidth: value }
    case 'shadow':
      return { boxShadow: value }
    case 'font-family':
      return { fontFamily: value }
    case 'font-size':
      return { fontSize: value }
    case 'font-weight':
      return { fontWeight: value }
    case 'line-height':
      return { lineHeight: value }
    default:
      throw new Error(`"${group}" has no sample`)
  }
}

const TIERS = [
  {
    tier: 'role',
    heading: 'Role Tokens',
    introduction: 'Named purposes. Components use only these.',
  },
  {
    tier: 'primitive',
    heading: 'Primitive Tokens',
    introduction: 'Raw values that Role Tokens point to.',
  },
]

const tokens: Token[] = data

interface TokenPageProps {
  heading: string
  category: string
}

/** Shows every token of one category, from the data that the tokens build generates. */
export function TokenPage({ heading, category }: TokenPageProps) {
  return (
    <main className="docs">
      <h1>{heading}</h1>
      {TIERS.map(({ tier, heading, introduction }) => (
        <section key={tier} style={{ display: 'contents' }}>
          <h2>{heading}</h2>
          <p>{introduction}</p>
          <table>
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Name</th>
                <th scope="col">Value</th>
                {tier === 'role' && (
                  <>
                    <th scope="col">Points to</th>
                    <th scope="col">Purpose</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {tokens
                .filter(
                  (token) => token.category === category && token.tier === tier,
                )
                .map((token) => (
                  <tr key={token.name}>
                    <td>
                      <div
                        className="docs-sample"
                        aria-hidden="true"
                        data-group={token.group}
                        style={sampleStyle(token)}
                      >
                        {category === 'typography' && (
                          <>
                            Hieno
                            <br />
                            Aa Åå 123
                          </>
                        )}
                      </div>
                    </td>
                    <th scope="row">
                      <code>{token.name}</code>
                    </th>
                    <td>{token.value}</td>
                    {tier === 'role' && (
                      <>
                        <td>
                          <code>{token.reference}</code>
                        </td>
                        <td>{token.description}</td>
                      </>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}
    </main>
  )
}
