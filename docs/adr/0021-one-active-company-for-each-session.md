# One active company for each session

People who belong to several companies choose one after they sign in. They work only there, in every tab of the browser, until they switch. Before this, each tab could show another company, and it was easy to do something in the wrong one.

The BFF keeps the active company next to the session and refuses requests about any other with 409 and the code `other-tenant`. The company stays in the URL. Without it, a tab that still shows the old company would save its form in the new one, and nobody would notice.

We considered a company inside the access token. Keycloak would then have to know about companies, and each switch would need a new token.

## How it works

1. Without an active company, pages of a company lead to `/select-company`. People with one company see it only when that company could not open, to try again.
2. The switcher opens a page of the other company. First the old page saves, or asks. Then `memberGuard` sends `PUT /api/session/tenant`, and the old page takes no more input until the new one is there. The BFF refuses a company that the person is not in.
3. The tab tells the others with a `BroadcastChannel`. They ask the backend for the active company, and go to it. They try again when that fails.
4. A tab that did not hear it asks when people come back to it or when it is online again, and after a 409.
5. A link to another company asks first, because opening it changes all tabs.

## Consequences

- **Other tabs move at once, and lose what is not saved.** A form there cannot save any more, so `leaveGuard` does not let it ask.
- `TenantSwitch` compares the company on the screen with the active one after every navigation, because a navigation can stop after the `PUT`.
- When somebody else signs in, the other tabs load again. Much of a page is made once, for one person.
- A page that waits for an answer about a link stays as it is.
- The rule is for one session. Another browser or computer can be in another company.
- It is not what keeps companies apart. The API still checks the membership and permission for each request, and PostgreSQL hides the rows of others. See [ADR 0020](0020-tokens-stay-in-the-bff.md).
- The active company has its own entry in Valkey. A token refresh replaces the entry of the session, and could undo a switch at the same moment.
- A request that the BFF let through before a switch still finishes in the old company.
- Signing in again starts without a company.
