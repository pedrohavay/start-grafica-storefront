import { listCategories } from "@lib/data/categories"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Plus } from "@medusajs/icons"

export default async function PopularCategories() {
  const categories = await listCategories({
    limit: 11,
    parent_category_id: "null",
  }).catch(() => [])

  if (!categories || categories.length === 0) {
    return null
  }

  const topCategories = categories.slice(0, 11)

  return (
    <section className="content-container py-10 small:py-14">
      <div className="flex items-end justify-between mb-6">
        <h2 className="text-xl small:text-2xl font-semibold text-ui-fg-base">
          Categorias populares
        </h2>
      </div>
      <ul className="grid grid-cols-3 small:grid-cols-6 gap-x-4 gap-y-6 small:grid-cols-6 xl:grid-cols-6">
        {topCategories.map((cat: any) => (
          <li key={cat.id}>
            <LocalizedClientLink
              href={`/categories/${cat.handle}`}
              className="flex flex-col items-center gap-3 text-center group"
            >
              <div className="w-20 h-20 small:w-24 small:h-24 rounded-full bg-ui-bg-subtle border border-ui-border-base flex items-center justify-center overflow-hidden group-hover:border-ui-border-strong transition-colors">
                <span className="text-2xl font-bold text-ui-fg-muted">
                  {(cat.name || "?").charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs small:text-sm text-ui-fg-base line-clamp-2">
                {cat.name}
              </span>
            </LocalizedClientLink>
          </li>
        ))}
        <li>
          <LocalizedClientLink
            href="/categories"
            className="flex flex-col items-center gap-3 text-center group"
          >
            <div className="w-20 h-20 small:w-24 small:h-24 rounded-full bg-ui-bg-subtle border border-ui-border-base flex items-center justify-center group-hover:border-ui-border-strong transition-colors">
              <Plus />
            </div>
            <span className="text-xs small:text-sm text-ui-fg-subtle">
              Ver todas
            </span>
          </LocalizedClientLink>
        </li>
      </ul>
    </section>
  )
}
