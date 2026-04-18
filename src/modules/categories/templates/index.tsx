import { notFound } from "next/navigation"
import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]
  const getParents = (c: HttpTypes.StoreProductCategory) => {
    if (c.parent_category) {
      parents.push(c.parent_category)
      getParents(c.parent_category)
    }
  }
  getParents(category)

  return (
    <div className="content-container pt-4 pb-16" data-testid="category-container">
      {/* Breadcrumb */}
      <nav className="text-xs text-ui-fg-subtle">
        <LocalizedClientLink href="/" className="hover:text-ui-fg-base">
          Home
        </LocalizedClientLink>
        {parents
          .slice()
          .reverse()
          .map((p) => (
            <span key={p.id}>
              <span className="mx-2">/</span>
              <LocalizedClientLink
                href={`/categories/${p.handle}`}
                className="hover:text-ui-fg-base"
              >
                {p.name}
              </LocalizedClientLink>
            </span>
          ))}
        <span className="mx-2">/</span>
        <span className="text-ui-fg-base">{category.name}</span>
      </nav>

      {/* Header 50/50 */}
      <div className="grid grid-cols-1 small:grid-cols-2 gap-6 small:gap-10 mt-6 pb-6 border-b border-ui-border-base">
        <h1
          data-testid="category-page-title"
          className="text-3xl small:text-4xl font-bold leading-tight text-ui-fg-base"
        >
          {category.name}
        </h1>
        {category.description && (
          <p className="text-sm text-ui-fg-subtle self-end">
            {category.description}
          </p>
        )}
      </div>

      {/* Subcategories as horizontal chips */}
      {category.category_children && category.category_children.length > 0 && (
        <ul className="flex flex-wrap gap-2 mt-6">
          {category.category_children.map((c) => (
            <li key={c.id}>
              <LocalizedClientLink
                href={`/categories/${c.handle}`}
                className="inline-flex items-center h-9 px-4 rounded-full border border-ui-border-base text-sm text-ui-fg-subtle hover:text-brand-magenta hover:border-brand-magenta"
              >
                {c.name}
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      )}

      {/* Sort + grid */}
      <div className="mt-8 flex items-center justify-between">
        <div className="text-xs text-ui-fg-subtle">
          {category.products?.length ? `${category.products.length} Produto(s)` : ""}
        </div>
        <RefinementList sortBy={sort} data-testid="sort-by-container" />
      </div>

      <div className="mt-6">
        <Suspense
          fallback={
            <SkeletonProductGrid
              numberOfProducts={category.products?.length ?? 8}
            />
          }
        >
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            categoryId={category.id}
            countryCode={countryCode}
          />
        </Suspense>
      </div>
    </div>
  )
}
