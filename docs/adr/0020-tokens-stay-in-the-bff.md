# Tokens stay in the BFF

A script that gets into the page of a single-page app can read every token that the app can read. So the Angular app has none. A small server for it, the BFF (`apps/property-bff`), signs people in with Keycloak, keeps their tokens and adds the access token to requests for the API. The browser has only a session cookie that scripts cannot read.

Keycloak knows who people are, and nothing else. Companies, roles and permissions are in the database of the API, so a change works at once and not after the next token.

We considered an API that signs people in and makes its own tokens. We would then have to write and look after passwords, resets and sessions, which Keycloak does better. We also considered tokens in the memory of the browser. It is less work, but does not protect them from scripts in the page.

## How it works

1. `/auth/login?returnTo=` sends people to Keycloak, with the code flow and PKCE. What the BFF has to remember is encrypted in a cookie of ten minutes.
2. `/auth/callback` changes the code for tokens, starts a new session and sets the cookie.
3. For `/api/...`, the BFF finds the session and sends the request on with the access token, without the cookie. It gets a new token when the old one is about to end. It refuses requests about any company but the active one, see [ADR 0021](0021-one-active-company-for-each-session.md).
4. The API checks the signature, issuer, audience, type and end of the token. Then it looks up the company in the address, and what the person can do there.
5. `DELETE /api/session` ends the session in Keycloak first, and then here.

## How tokens are stored

- They are in Valkey, encrypted with AES-256-GCM. The key is a setting of the BFF.
- The name of an entry is a hash of the session ID. A copy of the storage has no tokens and no sessions to use.
- An entry goes away together with its refresh token.
- They are never in a log, an answer or a cookie.

## Consequences

- The cookie is `__Host-`, `HttpOnly`, `Secure` and `SameSite=Strict`. The app, the BFF and its cookie must have the same origin.
- The BFF refuses changes without the header `X-Requested-By`, because the browser sends a cookie by itself.
- A script in the page can still send requests while the page is open. It cannot take the session away with it.
- The policies in PostgreSQL hide other companies, also when a query forgets to ask. The API uses a role that does not own the tables, because policies do not apply to an owner.
- A new `SESSION_KEY` signs everybody out.
