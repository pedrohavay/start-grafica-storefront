import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"

import ProductRailCarousel from "./carousel"

export default async function ProductRail({
  collection,
  region,
}: {
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products: pricedProducts },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
      fields: "*variants.calculated_price",
      limit: 12,
    },
  })

  if (!pricedProducts || pricedProducts.length === 0) {
    return null
  }

  return (
    <ProductRailCarousel
      title={collection.title}
      handle={collection.handle}
      products={pricedProducts}
      region={region}
    />
  )
}
