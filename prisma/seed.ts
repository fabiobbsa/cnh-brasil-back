import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Categories
  console.log('Creating categories...');
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { code: 'A' },
      update: {},
      create: {
        code: 'A',
        name: 'Categoria A - Motocicletas',
        vehicleType: 'moto',
        displayOrder: 1,
      },
    }),
    prisma.category.upsert({
      where: { code: 'B' },
      update: {},
      create: {
        code: 'B',
        name: 'Categoria B - Automóveis',
        vehicleType: 'carro',
        displayOrder: 2,
      },
    }),
    prisma.category.upsert({
      where: { code: 'AB' },
      update: {},
      create: {
        code: 'AB',
        name: 'Categoria AB - Motos e Carros',
        vehicleType: 'ambos',
        displayOrder: 3,
      },
    }),
    prisma.category.upsert({
      where: { code: 'C' },
      update: {},
      create: {
        code: 'C',
        name: 'Categoria C - Veículos de Carga',
        vehicleType: 'caminhão',
        displayOrder: 4,
      },
    }),
    prisma.category.upsert({
      where: { code: 'D' },
      update: {},
      create: {
        code: 'D',
        name: 'Categoria D - Transporte de Passageiros',
        vehicleType: 'ônibus',
        displayOrder: 5,
      },
    }),
    prisma.category.upsert({
      where: { code: 'E' },
      update: {},
      create: {
        code: 'E',
        name: 'Categoria E - Veículos Articulados',
        vehicleType: 'articulado',
        displayOrder: 6,
      },
    }),
    prisma.category.upsert({
      where: { code: 'ACC' },
      update: {},
      create: {
        code: 'ACC',
        name: 'ACC - Autorização para Conduzir Ciclomotor',
        vehicleType: 'ciclomotor',
        displayOrder: 7,
      },
    }),
  ]);

  console.log(`✅ Created ${categories.length} categories`);

  // Create Admin User
  console.log('Creating admin user...');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@autorota.com' },
    update: {},
    create: {
      email: 'admin@autorota.com',
      passwordHash: '$2b$10$YourHashedPasswordHere', // Change this!
      phone: '+5511999999999',
      fullName: 'Admin Auto-Rota',
      cpf: '00000000000',
      dateOfBirth: new Date('1990-01-01'),
      role: 'ADMIN',
      emailVerified: true,
      phoneVerified: true,
      isActive: true,
    },
  });

  console.log('✅ Created admin user');

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
