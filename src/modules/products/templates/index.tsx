import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import ProductActionsWrapper from "./product-actions-wrapper"
import { getPrintConfig } from "@lib/data/print-config"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate: React.FC<ProductTemplateProps> = async ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const printConfig = await getPrintConfig(product.id)

  return (
    <>
      <div className="content-container pt-4 pb-3 text-xs text-ui-fg-subtle">
        <LocalizedClientLink href="/" className="hover:text-ui-fg-base">
          Home
        </LocalizedClientLink>
        {product.categories?.[0] && (
          <>
            <span className="mx-2">/</span>
            <LocalizedClientLink
              href={`/categories/${product.categories[0].handle}`}
              className="hover:text-ui-fg-base"
            >
              {product.categories[0].name}
            </LocalizedClientLink>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-ui-fg-base">{product.title}</span>
      </div>

      <div
        className="content-container grid grid-cols-1 small:grid-cols-[1.7fr_1fr] gap-8 pb-16"
        data-testid="product-container"
      >
        <div className="flex flex-col gap-8 small:col-start-1 small:row-start-1">
          <ImageGallery images={images} />
          <ProductInfo product={product} />
        </div>

        <Suspense
          fallback={
            <ProductActions
              disabled={true}
              product={product}
              region={region}
              printConfig={printConfig}
            />
          }
        >
          <ProductActionsWrapper
            id={product.id}
            region={region}
            printConfig={printConfig}
          />
        </Suspense>
      </div>

      <div className="content-container pb-16">
        <ProductTabs product={product} />
      </div>

      <div
        className="content-container my-16 small:my-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
