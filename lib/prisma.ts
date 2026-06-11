import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

// Ensure the connection string includes timeouts to avoid "Server has closed the connection"
// Add these parameters to your DATABASE_URL in .env:
// ?connect_timeout=60&pool_timeout=60&sslmode=require
const connectionString = process.env.DATABASE_URL!

const adapter = new PrismaPg({
  connectionString,
})

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma