# Changelog

## [1.2.0] - 2026-12-16

### Produtos agrupados em sequência
- Na ordem por nome do PDV, os itens de cada conjunto aparecem lado a lado. Primeiro vêm os produtos fora de grupos, em ordem alfabética; depois os conjuntos, pela ordem alfabética do nome do grupo, e dentro de cada um a ordem cadastrada no grupo.
- Não é preciso configurar nada nos aparelhos. O PDV aplica a nova ordem na primeira sincronização (cerca de um minuto depois de aberto).

## [1.1.0] - 2026-12-16

### Produtos agrupados
- No PDV, os grupos do **WPC Grouped Product** (`woosg`) e os pacotes do **WPC Product Bundles** (`woosb`) deixam de aparecer. No lugar deles aparecem os produtos de dentro (simples ou variáveis), também nas categorias do grupo. Antes, um grupo entrava no carrinho com R$ 0.
- A loja online e o cadastro dos produtos não mudam.

### Limitações
- O preço fixo ou o desconto do pacote não é aplicado: cada item é vendido pelo próprio preço.
- A quantidade definida no grupo não é aplicada, e um grupo que fixa uma variação mostra o produto com todas as variações.
- Se o grupo estiver configurado para vender também o produto principal, ele não aparece no PDV.

## 1.0.0 – 2026-12-15

Primeira versão do **Open PDV for WooCommerce**, fork do WCPOS 2.0.11 (histórico original em `docs/CHANGELOG-wcpos-upstream.md`).

### Distribuição
- Instalação pelo zip do último release (painel do WordPress e WP-CLI) e workflow que gera e anexa o zip a cada release.

### Liberado
- Todos os recursos antes "Pro" ficam ativos: reembolsos, edição de produtos, estoque, preços, clientes e cupons, vários caixas, relatórios com histórico, modelos e exportações.
- Novas formas de pagamento **PIX** e **cartão de débito**, com mapeamento para um gateway do WooCommerce.
- Menu: PDV, Configurações, Modelos.

### Removido
- Licença, ativação, teste, avisos de upgrade, banners e links de compra.
- Telemetria: PostHog, Sentry, EAS Observe, Novu, identificador anônimo, consentimento, relatório de erros e de desinstalação, beacon do carregador, verificação de integridade remota.
- Conexões externas: CDN (jsDelivr, cdn.wcpos.com), baixador de traduções e de fontes, catálogo de extensões, Cloud Print relay, PrintNode, Star Online, Gravatar e icon.horse no app, widget de Discord, site de demonstração, mini-apps remotos.

### Alterado
- App do PDV embutido no plugin (`assets/app/`), recompilado do fork MIT `open-pdv-app`.
- Armazenamento do app em IndexedDB com o RxDB gratuito (Dexie), sem `rxdb-premium`.
- Rebranding completo: namespace `OpenPDV`, prefixos `open_pdv_`, `OPEN_PDV_` e `open-pdv-`, slug e text domain `open-pdv-for-woocommerce`.
- Traduções incluídas: pt_BR (completa), es_ES, fr_FR, de_DE e it_IT (painel e app).
