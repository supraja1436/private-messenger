import { drizzle } from 'drizzle-orm/neon-http';

const connectionString = process.env.DATABASE_URL!;
// Simple cleanup in case the use pasted the 'psql' command
const cleanConnectionString = connectionString.replace(/^psql\s+/, '').replace(/^'|'$/g, '');

export const db = drizzle(cleanConnectionString);
export default db;