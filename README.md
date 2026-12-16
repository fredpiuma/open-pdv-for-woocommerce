# Open PDV for WooCommerce

Ponto de venda (PDV) livre para WooCommerce: todos os recursos liberados, **sem licença, sem telemetria e sem conexões externas**. Licença **GPL-3.0-or-later**.

> **Aviso de não afiliação.** Open PDV for WooCommerce é um fork independente do plugin *WCPOS – Point of Sale for WooCommerce* 2.0.11, de Paul Kilmurray (kilbot). Não é afiliado, endossado nem mantido pelo WCPOS ou por seus autores. Veja [CREDITS.md](CREDITS.md).

## O que o plugin faz

- Tela de PDV no navegador em `/pos/`, com busca e leitura de código de barras, carrinho, clientes, cupons, reembolsos, relatórios e fechamento de caixa.
- Vários caixas, edição de produtos, estoque e preços, clientes e cupons direto no PDV.
- Formas de pagamento: dinheiro, cartão, **PIX** e **cartão de débito**. PIX e débito podem ser mapeados para um gateway do WooCommerce (Configurações › Checkout), para os relatórios saírem com a forma de pagamento correta.
- Recibos e modelos de impressão: A4/PDF, térmica (ESC/POS) e etiquetas. Impressão automática por **Star CloudPRNT** e **Epson Server Direct Print**, em que a própria impressora consulta o seu site.
- Menu do WordPress: **PDV**, **Configurações**, **Modelos**.

## Privacidade e rede

- Nenhum dado sai do seu site. O plugin não faz requisições a servidores de terceiros: não há CDN, telemetria, relatório de erros, verificação de licença, atualizador remoto nem download de traduções ou fontes.
- O app do PDV, as traduções, as fontes e as imagens vão dentro do pacote (`assets/app/`).
- Para conferir: ligue `WP_HTTP_BLOCK_EXTERNAL` e abra `/pos/` com a aba Rede do navegador. Só aparece o domínio do seu site. (O avatar do Gravatar na barra de administração é do núcleo do WordPress, não do plugin.)

## Requisitos

WordPress 5.6+, PHP 7.4+, WooCommerce 9.0+.

## Instalação

**[Baixar o plugin (zip da última versão)](https://github.com/fredpiuma/open-pdv-for-woocommerce/releases/latest/download/open-pdv-for-woocommerce.zip)**

Esse zip tem só os arquivos do plugin. Não use o "Source code (zip)" do GitHub para instalar: ele traz arquivos de desenvolvimento e a pasta fica com o nome errado.

### Pelo painel do WordPress

1. Baixe o zip pelo link acima.
2. Em **Plugins → Adicionar novo → Enviar plugin**, escolha o arquivo e clique em **Instalar agora**.
3. Ative o **Open PDV for WooCommerce** (o WooCommerce precisa estar ativo).
4. Em **Configurações → Links permanentes**, salve uma vez para atualizar as regras de URL.
5. Abra **PDV** no menu ou acesse `https://seusite.com.br/pos/`.

Para atualizar, envie o zip da versão nova da mesma forma e confirme a substituição da versão instalada.

### Pelo WP-CLI

```bash
wp plugin install https://github.com/fredpiuma/open-pdv-for-woocommerce/releases/latest/download/open-pdv-for-woocommerce.zip --force --activate
```

O mesmo comando instala e atualiza: o `--force` substitui a versão instalada pela última, já que o plugin não tem atualização automática pelo painel.

Requer WordPress 5.6+, PHP 7.4+ e WooCommerce 9.0+.

## Compatibilidade com o ecossistema WCPOS

Para manter a compatibilidade de protocolo entre o plugin e o app, ficam inalterados: o namespace REST `wcpos/v1` e `wcpos/v2`, os cabeçalhos `X-WCPOS-*`, o parâmetro `?wcpos=1`, as chaves de meta (`_woocommerce_pos_uuid`, `_woocommerce_pos_data`, `_wcpos_*`) e os códigos de erro `wcpos_*` trocados com o app. Todo o resto (classes, funções, opções, hooks, CSS, JS) usa `OpenPDV` e `open_pdv_`. A lista completa está em [CREDITS.md](CREDITS.md).

## Desenvolvimento

- Lançar uma versão: veja a seção "Versões e releases" do `AGENTS.md`.
- Painel administrativo: `pnpm install && pnpm build` (Vite, React; gera `assets/js` e `assets/css`).
- App do PDV (Expo / React Native web): repositório `open-pdv-app`, `node scripts/build-plugin-web.mjs <pasta-do-plugin>`.
- Testes: `pnpm --filter @open-pdv/settings test` (e `template-gallery`, `template-editor`).

---

### Precisa de uma solução sob medida para a sua loja?

**Frederico de Castro** · Senior Web Developer & Software Architect

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/5511914636944)
[![E-mail](https://img.shields.io/badge/E--mail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:contato@fredericodecastro.com.br)
[![Site](https://img.shields.io/badge/Site-0F766E?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.fredericodecastro.com.br/links/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/fredericodecastro/)
[![Telegram](https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/fredericomdecastro)
