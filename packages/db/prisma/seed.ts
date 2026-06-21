import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seed...')

  // --- Tenant de test ---
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'materiaux-construct' },
    update: {},
    create: {
      name: 'Matériaux Construct SARL',
      slug: 'materiaux-construct',
      ice: '001234567000012',
      rc: 'RC12345',
      address: '123, Bd Zerktouni',
      city: 'Casablanca',
      phone: '05 22 12 34 56',
      email: 'contact@materiaux-construct.ma',
      subscription: {
        create: {
          plan: 'PRO',
          status: 'ACTIVE',
        },
      },
    },
  })

  console.log(`  ✓ Tenant : ${tenant.name}`)

  // --- Dépôt par défaut ---
  const store = await prisma.store.upsert({
    where: { id: `seed-store-${tenant.id}` },
    update: {},
    create: {
      id: `seed-store-${tenant.id}`,
      tenantId: tenant.id,
      name: 'Dépôt Principal',
      address: '123, Bd Zerktouni, Casablanca',
      isDefault: true,
    },
  })

  console.log(`  ✓ Dépôt : ${store.name}`)

  // --- Admin ---
  const passwordHash = await bcryptjs.hash('Admin@123', 12)

  const admin = await prisma.user.upsert({
    where: { id: `seed-admin-${tenant.id}` },
    update: {},
    create: {
      id: `seed-admin-${tenant.id}`,
      tenantId: tenant.id,
      name: 'Ahmed Benali',
      email: 'admin@materiaux-construct.ma',
      passwordHash,
      role: 'ADMIN',
    },
  })

  console.log(`  ✓ Admin : ${admin.email} / mot de passe : Admin@123`)

  // --- Manager ---
  const managerHash = await bcryptjs.hash('Manager@123', 12)

  await prisma.user.upsert({
    where: { id: `seed-manager-${tenant.id}` },
    update: {},
    create: {
      id: `seed-manager-${tenant.id}`,
      tenantId: tenant.id,
      name: 'Fatima Zahra Alaoui',
      email: 'manager@materiaux-construct.ma',
      passwordHash: managerHash,
      role: 'MANAGER',
    },
  })

  console.log(`  ✓ Manager : manager@materiaux-construct.ma / Manager@123`)

  // --- Catégories ---
  const cats = ['Granulats', 'Liants', 'Maçonnerie', 'Ferraillage', 'Colles & Joints', 'Isolation']
  const categoryMap: Record<string, string> = {}

  for (const name of cats) {
    const cat = await prisma.category.upsert({
      where: { tenantId_name: { tenantId: tenant.id, name } },
      update: {},
      create: { tenantId: tenant.id, name },
    })
    categoryMap[name] = cat.id
  }

  console.log(`  ✓ ${cats.length} catégories créées`)

  // --- Fournisseur ---
  const supplier = await prisma.supplier.upsert({
    where: { id: `seed-sup-${tenant.id}` },
    update: {},
    create: {
      id: `seed-sup-${tenant.id}`,
      tenantId: tenant.id,
      name: 'Ciments du Maroc',
      email: 'commercial@ciments-maroc.ma',
      phone: '05 22 98 76 54',
      city: 'Casablanca',
      ice: '009876543000001',
    },
  })

  console.log(`  ✓ Fournisseur : ${supplier.name}`)

  // --- Produits ---
  type ProductSeed = {
    sku: string
    name: string
    category: string
    unitPrice: number
    purchasePrice: number
    tvaRate: string
    quantity: number
    minStock: number
    unit: string
  }

  const products: ProductSeed[] = [
    { sku: 'GRN-001', name: 'Sable fin 0/2', category: 'Granulats', unitPrice: 15000, purchasePrice: 9000, tvaRate: '20', quantity: 5000, minStock: 500, unit: 'kg' },
    { sku: 'GRN-002', name: 'Gravier 8/16', category: 'Granulats', unitPrice: 14000, purchasePrice: 8500, tvaRate: '20', quantity: 8000, minStock: 800, unit: 'kg' },
    { sku: 'GRN-003', name: 'Tout-venant 0/31.5', category: 'Granulats', unitPrice: 12000, purchasePrice: 7000, tvaRate: '20', quantity: 2000, minStock: 1000, unit: 'kg' },
    { sku: 'LNT-001', name: 'Ciment CPJ 45 (sac 50kg)', category: 'Liants', unitPrice: 9500, purchasePrice: 7000, tvaRate: '14', quantity: 300, minStock: 50, unit: 'sac' },
    { sku: 'LNT-002', name: 'Ciment CPJ 55 (sac 50kg)', category: 'Liants', unitPrice: 11000, purchasePrice: 8500, tvaRate: '14', quantity: 150, minStock: 30, unit: 'sac' },
    { sku: 'LNT-003', name: 'Chaux hydraulique (sac 25kg)', category: 'Liants', unitPrice: 5500, purchasePrice: 3800, tvaRate: '14', quantity: 80, minStock: 20, unit: 'sac' },
    { sku: 'MAC-001', name: 'Parpaing creux 20x20x40', category: 'Maçonnerie', unitPrice: 450, purchasePrice: 280, tvaRate: '20', quantity: 1200, minStock: 200, unit: 'pièce' },
    { sku: 'MAC-002', name: 'Brique creuse 8 trous', category: 'Maçonnerie', unitPrice: 380, purchasePrice: 220, tvaRate: '20', quantity: 2500, minStock: 500, unit: 'pièce' },
    { sku: 'FER-001', name: 'Rond à béton HA8 (barre 12m)', category: 'Ferraillage', unitPrice: 8500, purchasePrice: 6200, tvaRate: '20', quantity: 60, minStock: 10, unit: 'barre' },
    { sku: 'FER-002', name: 'Rond à béton HA12 (barre 12m)', category: 'Ferraillage', unitPrice: 14000, purchasePrice: 10500, tvaRate: '20', quantity: 40, minStock: 8, unit: 'barre' },
    { sku: 'COL-001', name: 'Colle carrelage gris (sac 25kg)', category: 'Colles & Joints', unitPrice: 4500, purchasePrice: 3000, tvaRate: '20', quantity: 8, minStock: 10, unit: 'sac' },
    { sku: 'ISO-001', name: 'Polystyrène expansé ep.5cm', category: 'Isolation', unitPrice: 28000, purchasePrice: 20000, tvaRate: '20', quantity: 25, minStock: 5, unit: 'm²' },
  ]

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { tenantId_sku: { tenantId: tenant.id, sku: p.sku } },
      update: {},
      create: {
        tenantId: tenant.id,
        categoryId: categoryMap[p.category],
        supplierId: supplier.id,
        sku: p.sku,
        name: p.name,
        unitPrice: p.unitPrice,
        purchasePrice: p.purchasePrice,
        tvaRate: p.tvaRate,
        unit: p.unit,
      },
    })

    await prisma.stockLevel.upsert({
      where: { productId_storeId: { productId: product.id, storeId: store.id } },
      update: {},
      create: {
        tenantId: tenant.id,
        productId: product.id,
        storeId: store.id,
        quantity: p.quantity,
        minStock: p.minStock,
      },
    })
  }

  console.log(`  ✓ ${products.length} produits avec niveaux de stock`)

  // --- Alertes stock bas ---
  const lowStockProducts = products.filter((p) => p.quantity <= p.minStock)
  for (const p of lowStockProducts) {
    const product = await prisma.product.findFirst({ where: { tenantId: tenant.id, sku: p.sku } })
    if (!product) continue
    await prisma.alert.create({
      data: {
        tenantId: tenant.id,
        productId: product.id,
        type: p.quantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
        message: p.quantity === 0
          ? `Rupture de stock : ${p.name}`
          : `Stock bas (${p.quantity} ${p.unit}) : ${p.name} — minimum : ${p.minStock}`,
      },
    })
  }

  if (lowStockProducts.length > 0) {
    console.log(`  ✓ ${lowStockProducts.length} alertes stock bas créées`)
  }

  console.log('\n✅ Seed terminé avec succès !')
  console.log('\n📋 Comptes de test :')
  console.log('   admin@materiaux-construct.ma    / Admin@123    (ADMIN)')
  console.log('   manager@materiaux-construct.ma  / Manager@123  (MANAGER)')
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
