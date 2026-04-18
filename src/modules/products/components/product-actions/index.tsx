"use client"

import { addToCart } from "@lib/data/cart"
import { addPrintLineItem, StorePrintConfig } from "@lib/data/print-config"
import { convertToLocale } from "@lib/util/money"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Button, clx } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { isEqual } from "lodash"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  printConfig?: StorePrintConfig | null
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt: any) => {
    acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const PriceTypeLabels: Record<string, string> = {
  per_sqm: "Sob medida (m²)",
  fixed: "Preço fixo",
  grade: "Grade de tamanhos",
  per_unit: "Por unidade",
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}

export default function ProductActions({
  product,
  region,
  printConfig,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const countryCode = useParams().countryCode as string

  const priceType = printConfig?.price_type ?? "fixed"
  const minQuantity =
    priceType === "grade" || priceType === "per_unit"
      ? printConfig?.min_quantity ?? 1
      : 1

  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [quantity, setQuantity] = useState<number>(minQuantity)
  const [widthCm, setWidthCm] = useState<string>("")
  const [heightCm, setHeightCm] = useState<string>("")
  const [customerLabel, setCustomerLabel] = useState<string>("")
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [zipInput, setZipInput] = useState<string>("")
  const [zipOpen, setZipOpen] = useState<boolean>(false)

  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) return
    return product.variants.find((v) =>
      isEqual(optionsAsKeymap(v.options), options)
    )
  }, [product.variants, options])

  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) =>
      isEqual(optionsAsKeymap(v.options), options)
    )
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null
    if (params.get("v_id") === value) return
    if (value) params.set("v_id", value)
    else params.delete("v_id")
    router.replace(pathname + "?" + params.toString(), { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant, isValidVariant])

  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({ ...prev, [optionId]: value }))
  }

  const hasSelectedConfig = useMemo(() => {
    return Object.values(options).some((v) => !!v)
  }, [options])

  const inStock = useMemo(() => {
    if (selectedVariant && !selectedVariant.manage_inventory) return true
    if (selectedVariant?.allow_backorder) return true
    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) > 0
    )
      return true
    return false
  }, [selectedVariant])

  const basePrice: number | null = useMemo(() => {
    const v: any = selectedVariant
    return v?.calculated_price?.calculated_amount ?? null
  }, [selectedVariant])

  const { cheapestPrice } = useMemo(
    () => getProductPrice({ product }),
    [product]
  )

  const displayBasePrice = basePrice ?? cheapestPrice?.calculated_price_number ?? null

  const currency =
    (selectedVariant as any)?.calculated_price?.currency_code ||
    region.currency_code ||
    "brl"

  const widthNum = Number(widthCm) || 0
  const heightNum = Number(heightCm) || 0
  const areaSqm =
    priceType === "per_sqm" && widthNum > 0 && heightNum > 0
      ? (widthNum * heightNum) / 10000
      : null

  const computedUnitPrice: number | null = useMemo(() => {
    if (basePrice == null) return null
    if (priceType === "per_sqm") {
      if (!areaSqm) return null
      return basePrice * areaSqm
    }
    return basePrice
  }, [basePrice, priceType, areaSqm])

  const total = useMemo(() => {
    if (computedUnitPrice == null) return null
    let t = computedUnitPrice * quantity
    const minP = printConfig?.min_price ?? 0
    if (minP && t < minP) t = minP
    return t
  }, [computedUnitPrice, quantity, printConfig])

  const validationError = useMemo((): string | null => {
    if (!selectedVariant || !isValidVariant) return null
    if (priceType === "per_sqm") {
      if (!widthNum || !heightNum) return "Informe largura e altura"
      if (printConfig?.min_width_cm && widthNum < printConfig.min_width_cm)
        return `Largura mínima: ${printConfig.min_width_cm} cm`
      if (printConfig?.max_width_cm && widthNum > printConfig.max_width_cm)
        return `Largura máxima: ${printConfig.max_width_cm} cm`
      if (printConfig?.min_height_cm && heightNum < printConfig.min_height_cm)
        return `Altura mínima: ${printConfig.min_height_cm} cm`
      if (printConfig?.max_height_cm && heightNum > printConfig.max_height_cm)
        return `Altura máxima: ${printConfig.max_height_cm} cm`
    }
    if (quantity < minQuantity)
      return `Quantidade mínima: ${minQuantity}`
    return null
  }, [
    selectedVariant,
    isValidVariant,
    priceType,
    widthNum,
    heightNum,
    quantity,
    minQuantity,
    printConfig,
  ])

  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    setIsAdding(true)
    try {
      if (printConfig) {
        await addPrintLineItem({
          variantId: selectedVariant.id,
          quantity,
          widthCm: priceType === "per_sqm" ? widthNum : null,
          heightCm: priceType === "per_sqm" ? heightNum : null,
          customerLabel: customerLabel.trim() || null,
          countryCode,
        })
      } else {
        await addToCart({
          variantId: selectedVariant.id,
          quantity,
          countryCode,
        })
      }
    } catch (e: any) {
      setError(e?.message || "Erro ao adicionar ao carrinho")
    } finally {
      setIsAdding(false)
    }
  }

  const disableCTA =
    !inStock ||
    !selectedVariant ||
    !!disabled ||
    isAdding ||
    !isValidVariant ||
    !!validationError

  const ctaLabel = isAdding
    ? "Adicionando..."
    : !selectedVariant || !isValidVariant
    ? "Selecione uma opção"
    : !inStock
    ? "Indisponível"
    : "Adicionar ao carrinho"

  const formattedUnit =
    computedUnitPrice != null
      ? convertToLocale({ amount: computedUnitPrice, currency_code: currency })
      : "—"
  const formattedTotal =
    total != null
      ? convertToLocale({ amount: total, currency_code: currency })
      : "—"
  const formattedBase =
    basePrice != null
      ? convertToLocale({ amount: basePrice, currency_code: currency })
      : null
  const formattedDisplayBase =
    displayBasePrice != null
      ? convertToLocale({ amount: displayBasePrice, currency_code: currency })
      : null
  const formattedMinPrice =
    printConfig?.min_price
      ? convertToLocale({
          amount: printConfig.min_price,
          currency_code: currency,
        })
      : null

  const headerBullets: { label: string }[] = [
    { label: "Impressão de alta qualidade" },
    ...(printConfig
      ? [
          {
            label: `Produção em ${printConfig.production_time_days} dia(s) útil(eis)`,
          },
        ]
      : []),
    { label: "Envio da arte por upload após a compra" },
    { label: "Garantia de reimpressão em caso de defeito" },
  ]

  return (
    <>
      {/* RIGHT COLUMN - TOP: Product Header (scrolls normally) */}
      <div className="small:col-start-2 small:row-start-1 flex flex-col gap-5">
        <div>
          {product.collection && (
            <LocalizedClientLink
              href={`/collections/${product.collection.handle}`}
              className="text-[11px] uppercase tracking-wider text-ui-fg-muted hover:text-ui-fg-base"
            >
              {product.collection.title}
            </LocalizedClientLink>
          )}
          <h1
            className="text-2xl small:text-3xl font-bold leading-tight text-ui-fg-base mt-1"
            data-testid="product-title"
          >
            {product.title}
          </h1>
          {product.subtitle && (
            <p className="text-sm text-ui-fg-subtle mt-2">{product.subtitle}</p>
          )}
        </div>

        {formattedDisplayBase && (
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ui-fg-muted">
              A partir de
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl font-bold text-ui-fg-base">
                {formattedDisplayBase}
              </span>
              {priceType === "per_sqm" && (
                <span className="text-sm text-ui-fg-subtle">/ m²</span>
              )}
            </div>
            {formattedMinPrice && (
              <div className="text-[11px] text-ui-fg-muted mt-1">
                Pedido mínimo de {formattedMinPrice}
              </div>
            )}
          </div>
        )}

        {product.description && (
          <p
            className="text-sm text-ui-fg-subtle line-clamp-3 whitespace-pre-line"
            data-testid="product-description"
          >
            {product.description}
          </p>
        )}

        <ul className="flex flex-col gap-2">
          {headerBullets.slice(0, 4).map((b, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-sm text-ui-fg-base"
            >
              <span
                aria-hidden
                className="mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-brand-magenta-50 text-brand-magenta text-[10px] font-bold"
              >
                ✓
              </span>
              <span>{b.label}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* LEFT COLUMN - ROW 2: Configuration */}
      <div
        id="configuration"
        className="small:col-start-1 small:row-start-2 flex flex-col gap-6 scroll-mt-28"
      >
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl small:text-2xl font-bold text-ui-fg-base">
            Configuração
          </h2>
          {printConfig && (
            <span className="text-[11px] uppercase tracking-wider text-ui-fg-muted">
              {PriceTypeLabels[priceType]}
            </span>
          )}
        </div>

        {(product.variants?.length ?? 0) > 1 &&
          (product.options || []).map((option) => (
            <OptionGroup
              key={option.id}
              option={option}
              current={options[option.id]}
              onChange={(val) => setOptionValue(option.id, val)}
              disabled={!!disabled || isAdding}
            />
          ))}

        {priceType === "per_sqm" && (
          <div className="rounded-lg border border-ui-border-base p-5">
            <div className="text-sm font-semibold text-ui-fg-base mb-1">
              Dimensões
            </div>
            <div className="text-xs text-ui-fg-subtle mb-4">
              Informe largura e altura em centímetros. O preço é calculado por
              m².
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FieldNumber
                label="Largura (cm)"
                value={widthCm}
                onChange={setWidthCm}
                hint={
                  printConfig?.min_width_cm || printConfig?.max_width_cm
                    ? `${printConfig?.min_width_cm ?? 0}–${
                        printConfig?.max_width_cm ?? "∞"
                      }`
                    : undefined
                }
              />
              <FieldNumber
                label="Altura (cm)"
                value={heightCm}
                onChange={setHeightCm}
                hint={
                  printConfig?.min_height_cm || printConfig?.max_height_cm
                    ? `${printConfig?.min_height_cm ?? 0}–${
                        printConfig?.max_height_cm ?? "∞"
                      }`
                    : undefined
                }
              />
            </div>
            {areaSqm !== null && (
              <div className="mt-3 text-xs text-ui-fg-subtle">
                Área: <span className="font-medium text-ui-fg-base">{areaSqm.toFixed(2)} m²</span>
              </div>
            )}
          </div>
        )}

        {printConfig?.allow_customer_label && (
          <div className="rounded-lg border border-ui-border-base p-5">
            <div className="text-sm font-semibold text-ui-fg-base mb-1">
              Identificar seu item (opcional)
            </div>
            <div className="text-xs text-ui-fg-subtle mb-3">
              Adicione uma etiqueta para identificar este item no pedido
              (ex: "Loja Centro - Fachada").
            </div>
            <input
              type="text"
              maxLength={200}
              value={customerLabel}
              onChange={(e) => setCustomerLabel(e.target.value)}
              placeholder="Ex: Loja Centro - Fachada"
              className="w-full h-10 px-3 rounded-md border border-ui-border-base text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ui-border-interactive"
            />
          </div>
        )}

        {printConfig?.template_files && printConfig.template_files.length > 0 && (
          <div className="rounded-lg border border-ui-border-base p-5">
            <div className="text-sm font-semibold text-ui-fg-base mb-2">
              Gabaritos para download
            </div>
            <ul className="flex flex-wrap gap-2">
              {printConfig.template_files.map((url, i) => (
                <li key={i}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center h-9 px-3 rounded-full border border-ui-border-base text-xs text-ui-fg-subtle hover:text-ui-fg-base hover:border-ui-border-strong"
                  >
                    {extName(url) || `Arquivo ${i + 1}`}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {printConfig?.additional_notes && (
          <div className="rounded-lg border border-ui-border-base p-5 text-xs text-ui-fg-subtle whitespace-pre-line">
            {printConfig.additional_notes}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN - ROW 2+: Sticky Summary */}
      <aside className="small:col-start-2 small:row-start-2 small:row-span-2 h-max small:sticky small:top-28 small:self-start">
        <div className="rounded-xl border border-ui-border-base bg-white p-5 shadow-sm flex flex-col gap-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-ui-fg-muted">
            Resumo
          </div>

          {/* Quantity */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-ui-fg-subtle">Quantidade</span>
              {minQuantity > 1 && (
                <span className="text-[11px] text-ui-fg-muted">
                  mín. {minQuantity} un.
                </span>
              )}
            </div>
            <div className="inline-flex items-center border border-ui-border-base rounded-md">
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.max(minQuantity, q - 1))
                }
                disabled={quantity <= minQuantity}
                className="w-9 h-9 text-lg text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-40"
                aria-label="Diminuir quantidade"
              >
                −
              </button>
              <input
                type="number"
                min={minQuantity}
                value={quantity}
                onChange={(e) => {
                  const n = Number(e.target.value) || minQuantity
                  setQuantity(Math.max(minQuantity, n))
                }}
                className="w-14 h-9 text-center text-sm bg-transparent focus:outline-none"
                aria-label="Quantidade"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-9 h-9 text-lg text-ui-fg-subtle hover:text-ui-fg-base"
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>
          </div>

          {/* Price breakdown */}
          <div className="border-t border-ui-border-base pt-3 flex flex-col gap-1">
            <div className="flex justify-between text-xs text-ui-fg-subtle">
              <span>
                {priceType === "per_sqm" ? "Preço por m²" : "Preço unitário"}
              </span>
              <span>
                {formattedBase ?? "—"}
                {priceType === "per_sqm" ? " / m²" : " / un."}
              </span>
            </div>
            {priceType === "per_sqm" && areaSqm !== null && (
              <div className="flex justify-between text-xs text-ui-fg-subtle">
                <span>Unitário ({areaSqm.toFixed(2)} m²)</span>
                <span>{formattedUnit}</span>
              </div>
            )}
          </div>

          {/* Total */}
          <div className="border-t border-ui-border-base pt-3 flex items-baseline justify-between">
            <span className="text-sm text-ui-fg-subtle">Total</span>
            <span className="text-2xl font-bold text-ui-fg-base">
              {formattedTotal}
            </span>
          </div>

          {/* Shipping estimator */}
          <div className="border-t border-ui-border-base pt-3">
            {!zipOpen ? (
              <button
                type="button"
                onClick={() => setZipOpen(true)}
                className="text-xs text-brand-magenta hover:text-brand-magenta-600 font-medium"
              >
                Simular frete
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="text-xs text-ui-fg-subtle">
                  Estimativa de frete
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={zipInput}
                    onChange={(e) =>
                      setZipInput(e.target.value.replace(/\D/g, "").slice(0, 8))
                    }
                    placeholder="CEP"
                    className="flex-1 h-9 px-3 rounded-md border border-ui-border-base text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ui-border-interactive"
                  />
                  <button
                    type="button"
                    className="h-9 px-3 rounded-md bg-ui-bg-subtle text-xs font-medium text-ui-fg-base hover:bg-ui-bg-base-hover border border-ui-border-base"
                  >
                    Calcular
                  </button>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="text-xs text-ui-tag-red-text bg-ui-tag-red-bg rounded-md px-3 py-2">
              {error}
            </div>
          )}

          {validationError && !error && (
            <div className="text-xs text-ui-fg-muted">{validationError}</div>
          )}

          {/* CTA */}
          <Button
            onClick={handleAddToCart}
            disabled={disableCTA}
            variant="primary"
            className="w-full h-12 text-base !bg-ui-fg-base hover:!bg-ui-fg-subtle !border-ui-fg-base disabled:!bg-ui-bg-disabled disabled:!text-ui-fg-disabled disabled:!border-ui-border-base flex items-center justify-center gap-2"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!isAdding && <CartIcon className="w-5 h-5" />}
            <span>{ctaLabel}</span>
          </Button>

          {/* Micro-benefits */}
          <ul className="flex flex-col gap-2 pt-2 border-t border-ui-border-base">
            <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
              <span className="text-ui-fg-muted mt-0.5" aria-hidden>↑</span>
              <span>Envio da arte após a compra</span>
            </li>
            <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
              <span className="text-ui-fg-muted mt-0.5" aria-hidden>✎</span>
              <span>Serviço de design disponível</span>
            </li>
            <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
              <span className="text-ui-fg-muted mt-0.5" aria-hidden>✓</span>
              <span>Garantia de reimpressão</span>
            </li>
          </ul>

          {/* Configuration recap — only after at least 1 option picked */}
          {hasSelectedConfig && selectedVariant && (
            <div className="border-t border-ui-border-base pt-3">
              <div className="text-xs font-semibold text-ui-fg-base mb-2">
                Configuração escolhida
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedVariant.options?.map((opt: any) => (
                  <span
                    key={opt.id}
                    className="inline-flex items-center h-6 px-2 text-[11px] rounded-full bg-ui-bg-subtle text-ui-fg-subtle"
                  >
                    {opt.value}
                  </span>
                ))}
                {priceType === "per_sqm" && areaSqm !== null && (
                  <span className="inline-flex items-center h-6 px-2 text-[11px] rounded-full bg-ui-bg-subtle text-ui-fg-subtle">
                    {widthNum}×{heightNum} cm
                  </span>
                )}
                {customerLabel && (
                  <span className="inline-flex items-center h-6 px-2 text-[11px] rounded-full bg-ui-bg-subtle text-ui-fg-subtle">
                    "{customerLabel}"
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}

function OptionGroup({
  option,
  current,
  onChange,
  disabled,
}: {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  onChange: (v: string) => void
  disabled: boolean
}) {
  const values = (option.values ?? []).map((v) => v.value)
  return (
    <div className="rounded-lg border border-ui-border-base p-5">
      <div className="text-sm font-semibold text-ui-fg-base mb-1">
        {option.title}
      </div>
      <div className="text-xs text-ui-fg-subtle mb-3">
        Escolha uma das opções abaixo.
      </div>
      <div className="grid grid-cols-2 small:grid-cols-3 gap-2">
        {values.map((v) => {
          const active = v === current
          return (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              disabled={disabled}
              className={clx(
                "h-11 rounded-md border text-sm text-left px-3 flex items-center gap-2 transition-colors",
                active
                  ? "border-ui-fg-base bg-white text-ui-fg-base font-medium"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-subtle hover:border-ui-fg-base/40"
              )}
            >
              <span
                aria-hidden
                className={clx(
                  "inline-flex items-center justify-center w-4 h-4 rounded-full border",
                  active
                    ? "border-ui-fg-base"
                    : "border-ui-border-strong"
                )}
              >
                {active && (
                  <span className="w-2 h-2 rounded-full bg-ui-fg-base" />
                )}
              </span>
              <span className="truncate">{v}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FieldNumber({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-xs font-medium text-ui-fg-base">{label}</label>
        {hint && (
          <span className="text-[11px] text-ui-fg-muted">{hint} cm</span>
        )}
      </div>
      <input
        type="number"
        min={0}
        step="0.1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 rounded-md border border-ui-border-base text-sm bg-white focus:outline-none focus:ring-2 focus:ring-ui-border-interactive"
      />
    </div>
  )
}

function extName(url: string): string | null {
  try {
    const u = new URL(url)
    const path = u.pathname
    const match = path.match(/\.([a-z0-9]+)(?:$|\?)/i)
    return match ? match[1].toUpperCase() : null
  } catch {
    const match = url.match(/\.([a-z0-9]+)(?:$|\?)/i)
    return match ? match[1].toUpperCase() : null
  }
}
