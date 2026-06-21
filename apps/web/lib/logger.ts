import pino from 'pino'

// En production : JSON structuré (ingesté par Sentry/Datadog/etc.)
// En développement : pino-pretty via transport (worker thread — pas de top-level await)
const logger = pino({
  level: process.env['NODE_ENV'] === 'production' ? 'info' : 'debug',
  base: { service: 'stockpro-web' },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    // Ne jamais logger ces champs même en debug
    paths: ['password', 'passwordHash', 'token', 'authorization', 'cookie'],
    censor: '[REDACTED]',
  },
  ...(process.env['NODE_ENV'] === 'development'
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
})

export { logger }
export default logger
