# Companheiro de Arton

Aplicativo independente e local para apoio a mesas de Tormenta20. Nome provisório, sem afiliação oficial. Interface em português e dados armazenados no navegador com IndexedDB.

## Executar

Requer Node.js 22 LTS e npm. Na pasta do repositório:

```sh
npm install
npm run dev
```

Abra o endereço local impresso pelo Vite. Depois que um lockfile for gerado e incluído, prefira `npm ci` para instalação reproduzível. Comandos previstos:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
npm run test:e2e
```

## Funcionalidades nesta primeira entrega

- Alternância entre Mestre e Jogador.
- Cadastro, edição, duplicação, busca e remoção de criaturas e personagens. Campos essenciais, imagem local e contadores de recursos.
- Encontros salvos localmente, cópias independentes de criatura, jogadores temporários, iniciativa manual ou rolagem coletiva baseada no menor modificador cadastrado, navegação de turnos, marcador de derrota e alteração de recursos com desfazer de recurso disponível como próximo incremento.
- Backup ZIP local e restauração validada antes da substituição, com confirmação.
- Manifest e service worker via Vite PWA para instalação e uso offline após a carga inicial.

## Dados, instalação e publicação

Os dados ficam no IndexedDB do navegador neste perfil e nesta origem. Exportar backups periodicamente. Limpar os dados do site, perder o aparelho ou mudar protocolo/domínio/porta pode impedir acesso aos dados. A solicitação de armazenamento persistente é uma tentativa, não garantia.

Em Android, abra a aplicação publicada por HTTPS no Chrome, use o menu e escolha **Instalar app** ou **Adicionar à tela inicial**. A primeira carga deve terminar com rede disponível para armazenar o app shell.

O build em `dist/` pode ser servido por qualquer hospedagem estática HTTPS. Configure o caminho base do Vite antes da publicação se servir em subdiretório. GitHub Pages pode depender do plano da conta para repositórios privados. Alternativas incluem hospedagem estática HTTPS própria. Não publique o repositório nem altere sua visibilidade por esta configuração. Preserve a mesma origem em atualizações para manter acesso ao IndexedDB.

## Arquitetura e desenvolvimento

`src/store.ts` define os tipos, o esquema versionado Dexie e regras puras de iniciativa/recursos. `src/App.tsx` implementa interface e operações, `src/style.css` estilos responsivos e `vite.config.ts` build e PWA. O banco atual está na versão 1. A especificação é mais abrangente que esta primeira entrega. Ainda faltam editor completo de ficha, ações estruturadas, visualizador isolado sem controles estatísticos, desempate e surpresa, reforços, histórico de desfazer persistente, restauração de imagens integrada com pacote ZIP por arquivos, migrações e reconciliação entre abas, testes E2E e validação real em dispositivo Android.

Os dados são autorais do usuário. Não há bestiário oficial pré-carregado, backend, login, sincronização ou telemetria.
