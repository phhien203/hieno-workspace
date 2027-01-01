export { SignInWithKeycloak as SignIn } from './pages/sign-in-with-keycloak'

/** The BFF runs on its own, so there is nothing to start. */
export const startBackend = (): Promise<unknown> => Promise.resolve()
