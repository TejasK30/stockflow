import { Request, Response } from "express"
import { PrismaClient } from "../generated/prisma"
import { LowStockAlert } from "../types"

/** *
 * Gets the company id from request
 * finds the company from the request if not exists returns the not found response
 * recent sales are calculated based on recent sales in timeframe of 15 days
 * retrieves data from db from inventory with sales
 * gets threshold -> calculates daily sale
 * calculates days until stock will be empty
 * adds it to alerts array and send response back to user
 */

const prisma = new PrismaClient()

export const alertController = async (req: Request, res: Response) => {
  try {
    const companyId = parseInt(req.params.id)

    const company = await prisma.company.findUnique({
      where: { id: companyId },
    })

    if (!company) {
      return res.status(404).json({ message: "Company not found" })
    }

    // getting last 15 days sales data
    const recentSales = new Date()

    recentSales.setDate(recentSales.getDate() - 15)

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
    })

    const alerts: LowStockAlert[] = []

    for (const inv of inventoryWithSales) {
      // get threshold for product category if not set it to 10
      const threshold = inv.product.category?.lowStockThreshold ?? 10

      // get current stock
      const currentStock = inv.quantity

      if (currentStock >= threshold) continue

      // total sold quantity
      const totalSold = inv.product.sales.reduce(
        (sum, s) => sum + s.quantity,
        0
      )

      // daily sales average
      const avgDailySale = totalSold / 15

      // calculate days until stock finish
      const daysUntilStockout =
        avgDailySale > 0 ? Math.floor(currentStock / avgDailySale) : null

      // get supplier
      const supplier = inv.product.productSuppliers[0]?.supplier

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
      })
    }

    return res.json({
      alerts,
      total_alerts: alerts.length,
    })
  } catch (error) {
    console.log(error)
    return res
      .status(500)
      .json({ message: "Internal server error please try again later!" })
  }
}
