import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProductActions from "@modules/products/components/product-actions"
import { StorePrintConfig } from "@lib/data/print-config"

/**
 * Fetches real time pricing for a product and renders the product actions component.
 */
export default async function ProductActionsWrapper({
  id,
  region,
  printConfig,
}: {
  id: string
  region: HttpTypes.StoreRegion
  printConfig: StorePrintConfig | null
}) {
  const product = await listProducts({
    queryParams: { id: [id] },
    regionId: region.id,
  }).then(({ response }) => response.products[0])

  if (!product) {
    return null
  }

  return (
    <ProductActions product={product} region={region} printConfig={printConfig} />
  )
}
