import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client.js'
import { findDatabaseUrl } from './dbUrl.js'

// Reuse one client across warm serverless invocations.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: findDatabaseUrl() }) })

globalForPrisma.prisma = prisma
