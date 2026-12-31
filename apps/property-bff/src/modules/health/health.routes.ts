import { Router } from 'express'

export function healthRoutes(): Router {
  const router = Router()
  router.get('/health', (_request, response) => void response.json({}))
  return router
}
