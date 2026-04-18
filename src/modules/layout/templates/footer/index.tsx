import { listCategories } from "@lib/data/categories"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export default async function Footer() {
  const productCategories = await listCategories().catch(() => [])

  const topLevel = (productCategories || []).filter(
    (c: any) => !c.parent_category
  )

  return (
    <footer className="border-t border-ui-border-base w-full bg-white">
      <div className="content-container flex flex-col w-full py-14">
        <div className="grid grid-cols-2 small:grid-cols-4 gap-8">
          <div className="col-span-2 small:col-span-1">
            <LocalizedClientLink
              href="/"
              className="inline-flex items-center"
              aria-label="Start Gráfica"
            >
              <Image
                src="/logo.png"
                alt="Start Gráfica"
                width={640}
                height={160}
                className="h-10 w-auto"
              />
            </LocalizedClientLink>
            <p className="mt-3 text-sm text-ui-fg-subtle max-w-xs">
              Impressão sob medida para seu negócio, com entrega em todo o
              Brasil.
            </p>
          </div>

          {topLevel.length > 0 && (
            <div>
              <div className="text-sm font-semibold text-ui-fg-base mb-3">
                Categorias
              </div>
              <ul className="flex flex-col gap-2">
                {topLevel.slice(0, 6).map((c: any) => (
                  <li key={c.id}>
                    <LocalizedClientLink
                      href={`/categories/${c.handle}`}
                      className="text-sm text-ui-fg-subtle hover:text-ui-fg-base"
                    >
                      {c.name}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="text-sm font-semibold text-ui-fg-base mb-3">
              Institucional
            </div>
            <ul className="flex flex-col gap-2 text-sm text-ui-fg-subtle">
              <li>
                <LocalizedClientLink
                  href="/ajuda"
                  className="hover:text-ui-fg-base"
                >
                  Central de Ajuda
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/sobre"
                  className="hover:text-ui-fg-base"
                >
                  Sobre a Start Gráfica
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/blog"
                  className="hover:text-ui-fg-base"
                >
                  Blog
                </LocalizedClientLink>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-ui-fg-base mb-3">
              Atendimento
            </div>
            <ul className="flex flex-col gap-2 text-sm text-ui-fg-subtle">
              <li>
                <LocalizedClientLink
                  href="/contato"
                  className="hover:text-ui-fg-base"
                >
                  Fale conosco
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/account/orders"
                  className="hover:text-ui-fg-base"
                >
                  Meus pedidos
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/politica-privacidade"
                  className="hover:text-ui-fg-base"
                >
                  Política de privacidade
                </LocalizedClientLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ui-border-base mt-10 pt-6 text-xs text-ui-fg-muted">
          © {new Date().getFullYear()} Start Gráfica. Todos os direitos
          reservados.
        </div>
      </div>
    </footer>
  )
}
