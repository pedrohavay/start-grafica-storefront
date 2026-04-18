import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  return (
    <div id="product-info" className="flex flex-col gap-3">
      {product.collection && (
        <LocalizedClientLink
          href={`/collections/${product.collection.handle}`}
          className="text-xs uppercase tracking-wider text-ui-fg-muted hover:text-ui-fg-base"
        >
          {product.collection.title}
        </LocalizedClientLink>
      )}
      <h1
        className="text-2xl small:text-3xl font-bold leading-tight text-ui-fg-base"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      {product.subtitle && (
        <p className="text-sm text-ui-fg-subtle">{product.subtitle}</p>
      )}
      {product.description && (
        <p
          className="text-sm text-ui-fg-subtle whitespace-pre-line"
          data-testid="product-description"
        >
          {product.description}
        </p>
      )}
    </div>
  )
}

export default ProductInfo
