# One component tree for each company

In Property Inspections, people switch between companies without loading the page again. Data, open forms and unfinished requests of one company must never appear in another. The Angular router normally keeps the components when only `:tenant` changes in `/t/:tenant/...`, so each of them would have to clean up by itself, and one that forgets shows the data of the wrong company.

`TenantRouteReuse` tells the router to make every component below `:tenant` again when the company changes. The component of that route provides `CurrentTenant`, whose company never changes. What depends on it, such as an API service or an `httpResource`, goes away with the old company, and Angular cancels its requests.

We considered a global signal with the current company. It is less code, but everything that reads it has to handle a change at any moment.

## Consequences

- A page can keep state in plain fields. It is always about one company.
- A service with data of a company must not be a singleton. Provide it in a component below the `:tenant` route.
- Saving is not cancelled, because the person wanted it. Code after an `await` has to check whether its page still exists before it navigates, as `BuildingEditor` does.
- The sidebar is made again too, so what it remembers is in `SidebarState`. Focus moves to the main content.
- This keeps the screen correct. It is not security: the backend has to check every request.
