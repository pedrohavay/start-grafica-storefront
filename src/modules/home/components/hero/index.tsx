import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  CurrencyDollar,
  Gift,
  ShieldCheck,
  ShoppingCart,
} from "@medusajs/icons"

const TRUST_SIGNALS = [
  {
    icon: <Gift />,
    tone: "text-brand-magenta",
    title: "Primeira compra?",
    subtitle: "Cupom DESCONTO10 em sua estreia",
  },
  {
    icon: <CurrencyDollar />,
    tone: "text-brand-cyan",
    title: "Frete até 50% OFF",
    subtitle: "Em todo o Brasil",
  },
  {
    icon: <ShieldCheck />,
    tone: "text-brand-magenta",
    title: "Compra Segura",
    subtitle: "Garantia de reimpressão",
  },
  {
    icon: <ShoppingCart />,
    tone: "text-brand-cyan",
    title: "Retirada na loja",
    subtitle: "Sem custo de frete",
  },
]

const Hero = () => {
  return (
    <div className="w-full">
      <div className="relative w-full h-[45vh] min-h-[280px] bg-gradient-to-br from-ui-bg-base to-ui-bg-subtle overflow-hidden">
        <div className="absolute inset-0 flex items-center">
          <div className="content-container">
            <div className="max-w-xl flex flex-col gap-4">
              <span className="text-xs font-semibold tracking-widest uppercase text-brand-magenta">
                Linha Premium
              </span>
              <h1 className="text-3xl small:text-5xl font-bold leading-tight text-ui-fg-base">
                Impressão sob medida, do jeito que seu negócio precisa.
              </h1>
              <p className="text-ui-fg-subtle max-w-md">
                Adesivos, banners, camisetas e muito mais — produzidos com
                qualidade gráfica e entregues onde você estiver.
              </p>
              <div className="flex gap-3 mt-2">
                <LocalizedClientLink
                  href="/store"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-brand-magenta text-white text-sm font-medium hover:bg-brand-magenta-600 transition-colors"
                >
                  Ver produtos
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/categories"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-ui-border-base text-sm font-medium hover:border-brand-magenta hover:text-brand-magenta transition-colors"
                >
                  Categorias
                </LocalizedClientLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust signals */}
      <div className="bg-ui-bg-subtle border-y border-ui-border-base">
        <div className="content-container">
          <ul className="grid grid-cols-2 small:grid-cols-4 divide-y small:divide-y-0 small:divide-x divide-ui-border-base">
            {TRUST_SIGNALS.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3 py-5 small:py-6 small:px-6 first:small:pl-0 last:small:pr-0"
              >
                <div className={`${item.tone} mt-0.5`}>{item.icon}</div>
                <div>
                  <div className="text-sm font-semibold text-ui-fg-base">
                    {item.title}
                  </div>
                  <div className="text-xs text-ui-fg-subtle mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Hero
