// Database client (Prisma).
// NOTE: The generated Prisma client (@prisma/client) is only available after
// schema sync + client generation against a real database (Prisma v8 uses a
// connect-first workflow). Until a database is provisioned, API routes must
// NOT import this module at module-load time — otherwise the app fails to
// build/type-check. They use src/lib/mock-data.ts for now.
//
// Complete this once a DB is connected:
//   import { PrismaClient } from '@prisma/client';
//   const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
//   export const prisma = globalForPrisma.prisma ?? new PrismaClient();
//   if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
export {};