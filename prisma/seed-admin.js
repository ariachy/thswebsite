const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12);

  const admin = await prisma.adminUser.upsert({
    where: { email: 'anthony@thehappysalad.com' },
    update: {},
    create: {
      email: 'anthony@thehappysalad.com',
      password: hashedPassword,
      name: 'Anthony',
      role: 'admin',
      active: true,
    },
  });

  console.log('✅ Created admin:', admin.email);
  console.log('   Password: admin123');
  console.log('   (Change this after first login!)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
