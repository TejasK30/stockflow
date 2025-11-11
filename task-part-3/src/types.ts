export interface LowStockAlert {
  product_id: number
  product_name: string
  sku: string
  warehouse_id: number
  warehouse_name: string
  current_stock: number
  threshold: number
  days_until_stockout: number | null
  supplier: {
    id: number
    name: string
    contact_email: string
  } | null
}
