# Auditoria da versão 1.0.0

## Verificações executadas
- `php -l` em todos os arquivos PHP: sem erros.
- Painel (Vitest): settings 409, template-gallery 119, template-editor 85, i18n 11, todos passando.
- App (Jest): 13.9 mil testes passando. Falhas conhecidas e anteriores ao fork: `chart/utils` (depende do fuso, passa com `TZ=UTC`), `use-http-client` (2 testes; falham igual no commit original) e `bridge-recovery` (instável, passa isolado).
- Typecheck do app: 15 de 15 tarefas.
- PHPCS (WordPress, sniffs de i18n, segurança e funções alternativas): nenhum achado causado pelo rebranding. As divergências de text domain são strings do núcleo do WooCommerce (`woocommerce`) usadas de propósito.
- Lando (WordPress limpo, WooCommerce, `WP_DEBUG` e `WP_HTTP_BLOCK_EXTERNAL`): ativação sem erros, PDV carrega sem requisições externas, venda com PIX mapeado para gateway (`completed`), reembolso, estoque e preço, segundo caixa, endpoints de lojas, sessões, fechamentos e relatórios, 15 de 15 modelos de recibo em PDF A4, emissores ESC/POS, Star, ePOS-XML e texto.

## Exceções de marca antiga (justificadas)
Protocolo com o app (`wcpos/v1|v2`, `X-WCPOS-*`, `wcpos=1`, metas `_wcpos_*` e `_woocommerce_pos_*`, códigos `wcpos_*`, capacidades `*_woocommerce_pos*`, post types `wcpos_template` e `wcpos_store`), `@author` do autor original, integrações de terceiros e comentários de referência ao upstream.
