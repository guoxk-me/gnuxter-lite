import type { HealthStatus } from '~~/shared/types/health'
import process from 'node:process'

export default defineEventHandler((): HealthStatus => ({
  status: 'ok',
  uptime: Math.floor(process.uptime()),
  timestamp: new Date().toISOString(),
}))
