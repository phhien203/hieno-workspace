import { setupWorker } from 'msw/browser'
import { createHandlers } from './handlers'

/** Starts the mock backend. Wait for it before the app sends its first request. */
export async function startMockApi(): Promise<void> {
  await setupWorker(...createHandlers(sessionStorage)).start({
    onUnhandledFrame: 'bypass',
    quiet: true,
  })
}
