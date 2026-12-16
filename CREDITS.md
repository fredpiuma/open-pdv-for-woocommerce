# Créditos e licenças

## Obra original

**Open PDV for WooCommerce** é derivado de **WCPOS – Point of Sale for WooCommerce 2.0.11**
(<https://wcpos.com>), copyright © Paul Kilmurray (**kilbot**) e colaboradores, distribuído sob
**GPL-3.0-or-later** (plugin) e **MIT** (monorepo do app, `wcpos/monorepo`).
Os avisos de copyright originais foram preservados. O plugin original (versão 2.0.11) está em
`referencia/` no ambiente de desenvolvimento e não é distribuído neste repositório.

Este projeto não é afiliado ao WCPOS. Nome, logotipo e marca "WCPOS" pertencem aos seus titulares e
**não** são usados aqui (ícones e logotipo foram substituídos por arte própria).

## Autor deste fork

Frederico de Castro · <https://www.fredericodecastro.com.br> · contato@fredericodecastro.com.br

## Licença deste projeto

GPL-3.0-or-later (arquivo `LICENSE`). O app embutido em `assets/app/` é código MIT do monorepo WCPOS,
modificado (repositório `open-pdv-app`), e o seu aviso MIT acompanha o código-fonte desse repositório.

## Bibliotecas PHP (`vendor/`, `vendor_prefixed/`)

| Biblioteca | Licença |
|---|---|
| ramsey/uuid, ramsey/collection, brick/math | MIT |
| erusev/parsedown, mustache/mustache | MIT |
| symfony/polyfill-ctype, -php80, -php81 | MIT |
| dompdf/dompdf, dompdf/php-font-lib | LGPL-2.1 (cabeçalhos dos arquivos-fonte) |
| dompdf/php-svg-lib | LGPL-3.0-or-later (cabeçalhos dos arquivos-fonte) |
| picqer/php-barcode-generator | LGPL-3.0-or-later (cabeçalhos dos arquivos-fonte) |
| chillerlan/php-qrcode, php-settings-container | MIT e Apache-2.0 (cabeçalhos dos arquivos-fonte) |
| firebase/php-jwt | BSD-3-Clause |
| masterminds/html5 | MIT |
| sabberworm/php-css-parser | MIT |
| psr/http-factory, http-message, log | MIT |

As bibliotecas de `vendor_prefixed/` foram prefixadas com o namespace `OpenPDV\Vendor`. O código-fonte
original das bibliotecas LGPL está nos repositórios dos respectivos autores. **Conferir** os textos de licença
de cada pacote antes de uma distribuição oficial: as licenças acima foram lidas nos cabeçalhos dos arquivos-fonte, pois os arquivos LICENSE e `composer.json` das bibliotecas prefixadas não vieram no pacote original.

## Fontes e ativos

- **DejaVu / Bitstream Vera** (`fonts/packs/dejavu/`): licença livre Bitstream Vera/DejaVu (`LICENSE` na pasta).
- **Traduções** (pt_BR, es_ES, fr_FR, de_DE, it_IT; app e painel): projeto `wcpos/translations` (MIT), com o nome da marca trocado.
- Imagens de pré-visualização dos modelos (`assets/img/template-gallery/`): vieram do plugin original (GPL). Contêm a loja de demonstração "Coffee Monster".
- `@open-pdv/tsconfig`: adaptado de `@wcpos/tsconfig` (MIT, kilbot).
- Tela do app: RxDB (Apache-2.0), React Native / Expo (MIT), e demais dependências npm listadas nos `package.json`.

## Exceções de rebranding (nomes mantidos)

1. **Protocolo com o app** (compatibilidade com o ecossistema WCPOS): REST `wcpos/v1` e `wcpos/v2`, cabeçalhos `X-WCPOS-*`, parâmetro `wcpos=1`, caminho `/wcpos-display/`, metas e opções lidas pelo app (`_woocommerce_pos_uuid`, `_woocommerce_pos_data`, `_woocommerce_pos_tax_based_on`, `_woocommerce_pos_variable_prices`, `_wcpos_*`), capacidades `manage_woocommerce_pos*`, `view_woocommerce_pos_reports`, e códigos de erro `wcpos_*`.
2. **Integrações de terceiros**: WPSEO, WePOS, WooCommerce Tax, meta `_alg_ean` (EAN for WooCommerce), `wpfactory_eu_vat`.
3. **Menções ao autor original**: este arquivo, o cabeçalho do plugin e os avisos de copyright.
4. **Compatibilidade de classes**: o app trata erros `wcpos_*`; esquemas de impressoras Star/Epson mantêm seus nomes.
