import { type Logger, pino } from 'pino'

export type { Logger }

export function createLogger(name: string, level = 'info'): Logger {
  return pino({ name, level, ...(process.stdout.isTTY && PRETTY) })
}

const PRETTY = {
  transport: { target: 'pino-pretty', options: { ignore: 'pid,hostname' } },
}
