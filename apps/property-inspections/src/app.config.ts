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
  SessionStore,
  TenantRouteReuse,
  TenantTitle,
  fromTheAppInterceptor,
  signedOutInterceptor,
} from '@property/tenancy'
import { routes } from './routes'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withInterceptors([fromTheAppInterceptor, signedOutInterceptor]),
    ),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
    ),
    { provide: RouteReuseStrategy, useExisting: TenantRouteReuse },
    { provide: TitleStrategy, useExisting: TenantTitle },
    provideAppInitializer(() => inject(SessionStore).load()),
  ],
}
