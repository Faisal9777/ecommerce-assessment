import 'dotenv/config';
import { PrismaClient, ProductStatus, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@example.com';
  const adminPass = 'Admin123!';

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: await bcrypt.hash(adminPass, 10),
      name: 'Admin',
      role: UserRole.ADMIN,
    }
  });

  // Categories
  const catElectronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: { name: 'Electronics', slug: 'electronics' }
  });

  const catPhones = await prisma.category.upsert({
    where: { slug: 'phones' },
    update: {},
    create: { name: 'Phones', slug: 'phones', parentId: catElectronics.id }
  });

  // Products
  const products = [
    { name: 'USB-C Cable', sku: 'USB-C-001', price: 499, stock: 100, status: ProductStatus.ACTIVE },
    { name: 'Phone Case', sku: 'CASE-001', price: 999, stock: 50, status: ProductStatus.ACTIVE, categoryId: catPhones.id },
    { name: 'Wireless Charger', sku: 'CHARGER-001', price: 1999, stock: 25, status: ProductStatus.ACTIVE, categoryId: catPhones.id },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: p,
      create: p as any,
    });
  }

  console.log('Seed complete.');
  console.log('Admin:', adminEmail, 'password:', adminPass);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
