import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { NgIcon } from '@ng-icons/core'
import {
  lucideArrowDown,
  lucideArrowLeft,
  lucideArrowRight,
  lucideArrowUp,
  lucideArrowUpDown,
  lucideCalendar,
  lucideCheck,
  lucideChevronDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideChevronUp,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCircleQuestionMark,
  lucideClock,
  lucideCopy,
  lucideDownload,
  lucideEllipsis,
  lucideExternalLink,
  lucideEye,
  lucideEyeOff,
  lucideFile,
  lucideGlobe,
  lucideInfo,
  lucideMenu,
  lucideMinus,
  lucidePlus,
  lucideSearch,
  lucideTrash2,
  lucideTriangleAlert,
  lucideUpload,
  lucideUser,
  lucideX,
} from '@ng-icons/lucide'

// The icons chosen for the system. Add an icon here when a component needs it.
const ICONS = [
  ['lucideArrowDown', lucideArrowDown, 'Sorted in descending order'],
  ['lucideArrowLeft', lucideArrowLeft, 'Go back'],
  ['lucideArrowRight', lucideArrowRight, 'Go forward, or follow a link'],
  [
    'lucideArrowUp',
    lucideArrowUp,
    'Sorted in ascending order, or back to the top',
  ],
  ['lucideArrowUpDown', lucideArrowUpDown, 'Can be sorted'],
  ['lucideCalendar', lucideCalendar, 'Choose a date'],
  ['lucideCheck', lucideCheck, 'Selected or completed'],
  ['lucideChevronDown', lucideChevronDown, 'Open a list or a section'],
  ['lucideChevronLeft', lucideChevronLeft, 'Previous page or item'],
  ['lucideChevronRight', lucideChevronRight, 'Next page or item'],
  ['lucideChevronUp', lucideChevronUp, 'Close a list or a section'],
  ['lucideCircleAlert', lucideCircleAlert, 'Alert'],
  ['lucideCircleCheck', lucideCircleCheck, 'Success'],
  ['lucideCircleQuestionMark', lucideCircleQuestionMark, 'More information'],
  ['lucideClock', lucideClock, 'Choose a time'],
  ['lucideCopy', lucideCopy, 'Copy'],
  ['lucideDownload', lucideDownload, 'Download a file'],
  ['lucideEllipsis', lucideEllipsis, 'More actions'],
  ['lucideExternalLink', lucideExternalLink, 'Link to another site'],
  ['lucideEye', lucideEye, 'Show a password'],
  ['lucideEyeOff', lucideEyeOff, 'Hide a password'],
  ['lucideFile', lucideFile, 'File'],
  ['lucideGlobe', lucideGlobe, 'Choose a language'],
  ['lucideInfo', lucideInfo, 'Information'],
  ['lucideMenu', lucideMenu, 'Open the navigation'],
  ['lucideMinus', lucideMinus, 'Decrease, or partly selected'],
  ['lucidePlus', lucidePlus, 'Increase or add'],
  ['lucideSearch', lucideSearch, 'Search'],
  ['lucideTrash2', lucideTrash2, 'Delete'],
  ['lucideTriangleAlert', lucideTriangleAlert, 'Error'],
  ['lucideUpload', lucideUpload, 'Upload a file'],
  ['lucideUser', lucideUser, 'Account'],
  ['lucideX', lucideX, 'Close, clear or remove'],
].map(([name, svg, purpose]) => ({ name, svg, purpose }))

/** Shows the Lucide icons chosen for the system. */
@Component({
  selector: 'docs-icon-page',
  imports: [NgIcon],
  template: `
    <main class="docs">
      <h1>Icons</h1>
      <p>
        Hieno uses these Lucide icons, from <code>&#64;ng-icons/lucide</code>.
        They are the set chosen for its components, including those that are
        still planned. Apps can use their own icons.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Icon</th>
            <th scope="col">Name</th>
            <th scope="col">Purpose</th>
          </tr>
        </thead>
        <tbody>
          @for (icon of icons; track icon.name) {
            <tr>
              <td>
                <ng-icon aria-hidden="true" size="1.5rem" [svg]="icon.svg" />
              </td>
              <th scope="row">
                <code>{{ icon.name }}</code>
              </th>
              <td>{{ icon.purpose }}</td>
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
export class IconPage {
  protected readonly icons = ICONS
}
