import { bootstrapApplication } from '@angular/platform-browser'
import { App } from './app'
import { appConfig } from './app.config'
import { startBackend } from './backend'

startBackend()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((error) => console.error(error))
