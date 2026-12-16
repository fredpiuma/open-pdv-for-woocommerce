# Open PDV for WooCommerce

Plugin WordPress de ponto de venda (PDV) para WooCommerce, fork livre do WCPOS 2.0.11. Namespace `OpenPDV`, prefixo `open_pdv_`, text domain `open-pdv-for-woocommerce`. O app do PDV (web) vem pronto em `assets/app/`, gerado a partir do repositório `open-pdv-app`. Veja `CREDITS.md` e `docs/DECISOES.md`.

## Produtos agrupados (woosg e woosb)

`includes/Services/Grouped_Products.php`: no PDV os grupos ficam ocultos e os itens são servidos nas categorias do grupo, com `menu_order` a partir de 1.000.000.000 para ficarem juntos na ordem por nome. O app usa esse valor em `promotedProductColumns()` (`open-pdv-app/packages/sync-core/src/protocol.ts`); mude os dois lados juntos. Mudança no que o PDV recebe sem salvar o registro precisa de `do_action( 'open_pdv_invalidate', $tipo, $id )`. Preço e desconto de pacote não são aplicados (decisão do dono).

## Build do app

`node scripts/build-plugin-web.mjs` apaga `assets/app/translations` quando `OPEN_PDV_TRANSLATIONS` não está definido. Sem a pasta de origem, restaure depois do build: `git checkout -- assets/app/translations`.

## Testes locais

O site `../lando-test` (https://openpdv-test.lndo.site) monta esta pasta como plugin. O WP-CLI roda no container: `docker exec openpdvtest_appserver_1 wp --allow-root --path=/app/wp`. O container não tem acesso à internet. O PDV aberto busca mudanças cerca de um minuto depois de carregar.

## Versões e releases

Toda melhoria ou correção entregue vira uma versão nova publicada no GitHub. Não termine a tarefa sem o release.

1. Escolha a versão (SemVer): correção → `X.Y.Z+1`; recurso novo ou melhoria → `X.Y+1.0`; quebra de compatibilidade → `X+1.0.0`.
2. Atualize a versão em todos estes lugares: cabeçalho `Version:` e constante `VERSION` de `open-pdv-for-woocommerce.php`, `Stable tag` do `readme.txt`, `Project-Id-Version` dos arquivos de `languages/` (opcional).
3. Acrescente a entrada `## [X.Y.Z] - AAAA-MM-DD` no topo do `CHANGELOG.md`, em português, dizendo o que mudou para quem usa o plugin.
4. Confira `php -l` nos arquivos PHP alterados.
5. Commit, push da `main`, e crie o release com as notas tiradas do CHANGELOG:
   `gh release create vX.Y.Z --title "Open PDV for WooCommerce X.Y.Z" --notes-file <notas.md> --latest`
   (não anexe arquivos: o workflow `.github/workflows/release.yml` gera e anexa `open-pdv-for-woocommerce.zip` e `open-pdv-for-woocommerce-X.Y.Z.zip`).
6. Acompanhe o workflow: `gh run list --workflow release.yml -L 1` e `gh run watch <id> --exit-status`.
7. Confirme: `gh release view vX.Y.Z --json assets -q '.assets[].name'` lista os dois zips, e
   `curl -sIL -o /dev/null -w "%{http_code}" https://github.com/fredpiuma/open-pdv-for-woocommerce/releases/latest/download/open-pdv-for-woocommerce.zip` responde `200`.
8. Se o workflow falhar por erro no próprio workflow: corrija na `main` e recrie release e tag (`gh release delete vX.Y.Z --yes --cleanup-tag` + `gh release create`), porque o workflow usa o código da tag.

Se o app do PDV mudar, gere o build em `open-pdv-app` (`node scripts/build-plugin-web.mjs <pasta-do-plugin>`), commite `assets/app/` e só então publique.
