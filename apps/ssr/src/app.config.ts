import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core'
import { provideClientHydration } from '@angular/platform-browser'
import { hnProvideCookieConsent } from '@hieno/angular/cookie-consent'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(),
    hnProvideCookieConsent({
      site: 'Hieno',
      groups: [
        {
          id: 'necessary',
          label: 'Necessary',
          description: 'The site does not work without them.',
          required: true,
          items: [],
        },
        {
          id: 'statistics',
          label: 'Statistics',
          description: 'We count visits.',
          items: [
            {
              name: 'visits',
              storage: 'indexedDB',
              purpose: 'Counts visits',
              provider: 'Counter Ltd',
              duration: '1 year',
            },
          ],
        },
      ],
      monitor: { interval: 200 },
    }),
  ],
}
