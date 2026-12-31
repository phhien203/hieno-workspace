import type { Express } from 'express'
import type { Logger } from './logger.ts'

/** Listens until the process has to stop. Then it finishes its requests first. */
export function runServer(
  app: Express,
  { host, port }: { host: string; port: number },
  logger: Logger,
  close: () => Promise<unknown>,
) {
  const server = app.listen(port, host, (error) => {
    if (error) throw error
    logger.info({ host, port }, 'listening')
  })

  let isStopping = false
  const stop = () => {
    if (isStopping) return
    isStopping = true
    setTimeout(() => process.exit(1), 10_000).unref()
    server.close(() => void close().finally(() => process.exit(0)))
    server.closeIdleConnections()
  }
  process.on('SIGTERM', stop)
  process.on('SIGINT', stop)
}
