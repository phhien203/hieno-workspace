import '../docs.css'
import { COMPONENTS, type Progress } from './components'

function count(progress: Progress) {
  return COMPONENTS.filter((component) => component.progress === progress)
    .length
}

/** Lists every component in the scope of the system. */
export function StatusPage() {
  return (
    <main className="docs">
      <h1>Component status</h1>
      <p>
        {COMPONENTS.length} components: {count('Done')} done,{' '}
        {count('In review')} in review, {count('In progress')} in progress and{' '}
        {count('Planned')} planned. A component is done when the owner has
        reviewed its accessibility.
      </p>
      <p>
        HDS-based components adapt a component of the Helsinki Design System.
        Hieno Originals have no counterpart there. Hieno is an unofficial
        project and is not affiliated with the City of Helsinki.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Group</th>
            <th scope="col">Origin</th>
            <th scope="col">Progress</th>
          </tr>
        </thead>
        <tbody>
          {COMPONENTS.map((component) => (
            <tr key={component.name}>
              <th scope="row">{component.name}</th>
              <td>{component.group}</td>
              <td>{component.origin}</td>
              <td>{component.progress}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
