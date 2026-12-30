# Precificação 3D

App web simples, em português, para calcular o preço de projetos de impressão 3D e guardar o histórico de orçamentos.

Funciona no celular e no computador, sem instalar nada. É feito só com HTML, CSS e JavaScript — não precisa de build.

## Como usar

1. Abra o `index.html` no navegador ou acesse o endereço publicado no GitHub Pages.
2. Preencha o nome do projeto, o peso da peça, o tempo de impressão e os demais valores que quiser contar.
3. Veja o resultado na hora:
   - custo do filamento;
   - custo do tempo de impressão;
   - energia e outros custos;
   - preço sugerido e preço por peça;
   - entrada de 50%;
   - piso para negociação, calculado com R$ 15,00 por hora.
4. Clique em **Salvar no histórico** para guardar o orçamento.
5. No histórico, você pode buscar por projeto ou cliente, abrir/editar, duplicar e excluir orçamentos.

### Valores padrão

Preencha o valor da hora, o preço do filamento e a energia do jeito que você usa normalmente e clique em **Salvar valores como padrão**. Na próxima vez, o app já abre com esses valores.

O valor da hora começa em **R$ 18,00**, seguindo a fórmula:

> preço = horas de impressão × R$ 18,00 + custo do filamento

O piso de negociação usa **R$ 15,00 por hora** no lugar dos R$ 18,00.

### Energia

O campo de consumo é em **kW**. Por exemplo, uma impressora que consome em média 150 W equivale a **0,15 kW**. Informe também o preço do kWh da sua conta de luz. Se deixar qualquer um dos dois em zero, a energia não entra no cálculo.

### Purga / limpeza

Se o peso informado já é o total que o fatiador mostrou, deixe a purga em **0**. Se você informou só o peso da peça, coloque a purga/limpeza no campo próprio para ela entrar no custo do filamento.

## Histórico, backup e troca de aparelho

O histórico fica salvo no **navegador do aparelho** (localStorage). Isso significa:

- ele continua lá ao fechar e abrir o app no mesmo navegador;
- ele **não** sincroniza sozinho entre celular e computador;
- limpar os dados do navegador pode apagar o histórico.

Para fazer backup ou levar para outro aparelho:

1. Clique em **Exportar JSON** e guarde o arquivo.
2. No outro aparelho, abra o app e clique em **Importar JSON**.
3. Escolha o arquivo exportado.

Também dá para **Exportar CSV** e abrir a planilha no Excel, Google Planilhas ou LibreOffice.

## Como publicar no GitHub Pages

1. Crie um repositório novo no GitHub, por exemplo `precificacao-3d`.
2. Envie estes arquivos para o repositório:
   - `index.html`
   - `style.css`
   - `app.js`
   - `README.md`
   - `.gitignore`
3. No GitHub, abra **Settings** (Configurações) do repositório.
4. No menu lateral, clique em **Pages**.
5. Em **Build and deployment**, escolha **Deploy from a branch**.
6. Selecione a branch `main` e a pasta `/ (root)`.
7. Clique em **Save**.
8. Aguarde alguns minutos. O GitHub mostra o endereço do app, parecido com:
   `https://SEU-USUARIO.github.io/precificacao-3d/`

Depois disso, é só abrir esse endereço no celular e, se quiser, adicionar à tela inicial pelo menu do navegador.

## Arquivos

- `index.html` — estrutura da página
- `style.css` — visual, pensado para celular e computador
- `app.js` — cálculo, histórico, busca, exportação e importação
- `.gitignore` — arquivos que não devem ir para o GitHub
