import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const password = await rl.question('Enter strong admin password (min 12 chars): ');
    if (!password || password.length < 12) {
      console.error('Error: Password must be at least 12 characters.');
      process.exitCode = 1;
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
    const hash = `scrypt$${salt}$${derived}`;
    const sessionSecret = crypto.randomBytes(48).toString('hex');

    console.log('\nAdd these to your Vercel Environment Variables (never commit to Git):\n');
    console.log(`ADMIN_PASSWORD_HASH=${hash}`);
    console.log(`ADMIN_SESSION_SECRET=${sessionSecret}\n`);
  } finally {
    rl.close();
  }
}

main();
