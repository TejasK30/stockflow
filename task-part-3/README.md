# PART 3: API Implementation

## API Architecture & Implementation

### Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma

### Project Structure Applied

```
src/
├── controllers/          # Request handling and response formatting
│   └── alert.controller.ts
│   └── seed.ts # to seed the database with some demo data to test this api
├── routes/              # Route definitions and mapping
│   └── alert.route.ts
├── prisma/              # Database schema and migrations
│   └── schema.prisma
└── app.ts              # Application setup and configuration
```

### Key Implementation Changes

#### 1. **Type Safety Implementation**

```typescript
// type for stock alert
export interface LowStockAlert {
  product_id: number;
  product_name: string;
  sku: string;
  warehouse_id: number;
  warehouse_name: string;
  current_stock: number;
  threshold: number;
  days_until_stockout: number | null;
  supplier: {
    id: number;
    name: string;
    contact_email: string;
  } | null;
}
```

#### 2. Querying data

```typescript
const inventoryWithSales = await prisma.inventory.findMany({
  where: {
    warehouse: {
      companyId: companyId,
    },
    product: {
      sales: {
        some: {
          saleDate: {
            gte: recentSales,
          },
        },
      },
    },
  },
  include: {
    product: {
      include: {
        category: true,
        sales: {
          where: {
            saleDate: {
              gte: recentSales,
            },
          },
          select: {
            quantity: true,
          },
        },
        productSuppliers: {
          include: {
            supplier: true,
          },
          take: 1,
        },
      },
    },
    warehouse: true,
  },
});
```

#### 3. Low stock alert logic

```typescript
const alerts: LowStockAlert[] = [];

for (const inv of inventoryWithSales) {
  // get threshold for product category if not set it to 10
  const threshold = inv.product.category?.lowStockThreshold ?? 10;

  // get current stock
  const currentStock = inv.quantity;

  if (currentStock >= threshold) continue;

  // total sold quantity
  const totalSold = inv.product.sales.reduce((sum, s) => sum + s.quantity, 0);

  // daily sales average
  const avgDailySale = totalSold / 15;

  // calculate days until stock finish
  const daysUntilStockout =
    avgDailySale > 0 ? Math.floor(currentStock / avgDailySale) : null;

  // get supplier
  const supplier = inv.product.productSuppliers[0]?.supplier;

  // add to alerts array
  alerts.push({
    product_id: inv.product.id,
    product_name: inv.product.name,
    sku: inv.product.sku,
    warehouse_id: inv.warehouse.id,
    warehouse_name: inv.warehouse.name,
    current_stock: currentStock,
    threshold: threshold,
    days_until_stockout: daysUntilStockout,
    supplier: supplier
      ? {
          id: supplier.id,
          name: supplier.name,
          contact_email: supplier.contactEmail ?? "",
        }
      : null,
  });
}
```

## 🔧 Setup Instructions

### Prerequisites

- Node.js
- PostgreSQL
- npm or pnpm

### Installation

```bash
#Install pnpm
npm install -g pnpm # or can continue with npm
```

```bash
# Clone repository
git clone https://github.com/TejasK30/stockflow.git
cd stockflow

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run push
pnpm push

# Run Prisma migrations
pnpm migrate-dev

# Generate Prisma client
pnpm generate

# seed demo data for testing purpose
pnpm seed

# Start development server
pnpm dev
```

### Testing the API

```bash
# Get low stock alerts for company ID 1
# test either using postman or via curl
http://localhost:5000/api/companies/1/alerts/low-stock
```
