import { startMockApi } from '@property/mock-api'

// What differs between the mock backend in the browser and the real one. The `bff` configuration
// in `angular.json` replaces this file, so a build for the real backend has no mock in it.

export const startBackend = (): Promise<unknown> => startMockApi()

export { SignIn } from './pages/sign-in'
