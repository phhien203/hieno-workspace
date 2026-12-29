import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node'
import express from 'express'
import { join } from 'node:path'

const app = express()
const angular = new AngularNodeAppEngine()

app.use(
  express.static(join(import.meta.dirname, '../browser'), {
    index: false,
    redirect: false,
  }),
)

app.use((request, response, next) => {
  angular
    .handle(request)
    .then((result) =>
      result ? writeResponseToNodeResponse(result, response) : next(),
    )
    .catch(next)
})

if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] ?? 4000
  app.listen(port, () => console.log(`Listening on http://localhost:${port}`))
}

export const reqHandler = createNodeRequestHandler(app)
