import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { COMPONENTS, type Progress } from './components'

function count(progress: Progress) {
  return COMPONENTS.filter((component) => component.progress === progress)
    .length
}

/** Lists every component in the scope of the system. */
@Component({
  selector: 'docs-status-page',
  template: `
    <main class="docs">
      <h1>Component status</h1>
      <p>
        {{ components.length }} components: {{ done }} done, {{ inReview }} in
        review, {{ inProgress }} in progress and {{ planned }} planned. A
        component is done when the owner has reviewed its accessibility.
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
          @for (component of components; track component.name) {
            <tr>
              <th scope="row">{{ component.name }}</th>
              <td>{{ component.group }}</td>
              <td>{{ component.origin }}</td>
              <td>{{ component.progress }}</td>
            </tr>
          }
        </tbody>
      </table>
    </main>
  `,
  styleUrl: '../docs.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPage {
  protected readonly components = COMPONENTS
  protected readonly done = count('Done')
  protected readonly inReview = count('In review')
  protected readonly inProgress = count('In progress')
  protected readonly planned = count('Planned')
}
