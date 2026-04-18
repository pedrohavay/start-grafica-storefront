"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions, getCacheTag } from "./cookies"
import { getOrSetCart } from "./cart"

export type StorePrintConfig = {
  id: string
  price_type: "per_sqm" | "fixed" | "grade" | "per_unit"
  production_time_days: number
  min_price: number | null
  min_quantity: number | null
  min_width_cm: number | null
  max_width_cm: number | null
  min_height_cm: number | null
  max_height_cm: number | null
  template_files: string[] | null
  additional_notes: string | null
  allow_customer_label: boolean
}

export async function getPrintConfig(
  productId: string
): Promise<StorePrintConfig | null> {
  const next = { ...(await getCacheOptions("print-config")) }
  try {
    const res = await sdk.client.fetch<{
      print_config: StorePrintConfig | null
    }>(`/store/products/${productId}/print-config`, {
      method: "GET",
      next,
      cache: "force-cache",
    })
    return res.print_config
  } catch {
    return null
  }
}

export async function addPrintLineItem({
  variantId,
  quantity,
  widthCm,
  heightCm,
  customerLabel,
  countryCode,
}: {
  variantId: string
  quantity: number
  widthCm?: number | null
  heightCm?: number | null
  customerLabel?: string | null
  countryCode: string
}) {
  const cart = await getOrSetCart(countryCode)

  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }

  const headers = { ...(await getAuthHeaders()) }

  const body: Record<string, unknown> = {
    variant_id: variantId,
    quantity,
  }
  if (widthCm != null) body.width_cm = widthCm
  if (heightCm != null) body.height_cm = heightCm
  if (customerLabel) body.customer_label = customerLabel

  await sdk.client
    .fetch(`/store/carts/${cart.id}/print-line-items`, {
      method: "POST",
      body,
      headers,
    })
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)
      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}
