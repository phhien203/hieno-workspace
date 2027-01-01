import { provideHttpClient, withInterceptors } from '@angular/common/http'
import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core'
import {
  RouteReuseStrategy,
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router'
import {
  TenantSwitch,
  SessionStore,
  TenantRouteReuse,
  TenantTitle,
  fromTheAppInterceptor,
  otherTenantInterceptor,
  signedOutInterceptor,
} from '@property/tenancy'
import { routes } from './routes'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withInterceptors([
        fromTheAppInterceptor,
        signedOutInterceptor,
        otherTenantInterceptor,
      ]),
    ),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
    ),
    { provide: RouteReuseStrategy, useExisting: TenantRouteReuse },
    { provide: TitleStrategy, useExisting: TenantTitle },
    provideAppInitializer(() => {
      // From now on, it listens to the other tabs.
      inject(TenantSwitch)
      return inject(SessionStore).load()
    }),
  ],
}
