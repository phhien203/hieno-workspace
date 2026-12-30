import { bootstrapApplication } from '@angular/platform-browser'
import { startMockApi } from '@property/mock-api'
import { App } from './app'
import { appConfig } from './app.config'

// Remove the mock when there is a real backend. Nothing else in the app knows about it.
startMockApi()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((error) => console.error(error))
