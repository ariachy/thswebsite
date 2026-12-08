// ============================================
// Reset an admin user's password
//
// Usage (run in the site folder, on the machine that holds the database):
//   node scripts/reset-admin-password.js anthony@thehappysalad.com
//
// You are asked to type the new password twice. It is not shown on screen,
// not written to any log, and stored only as a one-way hash, exactly as
// the admin panel does (bcrypt, 12 rounds).
// ============================================

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const prisma = new PrismaClient();
const MIN_LENGTH = 10;

/** Ask a question without echoing what is typed. */
function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = (text) => {
      // Once the question is printed, swallow every keystroke echo
      if (!muted) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const email = (process.argv[2] || '').trim().toLowerCase();

  if (!email) {
    console.error('Usage: node scripts/reset-admin-password.js <email>');
    process.exit(1);
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });

  if (!user) {
    const users = await prisma.adminUser.findMany({ select: { email: true, role: true, active: true } });
    console.error(`No admin user with the email "${email}".`);
    console.error('Accounts in this database:');
    users.forEach((u) => console.error(`  - ${u.email} (${u.role}${u.active ? '' : ', inactive'})`));
    process.exit(1);
  }

  console.log(`Resetting the password for ${user.email} (${user.role}).`);

  const first = await askHidden(`New password (at least ${MIN_LENGTH} characters): `);
  if (first.length < MIN_LENGTH) {
    console.error(`Too short. Use at least ${MIN_LENGTH} characters. Nothing was changed.`);
    process.exit(1);
  }

  const second = await askHidden('Type it again: ');
  if (first !== second) {
    console.error('The two entries do not match. Nothing was changed.');
    process.exit(1);
  }

  const hashed = await bcrypt.hash(first, 12);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { password: hashed },
  });

  console.log(`Done. ${user.email} can now sign in at /admin/login with the new password.`);
  if (!user.active) {
    console.log('Note: this account is marked inactive, so sign-in stays blocked until another admin reactivates it.');
  }
}

main()
  .catch((error) => {
    console.error('Password reset failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
