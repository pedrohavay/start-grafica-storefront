"use client"

import { HttpTypes } from "@medusajs/types"
import { ArrowLeftMini, ArrowRightMini } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import { useCallback, useEffect, useRef, useState } from "react"

type Props = {
  title: string
  handle: string
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}

export default function ProductRailCarousel({
  title,
  handle,
  products,
  region,
}: Props) {
  const scrollerRef = useRef<HTMLUListElement | null>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateEdges()
    const el = scrollerRef.current
    if (!el) return
    el.addEventListener("scroll", updateEdges, { passive: true })
    window.addEventListener("resize", updateEdges)
    return () => {
      el.removeEventListener("scroll", updateEdges)
      window.removeEventListener("resize", updateEdges)
    }
  }, [updateEdges])

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" })
  }

  return (
    <div className="content-container py-10 small:py-14">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-xl small:text-2xl font-semibold text-ui-fg-base">
            {title}
          </h2>
          <LocalizedClientLink
            href={`/collections/${handle}`}
            className="text-sm text-brand-magenta hover:text-brand-magenta-600"
          >
            Ver todos
          </LocalizedClientLink>
        </div>
        <div className="hidden small:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            disabled={atStart}
            aria-label="Anterior"
            className="w-10 h-10 rounded-full border border-ui-border-base flex items-center justify-center text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowLeftMini />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            disabled={atEnd}
            aria-label="Próximo"
            className="w-10 h-10 rounded-full border border-ui-border-base flex items-center justify-center text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowRightMini />
          </button>
        </div>
      </div>

      <ul
        ref={scrollerRef}
        className="flex gap-x-5 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-thin scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="snap-start shrink-0 basis-[46%] small:basis-[22%] xl:basis-[16%]"
          >
            <ProductPreview product={product} region={region} isFeatured />
          </li>
        ))}
      </ul>
    </div>
  )
}
