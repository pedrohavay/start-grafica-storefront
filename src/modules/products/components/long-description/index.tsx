"use client"

import { clx } from "@medusajs/ui"
import { useState } from "react"

type LongDescriptionProps = {
  title?: string
  description?: string | null
}

const COLLAPSED_CHAR_LIMIT = 400

export default function LongDescription({
  title = "Descrição do produto",
  description,
}: LongDescriptionProps) {
  const [expanded, setExpanded] = useState(false)

  if (!description || !description.trim()) {
    return null
  }

  const isLong = description.length > COLLAPSED_CHAR_LIMIT

  return (
    <section
      id="product-description"
      className="rounded-lg border border-ui-border-base p-5 small:p-6 bg-white"
    >
      <h2 className="text-lg small:text-xl font-semibold text-ui-fg-base mb-3">
        {title}
      </h2>
      <div
        className={clx(
          "text-sm text-ui-fg-subtle whitespace-pre-line leading-relaxed",
          !expanded && isLong && "line-clamp-6"
        )}
      >
        {description}
      </div>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 text-sm font-medium text-brand-magenta hover:text-brand-magenta-600"
        >
          {expanded ? "Exibir menos" : "Exibir mais"}
        </button>
      )}
    </section>
  )
}
