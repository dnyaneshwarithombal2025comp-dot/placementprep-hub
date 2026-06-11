import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  // Tell Prisma CLI where your schema is located
  schema: 'prisma/schema.prisma',
  datasource: {
    // This is the connection string Prisma CLI will use for migrations
    url: env('DATABASE_URL'),
  },
});