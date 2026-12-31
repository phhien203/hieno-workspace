'use client'
import {
  HnAccordion,
  HnAccordionContent,
  type HnAccordionHeadingLevel,
  HnAccordionTrigger,
} from '../accordion'
import { HnCheckbox } from '../checkbox'
import { HnField, HnHelperText, HnLabel } from '../field'
import { HnTable } from '../table'
import { useConsentContext } from './cookie-consent'
import type { HnCookieConsentTexts } from './cookie-consent-texts'
import type { HnCookieGroup, HnCookieItem } from './record'

/** The groups of the app, with the cookie of the component itself in the first required one. */
function useGroups(texts: HnCookieConsentTexts): readonly HnCookieGroup[] {
  const { consent, cookieName, maxAgeDays } = useConsentContext()
  const { groups, site } = consent
  const own: HnCookieItem = {
    name: cookieName,
    storage: 'cookie',
    purpose: texts.ownPurpose,
    provider: site,
    duration: texts.days(maxAgeDays),
  }
  const first = groups.find(({ required }) => required)
  if (!first) {
    const { necessary: label, necessaryDescription: description } = texts
    return [
      { id: cookieName, label, description, required: true, items: [own] },
      ...groups,
    ]
  }
  if (first.items.some(({ name }) => name === cookieName)) return groups
  return groups.map((group) =>
    group === first ? { ...group, items: [own, ...group.items] } : group,
  )
}

/** The groups with their checkboxes and their items. @internal */
export function CookieGroups({
  headingLevel,
  selection,
  onSelectionChange,
  texts,
}: {
  /** The level of the headings above the items. */
  headingLevel: HnAccordionHeadingLevel
  /** The ids of the optional groups that people want to accept. */
  selection: readonly string[]
  onSelectionChange: (selection: readonly string[]) => void
  texts: HnCookieConsentTexts
}) {
  return (
    <ul className="hn-cookie-groups" role="list">
      {useGroups(texts).map((group) => (
        <li key={group.id}>
          {group.required ? (
            <>
              <div className="hn-cookie-group-label">
                {group.label}{' '}
                <span className="hn-cookie-group-required">
                  {texts.required}
                </span>
              </div>
              <div>{group.description}</div>
            </>
          ) : (
            <HnField>
              <HnCheckbox
                checked={selection.includes(group.id)}
                onCheckedChange={(isChecked) =>
                  onSelectionChange(
                    isChecked
                      ? [...selection, group.id]
                      : selection.filter((id) => id !== group.id),
                  )
                }
              />
              <HnLabel className="hn-cookie-group-label">{group.label}</HnLabel>
              <HnHelperText>{group.description}</HnHelperText>
            </HnField>
          )}
          {group.items.length > 0 && (
            <HnAccordion size="small">
              <HnAccordionTrigger headingLevel={headingLevel}>
                {texts.items(group.label, group.items.length)}
              </HnAccordionTrigger>
              <HnAccordionContent closeButton={false}>
                <Items group={group} texts={texts} />
              </HnAccordionContent>
            </HnAccordion>
          )}
        </li>
      ))}
    </ul>
  )
}

function Items({
  group: { items, label },
  texts,
}: {
  group: HnCookieGroup
  texts: HnCookieConsentTexts
}) {
  return (
    <HnTable dense variant="secondary" aria-label={label}>
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">{texts.name}</th>
            <th scope="col">{texts.storage}</th>
            <th scope="col">{texts.purpose}</th>
            <th scope="col">{texts.provider}</th>
            <th scope="col">{texts.duration}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index}>
              <th scope="row">{item.name}</th>
              <td>{texts.storages[item.storage]}</td>
              <td>{item.purpose}</td>
              <td>{item.provider}</td>
              <td>{item.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </HnTable>
  )
}
