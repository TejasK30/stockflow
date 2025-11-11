import { PrismaClient } from "../generated/prisma"

const prisma = new PrismaClient()

async function seedData() {
  const company = await prisma.company.create({
    data: {
      name: "Global FlockShop Inc",
      email: "contact@flockshop.com",
      phone: "123-456-7890",
      address: "Pune",
    },
  })

  const [wh1, wh2, wh3] = await Promise.all([
    prisma.warehouse.create({
      data: {
        name: "Pune Warehouse",
        location: "Pune",
        companyId: company.id,
      },
    }),
    prisma.warehouse.create({
      data: {
        name: "Mumbai south warehouse",
        location: "Mumbai",
        companyId: company.id,
      },
    }),
    prisma.warehouse.create({
      data: {
        name: "Bengaluru warehouse",
        location: "Bengaluru",
        companyId: company.id,
      },
    }),
  ])

  const [electronics, clothing, food] = await Promise.all([
    prisma.productCategory.create({
      data: {
        name: "Electronics",
        description: "Tech and gadgets",
        lowStockThreshold: 15,
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Clothing",
        description: "Wearables",
        lowStockThreshold: 10,
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Food",
        description: "Groceries and perishable items",
        lowStockThreshold: 30,
      },
    }),
  ])

  const [supplier1, supplier2, supplier3] = await Promise.all([
    prisma.supplier.create({
      data: {
        name: "SupplierOne",
        contactEmail: "s1@suppliers.com",
        contactPhone: "1111111111",
        address: "Supplier Street 1",
      },
    }),
    prisma.supplier.create({
      data: {
        name: "SupplierTwo",
        contactEmail: "s2@suppliers.com",
        contactPhone: "2222222222",
        address: "Supplier Street 2",
      },
    }),
    prisma.supplier.create({
      data: {
        name: "FreshFoods Inc",
        contactEmail: "fresh@foods.com",
        contactPhone: "3333333333",
        address: "Fresh St 3",
      },
    }),
  ])

  const [laptop, tshirt, apple, phone, jeans, banana] = await Promise.all([
    prisma.product.create({
      data: {
        name: "Macbook Pro",
        sku: "ELEC-LAP-01",
        companyId: company.id,
        categoryId: electronics.id,
        price: 1200,
        cost: 900,
      },
    }),
    prisma.product.create({
      data: {
        name: "Basic T-Shirt",
        sku: "CLO-TS-01",
        companyId: company.id,
        categoryId: clothing.id,
        price: 15,
        cost: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Red Apple",
        sku: "FOOD-APL-01",
        companyId: company.id,
        categoryId: food.id,
        price: 1.5,
        cost: 0.5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Iphone 11 pro",
        sku: "ELEC-PHONE-02",
        companyId: company.id,
        categoryId: electronics.id,
        price: 899,
        cost: 600,
      },
    }),
    prisma.product.create({
      data: {
        name: "Blue Jeans",
        sku: "CLO-JEANS-03",
        companyId: company.id,
        categoryId: clothing.id,
        price: 40,
        cost: 20,
      },
    }),
    prisma.product.create({
      data: {
        name: "Banana",
        sku: "FOOD-BAN-04",
        companyId: company.id,
        categoryId: food.id,
        price: 0.5,
        cost: 0.1,
      },
    }),
  ])

  await prisma.productSupplier.createMany({
    data: [
      {
        productId: laptop.id,
        supplierId: supplier1.id,
        supplierSku: "S1-LAP-01",
      },
      {
        productId: phone.id,
        supplierId: supplier1.id,
        supplierSku: "S1-PHONE-02",
      },
      {
        productId: tshirt.id,
        supplierId: supplier2.id,
        supplierSku: "S2-TSH-01",
      },
      {
        productId: jeans.id,
        supplierId: supplier2.id,
        supplierSku: "S2-JEANS-03",
      },
      {
        productId: apple.id,
        supplierId: supplier3.id,
        supplierSku: "FRESH-APL",
      },
      {
        productId: banana.id,
        supplierId: supplier3.id,
        supplierSku: "FRESH-BAN",
      },
    ],
  })

  await prisma.inventory.createMany({
    data: [
      // Electronics
      { productId: laptop.id, warehouseId: wh1.id, quantity: 10 },
      { productId: phone.id, warehouseId: wh2.id, quantity: 18 },

      // Clothing
      { productId: tshirt.id, warehouseId: wh3.id, quantity: 6 },
      { productId: jeans.id, warehouseId: wh1.id, quantity: 14 },

      // Food
      { productId: apple.id, warehouseId: wh2.id, quantity: 20 },
      { productId: banana.id, warehouseId: wh3.id, quantity: 35 },
    ],
  })

  // Sales for recent 15 days
  const recentDate = new Date()
  recentDate.setDate(recentDate.getDate() - 3)

  await prisma.sale.createMany({
    data: [
      {
        productId: laptop.id,
        warehouseId: wh1.id,
        quantity: 5,
        unitPrice: 1200,
        totalAmount: 6000,
        saleDate: recentDate,
      },
      {
        productId: tshirt.id,
        warehouseId: wh3.id,
        quantity: 10,
        unitPrice: 15,
        totalAmount: 150,
        saleDate: recentDate,
      },
      {
        productId: apple.id,
        warehouseId: wh2.id,
        quantity: 40,
        unitPrice: 1.5,
        totalAmount: 60,
        saleDate: recentDate,
      },
    ],
  })

  console.log("Seeded demo data successfully.")
}

seedData()
  .catch((e) => {
    console.error("Error seeding data:", e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
