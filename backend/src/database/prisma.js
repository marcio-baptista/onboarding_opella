
// import 'dotenv/config';

// import { PrismaClient } from '@prisma/client';
// import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
// import { fileURLToPath } from 'node:url';
// import 'dotenv/config';
// export const prisma = new PrismaClient();

// const databasePath = fileURLToPath(
//   new URL('../../prisma/dev.db', import.meta.url)
// );

// const adapter = new PrismaBetterSqlite3({
//   url: `file:${databasePath}`
// });
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
