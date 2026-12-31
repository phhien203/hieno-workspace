import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  CircleQuestionMark,
  Clock,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  Eye,
  EyeOff,
  File,
  Globe,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
  Upload,
  User,
  X,
} from 'lucide-react'
import '../docs.css'

// The icons chosen for the system. Add an icon here when a component needs it.
const ICONS = [
  ['ArrowDown', ArrowDown, 'Sorted in descending order'],
  ['ArrowLeft', ArrowLeft, 'Go back'],
  ['ArrowRight', ArrowRight, 'Go forward, or follow a link'],
  ['ArrowUp', ArrowUp, 'Sorted in ascending order, or back to the top'],
  ['ArrowUpDown', ArrowUpDown, 'Can be sorted'],
  ['Calendar', Calendar, 'Choose a date'],
  ['Check', Check, 'Selected or completed'],
  ['ChevronDown', ChevronDown, 'Open a list or a section'],
  ['ChevronLeft', ChevronLeft, 'Previous page or item'],
  ['ChevronRight', ChevronRight, 'Next page or item'],
  ['ChevronUp', ChevronUp, 'Close a list or a section'],
  ['CircleAlert', CircleAlert, 'Alert'],
  ['CircleCheck', CircleCheck, 'Success'],
  ['CircleQuestionMark', CircleQuestionMark, 'More information'],
  ['Clock', Clock, 'Choose a time'],
  ['Copy', Copy, 'Copy'],
  ['Download', Download, 'Download a file'],
  ['Ellipsis', Ellipsis, 'More actions'],
  ['ExternalLink', ExternalLink, 'Link to another site'],
  ['Eye', Eye, 'Show a password'],
  ['EyeOff', EyeOff, 'Hide a password'],
  ['File', File, 'File'],
  ['Globe', Globe, 'Choose a language'],
  ['Info', Info, 'Information'],
  ['Menu', Menu, 'Open the navigation'],
  ['Minus', Minus, 'Decrease, or partly selected'],
  ['Plus', Plus, 'Increase or add'],
  ['Search', Search, 'Search'],
  ['Trash2', Trash2, 'Delete'],
  ['TriangleAlert', TriangleAlert, 'Error'],
  ['Upload', Upload, 'Upload a file'],
  ['User', User, 'Account'],
  ['X', X, 'Close, clear or remove'],
] as const

/** Shows the Lucide icons chosen for the system. */
export function IconPage() {
  return (
    <main className="docs">
      <h1>Icons</h1>
      <p>
        Hieno uses these Lucide icons, from <code>lucide-react</code>. They are
        the set chosen for its components. Apps can use their own icons.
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
          {ICONS.map(([name, Icon, purpose]) => (
            <tr key={name}>
              <td>
                <Icon aria-hidden="true" size="1.5rem" />
              </td>
              <th scope="row">
                <code>{name}</code>
              </th>
              <td>{purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
