// Runs during the Vercel build when AUTO_SETUP=1: creates tables and loads base data + the admin account.
// Safe to run repeatedly (existing rows are left alone). Remove AUTO_SETUP after the first successful deploy.
import { execSync } from 'child_process';
if (process.env.AUTO_SETUP !== '1') { console.log('AUTO_SETUP not set — skipping database setup.'); process.exit(0); }
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL missing'); process.exit(1); }
if (!process.env.ADMIN_PASSWORD) { console.error('Set ADMIN_PASSWORD in Vercel before using AUTO_SETUP.'); process.exit(1); }
execSync('npx prisma db push --skip-generate', { stdio: 'inherit' });
execSync('npx tsx prisma/seed.ts', { stdio: 'inherit', env: { ...process.env, SEED_DEMO: '0' } });
