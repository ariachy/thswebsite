const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.setting.upsert({
    where: { key: 'auto_reply_enabled' },
    update: {},
    create: { key: 'auto_reply_enabled', value: 'true' },
  });
  console.log('Done — auto_reply_enabled seeded');
}

main()
  .finally(() => prisma.$disconnect());
