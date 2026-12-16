# Decisões adotadas na versão 1.0.0

Cada item abaixo foi resolvido com um padrão conservador para entregar a 1.0.0. Todos podem ser revistos sem mexer no resto do plugin.

| Tema | Decisão adotada | Como mudar |
|---|---|---|
| Armazenamento do app | RxDB gratuito com Dexie (IndexedDB), sem `rxdb-premium` | Trocar o adaptador em `open-pdv-app/packages/database/src/adapters/storage` |
| Limite de 13 coleções do RxDB | Elevado a 1000 por patch (`patches/rxdb@17.6.0.patch`, Apache-2.0) | Remover o patch e reduzir as coleções abertas |
| Plataformas | Somente web (`/pos/`); nativo e desktop não suportados | Exigiria outro armazenamento nativo livre |
| Multi-loja do Pro | Não implementado; um único site e vários caixas | Recurso novo, fora da 1.0.0 |
| Histórico de relatórios | 92 dias (`Reports_Registry::HISTORY_DAYS`) | Alterar a constante |
| Impressão em nuvem | Somente Star CloudPRNT e Epson SDP (a impressora consulta o site) | Novos provedores seriam serviços externos, fora do escopo |
| Webhooks de pagamento | O plugin não tem; só filtros de compatibilidade com o WooCommerce Stripe | Nada a remover |
| Links de ajuda | Apontam para a página do plugin (`?erro=CÓDIGO` nos códigos de erro) | `packages/utils/src/logger/constants.ts` |
| Índices do Dexie | Índices opcionais removidos; os obrigatórios ficam | Reavaliar em catálogos muito grandes |
| Licenças das bibliotecas | Lidas nos cabeçalhos dos arquivos (CREDITS.md) | Conferir os textos LICENSE antes de distribuir |
| Tamanho do repositório | `assets/app` (41 MB) versionado | Gerar o app no release em vez de versionar |
| ZPL | UTF-8 com `^CI28`; sem teste em impressora física | Testar na impressora do cliente |
