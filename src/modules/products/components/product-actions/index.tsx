"use client"

import { addToCart } from "@lib/data/cart"
import { addPrintLineItem, StorePrintConfig } from "@lib/data/print-config"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Button, clx } from "@medusajs/ui"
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
    router.replace(pathname + "?" + params.toString())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant, isValidVariant])

  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({ ...prev, [optionId]: value }))
  }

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

  return (
    <>
      {/* LEFT COLUMN: Configuration */}
      <div className="small:col-start-1 small:row-start-2 flex flex-col gap-6">
        {printConfig && (
          <div className="rounded-lg border-l-4 border-brand-magenta bg-brand-magenta-50 px-5 py-4">
            <div className="text-xs uppercase tracking-wider text-brand-magenta font-semibold">
              Seu projeto começa aqui
            </div>
            <div className="mt-1 flex items-center gap-3 text-sm text-ui-fg-subtle">
              <span className="font-medium text-ui-fg-base">
                {PriceTypeLabels[priceType]}
              </span>
              <span>
                Produção em {printConfig.production_time_days} dia(s) útil(eis)
              </span>
            </div>
          </div>
        )}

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
                Área: {areaSqm.toFixed(2)} m²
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

      {/* RIGHT COLUMN: Sticky Summary */}
      <aside className="small:col-start-2 small:row-start-1 small:row-span-2 h-max small:sticky small:top-28 small:self-start">
        <div className="rounded-xl border border-ui-border-base bg-white p-5 shadow-sm flex flex-col gap-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-ui-fg-muted">
            Resumo
          </div>

          {/* Quantity */}
          <div>
            <div className="text-xs text-ui-fg-subtle mb-1">Quantidade</div>
            <div className="inline-flex items-center border border-ui-border-base rounded-md">
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.max(minQuantity, q - 1))
                }
                disabled={quantity <= minQuantity}
                className="w-9 h-9 text-lg text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-40"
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
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-9 h-9 text-lg text-ui-fg-subtle hover:text-ui-fg-base"
              >
                +
              </button>
            </div>
            {minQuantity > 1 && (
              <div className="mt-1 text-[11px] text-ui-fg-muted">
                Mínimo: {minQuantity} un.
              </div>
            )}
          </div>

          {/* Unit price context */}
          <div className="border-t border-ui-border-base pt-3">
            <div className="flex justify-between text-xs text-ui-fg-subtle">
              <span>
                {priceType === "per_sqm"
                  ? "Preço por m²"
                  : "Preço unitário"}
              </span>
              <span>
                {formattedBase ?? "—"}
                {priceType === "per_sqm" ? " / m²" : " / un."}
              </span>
            </div>
            {priceType === "per_sqm" && areaSqm !== null && (
              <div className="flex justify-between text-xs text-ui-fg-subtle mt-1">
                <span>Unitário ({areaSqm.toFixed(2)} m²)</span>
                <span>{formattedUnit}</span>
              </div>
            )}
          </div>

          {/* Total */}
          <div className="border-t border-ui-border-base pt-3 flex items-baseline justify-between">
            <span className="text-sm text-ui-fg-subtle">Total</span>
            <span className="text-2xl font-bold text-brand-magenta">
              {formattedTotal}
            </span>
          </div>

          {error && (
            <div className="text-xs text-ui-tag-red-text bg-ui-tag-red-bg rounded-md px-3 py-2">
              {error}
            </div>
          )}

          {validationError && !error && (
            <div className="text-xs text-ui-fg-muted">{validationError}</div>
          )}

          <Button
            onClick={handleAddToCart}
            disabled={disableCTA}
            variant="primary"
            className="w-full h-12 text-base !bg-brand-magenta hover:!bg-brand-magenta-600 !border-brand-magenta"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant
              ? "Selecione uma opção"
              : !inStock
              ? "Indisponível"
              : "Comprar"}
          </Button>

          <ul className="flex flex-col gap-2 pt-2 border-t border-ui-border-base">
            <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
              <span className="text-ui-fg-muted mt-0.5">✓</span>
              <span>Envio da arte por upload após a compra</span>
            </li>
            <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
              <span className="text-ui-fg-muted mt-0.5">✓</span>
              <span>Garantia de reimpressão em caso de defeito</span>
            </li>
            {printConfig && (
              <li className="flex items-start gap-2 text-xs text-ui-fg-subtle">
                <span className="text-ui-fg-muted mt-0.5">✓</span>
                <span>
                  Produção em {printConfig.production_time_days} dia(s) útil(eis)
                </span>
              </li>
            )}
          </ul>

          {/* Config recap */}
          {selectedVariant && (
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
        {values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            disabled={disabled}
            className={clx(
              "h-11 rounded-md border-2 text-sm text-left px-3 transition-colors",
              v === current
                ? "border-brand-magenta bg-brand-magenta-50 text-ui-fg-base font-medium"
                : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-subtle hover:border-brand-magenta/40"
            )}
          >
            {v}
          </button>
        ))}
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
