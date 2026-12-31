import '../docs.css'
import license from '../../../../../LICENSE?raw'
import notices from '../../../../../THIRD_PARTY_NOTICES.md?raw'
import reactNotices from '../../THIRD_PARTY_NOTICES.md?raw'

/** Shows the license files of the repository, so that the built Storybook includes them. */
export function NoticesPage() {
  return (
    <main className="docs">
      <h1>Licences</h1>
      <p>
        Hieno is an unofficial project. It is not affiliated with the City of
        Helsinki.
      </p>
      <h2>Hieno</h2>
      <pre>{license}</pre>
      <h2>Third parties</h2>
      <pre>{reactNotices}</pre>
      <pre>{notices}</pre>
    </main>
  )
}
