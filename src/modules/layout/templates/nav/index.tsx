import { Suspense } from "react"

import { listRegions } from "@lib/data/regions"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listCategories } from "@lib/data/categories"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"
import { MagnifyingGlass, User } from "@medusajs/icons"
import Image from "next/image"

export default async function Nav() {
  const [regions, locales, currentLocale, categoriesRaw] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    listCategories({ limit: 12, parent_category_id: "null" }).catch(() => []),
  ])

  const topCategories = (categoriesRaw || []).slice(0, 8)

  return (
    <div className="sticky top-0 inset-x-0 z-50 bg-white border-b border-ui-border-base">
      {/* Utility bar */}
      <div className="bg-ui-bg-subtle text-ui-fg-subtle text-xs">
        <div className="content-container flex items-center justify-between h-8">
          <div className="flex items-center gap-x-6">
            <LocalizedClientLink
              href="/cupons"
              className="hover:text-ui-fg-base"
            >
              Cupons
            </LocalizedClientLink>
            <LocalizedClientLink href="/blog" className="hover:text-ui-fg-base">
              Blog
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/atacado"
              className="hover:text-ui-fg-base hidden small:inline"
            >
              Compre no atacado
            </LocalizedClientLink>
          </div>
          <div className="flex items-center gap-x-4">
            <LocalizedClientLink
              href="/ajuda"
              className="hover:text-ui-fg-base hidden small:inline"
            >
              Central de Ajuda
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/account/orders"
              className="hover:text-ui-fg-base"
            >
              Meus Pedidos
            </LocalizedClientLink>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="relative">
        <nav className="content-container flex items-center gap-4 h-16">
          <div className="flex items-center gap-2">
            <div className="small:hidden">
              <SideMenu
                regions={regions}
                locales={locales}
                currentLocale={currentLocale}
              />
            </div>
            <LocalizedClientLink
              href="/"
              className="flex items-center"
              data-testid="nav-store-link"
              aria-label="Start Gráfica"
            >
              <Image
                src="/logo.png"
                alt="Start Gráfica"
                width={640}
                height={160}
                priority
                className="h-9 small:h-10 w-auto"
              />
            </LocalizedClientLink>
          </div>

          {/* Search bar */}
          <form
            action="/search"
            method="GET"
            className="hidden small:flex flex-1 max-w-3xl mx-auto"
          >
            <div className="relative w-full">
              <input
                type="search"
                name="q"
                placeholder="O que você procura?"
                className="w-full h-10 pl-4 pr-10 rounded-full border border-ui-border-base text-sm bg-ui-bg-subtle focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-magenta"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-ui-fg-subtle hover:text-brand-magenta"
              >
                <MagnifyingGlass />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-x-5 ml-auto">
            <LocalizedClientLink
              className="hidden small:flex items-center gap-1 text-sm text-ui-fg-subtle hover:text-ui-fg-base"
              href="/account"
              data-testid="nav-account-link"
            >
              <User />
              <span>Minha conta</span>
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-ui-fg-base flex gap-2 text-sm"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Carrinho (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>

      {/* Categories bar */}
      {topCategories.length > 0 && (
        <div className="hidden small:block border-t border-ui-border-base">
          <div className="content-container">
            <ul className="flex items-center gap-x-6 h-10 text-sm overflow-x-auto">
              {topCategories.map((cat: any) => {
                const isHighlight = /linhas?\s+especiais|lancament|destaque/i.test(
                  cat.name || ""
                )
                return (
                  <li key={cat.id} className="shrink-0">
                    <LocalizedClientLink
                      href={`/categories/${cat.handle}`}
                      className={
                        isHighlight
                          ? "px-3 py-1 bg-brand-magenta text-white rounded-full font-medium hover:bg-brand-magenta-600"
                          : "text-ui-fg-subtle hover:text-brand-magenta"
                      }
                    >
                      {cat.name}
                    </LocalizedClientLink>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
