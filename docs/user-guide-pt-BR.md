# Transport HUB — guia do usuário

Como fazer cada tarefa no Transport HUB (v0.13.10; o arquivo continua sendo `Route Planner.html`). As capturas de tela vêm de um pequeno conjunto de dados fictício de uma semana (a pasta de demonstração em [`demo/`](../demo/README.md) traz um mês inteiro fictício), para que você possa acompanhar e apresentar à equipe sem usar arquivos da empresa.

> **O que mudou na v0.13.10** (as seções abaixo ainda descrevem a v0.13.0 onde forem diferentes; veja o [registro de alterações](CHANGELOG.md)):
> - **Seções:** Visão geral (Início, POD, Painéis › SOP, Faltas de entrega, outros painéis do Power BI) · Planejamento (Planejamento, Recolhimento, Recursos, Impressão) · Dados operacionais (Clientes; Equipe e Veículo ainda não implementados) · **Resumo** (o Relatório de alterações) · Opções. Clicar em uma seção abre as suas subseções; só a Visão geral muda a tela (Início).
> - **Envio:** todo botão de envio (clicar nele ou soltar arquivos sobre ele) abre a **Verificação de envio**: confira ou altere o **tipo** e a **data** de cada arquivo (✓ corresponde / ⚠ não corresponde), inclua mais arquivos e depois clique em **Confirmar e enviar**. Nada é salvo na pasta da empresa antes da sua confirmação. Para um arquivo de planejamento, a coluna Situação mostra **Novo** (um dia ainda não carregado; também um dia que só recebeu pedidos adiados: eles são mantidos) ou **Substitui o dia carregado** (já há um arquivo de planejamento carregado para esse dia).
> - **Arquivo da empresa:** `MASTER_DATA/<Nome da empresa>.json` substitui `users.json`. Sem arquivo da empresa, o início oferece **Trocar repositório**, **Verificar novamente** ou **Criar nova empresa**.
> - **Os planos** são salvos como `aaaa-mm-dd_HH.MM.json` na semana do último dia aberto; a janela Relatórios mostra quem salvou e com qual versão.
> - **O botão da versão** (canto superior esquerdo) mostra a versão, o usuário e a empresa. **Clique no nome da empresa** logo abaixo para ver o arquivo de trabalho e os últimos arquivos enviados (v0.13.14, [seção 24](#24-v01314-cabeçalho-arquivos-caixa-de-dias-e-cores)).
> - **Opções:** Configuração de usuários na própria página, Painéis, Arquivos enviados por tipo, Personalizar (seletor de cores em colmeia, salvo para todos), Temas. As seções se recolhem e se expandem.
> - **Recolhimento não concluído:** escolha **Tentar de novo** ou **Cancelar o recolhimento**.

**Sumário**

1. [Início: pasta da empresa, seu nome, verificação do computador / caminho / arquivos](#1-início-pasta-da-empresa-seu-nome-verificação-do-computador--caminho--arquivos)
2. [Carregar relatórios (um dia de planejamento)](#2-carregar-relatórios-um-dia-de-planejamento)
3. [Abrir um plano salvo](#3-abrir-um-plano-salvo)
4. [Mover pedidos](#4-mover-pedidos)
5. [Adiar pedidos](#5-adiar-pedidos)
6. [Dividir os pedidos de um cliente](#6-dividir-os-pedidos-de-um-cliente)
7. [Inserir um pedido](#7-inserir-um-pedido)
8. [Criar uma rota](#8-criar-uma-rota)
9. [Criar um novo dia](#9-criar-um-novo-dia)
10. [Editar ou incluir dados do cliente](#10-editar-ou-incluir-dados-do-cliente)
11. [Tipo de romaneio (P&W / Check Sheet)](#11-tipo-de-romaneio-pw--check-sheet)
12. [Relatório de alterações e exportação das alterações](#12-relatório-de-alterações-e-exportação-das-alterações)
13. [Salvar e compartilhar](#13-salvar-e-compartilhar)
14. [Recursos (rotas, equipes e caminhões)](#14-recursos-rotas-equipes-e-caminhões)
15. [Impressão](#15-impressão)
16. [Opções: personalizar, usuários e arquivos carregados](#16-opções-personalizar-usuários-e-arquivos-carregados)
17. [Perfis: quem pode fazer o quê](#17-perfis-quem-pode-fazer-o-quê)
18. [Faltas de entrega](#18-faltas-de-entrega)
19. [Página inicial](#19-página-inicial)
20. [Recolhimentos](#20-recolhimentos)
21. [Transport HUB: recursos de revisão (v0.13.0)](#21-transport-hub-recursos-de-revisão-v0130)

Mudanças por versão: seções 21 a 29, e **[30. v0.13.20: anos, arquivos próprios, janela Salvar, desfazer](#30-v01320-anos-arquivos-próprios-janela-salvar-desfazer)**.

---

## 1. Início: pasta da empresa, seu nome, verificação do computador / caminho / arquivos

O planejador fica **bloqueado** quando abre. Nada pode ser usado, visto ou alterado até você escolher o seu nome e passar pelas verificações. A janela não se fecha ao clicar fora dela, ao pressionar Esc ou pelo teclado.

1. **Vincule a pasta da empresa.** Isso é necessário uma vez por computador. Clique em **📁 Escolher pasta…** e escolha a pasta compartilhada `Route_planning`.
2. **Arquivo de usuários.** O aplicativo lê `users.json` em `MASTER_DATA`. Se houver vários, escolha um.
3. **Quem está planejando?** Clique no seu nome. Todos da empresa aparecem, mas em um computador que já está registrado **só o seu dono pode ser escolhido**; os outros nomes ficam em cinza.
   - **🔄 Recarregar arquivo de usuários** lê `users.json` de novo em `MASTER_DATA`, por exemplo depois que um Master o alterou.
   - **Trocar arquivo de usuários…** escolhe outro arquivo de usuários em `MASTER_DATA`.
4. **Verificações, em ordem:**
   1. **Computador:** cada notebook pertence a uma pessoa, e a equipe não pode usar o notebook de outra pessoa.
      - **Primeira vez:** o computador é registrado em seu nome quando você continua.
      - **Depois:** só você pode usá-lo, e você não pode usar outro computador.
   2. **Caminho:** sua pasta está definida no arquivo de usuários, e a pasta vinculada é a sua pasta.
   3. **Arquivos:** `MASTER_DATA` e `REPORTS` estão lá, assim como o cadastro de clientes e as rotas fixas.
5. **O resultado:**
   - **Tudo verde ✓:** nenhuma janela: o planejador abre em **Arquivos › Planos salvos** (passo 6).
   - **Um aviso ⚠** (por exemplo, primeira vez neste computador, ainda sem pasta PLANS): a janela mostra as verificações; clique em **Continuar** ou em **← Voltar**.
   - **⛔ Verificação falhou:** o planejador continua bloqueado.
     - **Computador de outra pessoa, ou nenhuma pasta definida para você:** só há **← Voltar**. Um Master ou Manager precisa corrigir (veja abaixo).
     - **Pasta errada vinculada:** **Continuar — escolher a pasta** permite escolher a correta.
6. **Arquivos › Planos salvos** abre (desde a v0.13.15; o cadastro de clientes e as rotas fixas são lidos primeiro de `MASTER_DATA`; se a pasta tiver uma versão alterada, o aplicativo mostra o que mudou e pergunta antes de carregar).
   - **Abrir um plano:** clique nele e em **Abrir plano**. Ele abre na hora; só se o seu planejador tiver alterações não salvas é que ele pergunta *Salvar primeiro / Abrir sem salvar / Cancelar*.
   - **＋ Novo plano:** um plano em branco: nenhum dia aberto, sem alterações. Escolha o dia na caixa de dias (um dia cinza pergunta se deve ser aberto) ou envie os relatórios.
   - **Fechar** vai para o planejador com o que já estiver nele. Visualizadores só podem abrir um plano.
   - A janela de dados mestres (**Arquivos › Dados mestres › Verificar dados mestres…**) continua disponível quando você precisar.

## 2. Carregar relatórios (um dia de planejamento)

Cada tipo de arquivo tem sua própria pasta, e só os arquivos dessas pastas aparecem na lista. Arquivos em outro lugar, ou com nomes desconhecidos, não são mostrados.

| Pasta | Arquivos |
|---|---|
| `MASTER_DATA` | `MASTER_DEL_DETAILS`, `FIXED_ROUTES_DIPSDATA`, `users.json` |
| `REPORTS/week_XX` | `DIPS_Plan_<dia>`, `RES_<dia>`, `PROD_<dia>`, `UPLIFTS_<dia>_AM` / `_PM` (recolhimentos pendentes, pelo menos duas vezes por dia), `POD_<dia>` (nomes antigos como `Tue - 03.11.xlsx` também funcionam) |
| `PLANS/week_XX` | planos salvos (`.json`) e instantâneos (`.html`) |

1. Vá em **Planejamento** e clique em **⤒ Carregar dia**.
2. A janela abre na **semana mais recente** (use as fichas de semana para trocar). Cada arquivo mostra o seu dia e uma etiqueta:
   - **✓ carregado:** este arquivo exato está no planejador.
   - **⚠ alterado desde o carregamento:** alguém alterou o arquivo na pasta depois que ele foi carregado.
   - **não carregado**
3. Marque os arquivos DIPS Plan e Recursos dos dias que você quer. Você pode marcar vários dias de uma vez, ou só Recursos para criar ou atualizar um dia.
4. Clique em **Importar selecionados**. Confira a prévia (rotas, entregas, pedidos, kg, quantos estão no mapa e quaisquer avisos) e depois clique em **Incluir**.
5. **Substituir o que está carregado** (um dia, o cadastro de clientes ou as rotas fixas): primeiro uma janela mostra **o que é diferente**, por exemplo pedidos incluídos ou retirados, pedidos em outra carga, mudanças de peso e rotas. Ela também avisa quantas das suas alterações naquele dia serão perdidas. Clique em **Substituir e carregar** ou em **← Voltar**.

| Escolher arquivos | Prévia |
|---|---|
| ![Carregar dia](img/09-load-day.png) | ![Prévia](img/10-load-preview.png) |

| Um arquivo alterado na pasta | Diferenças antes de substituir |
|---|---|
| ![Alterado desde o carregamento](img/11-file-changed.png) | ![Diferenças da substituição](img/12-replace-differences.png) |

**Enviar deste computador.** Um relatório que ainda não está na pasta da empresa (por exemplo, acabou de ser exportado para Downloads) pode ser enviado com **⤒ Enviar deste computador** (janela Relatórios › Dados de planejamento). O aplicativo reconhece o arquivo (DIPS Plan, Recursos, Recolhimentos, Produtos, POD), **salva uma cópia na pasta dele** e importa a partir dali. A cópia recebe o nome **`MM.DD - dia da semana - tipo - usuário - hora`**, por exemplo `11.13 - Fri - DIPS Plan - Alex - 16.35.xlsx`: MM.DD e o dia da semana são o dia a que o relatório se refere (pelo conteúdo: a data do planejamento, o dia de Recursos, o dia do relatório de recolhimentos; senão, hoje), depois o tipo, quem enviou e a hora do envio. Os relatórios vão para `REPORTS/week_XX`; PDFs de folhas de conferência soltos em **Impressão › Entrega** vão para `CHECK_SHEETS/JDE/week_XX`; PDFs de romaneio de recolhimento soltos em **Impressão › Recolhimento** vão para `CHECK_SHEETS/UPLIFTS/week_XX`; uma planilha de Recursos enviada em **Recursos › Enviar planilha** vai para `REPORTS/week_XX`. Arquivos escolhidos na pasta da empresa não são copiados de novo. O cadastro de clientes e as rotas fixas mantêm os seus próprios nomes em `MASTER_DATA`.

Todo arquivo carregado aparece em **Opções › Arquivos carregados**: dia, arquivo, o que mudou, quem e quando. É só informação, então não é uma alteração no relatório de alterações.

> **Produtos** fornecem os totais de CS / EA / KEG na página Início. **Recolhimentos** são explicados na [seção 20](#20-recolhimentos). O POD aparece na lista, mas ainda não pode ser importado. **Dias no planejador…** (canto inferior esquerdo da janela) lista os dias carregados, onde você pode remover um.

## 3. Abrir um plano salvo

1. Clique em **📁 Arquivos** (canto superior direito) e depois em **Planos salvos** (o botão *Abrir plano* saiu do cabeçalho na v0.13.14).
2. Escolha a semana e depois o arquivo de plano (`.json`) em `PLANS/week_XX`, e clique em **Abrir plano**. Só planos em `PLANS` aparecem na lista.
3. Confira quem salvou e quando, depois clique em **Abrir este plano**. Ele substitui o que está no seu planejador, então salve primeiro o seu trabalho, se precisar dele.
4. Se o plano for **mais recente** do que aquele em que você está trabalhando e você tiver alterações não salvas, abre-se a janela de conflito (como na luz vermelha): escolha, para cada pedido ou cliente alterado nos dois planos, ou **Abrir sem minhas alterações**. *Mais recente* é a hora salva dentro do plano, não a data do arquivo.
5. Depois de abrir (e sempre que o aplicativo iniciar com um plano), cada tela (Planejamento, Recursos, Impressão, Recolhimento, Resumo) primeiro mostra o **último dia aberto com planejamento DIPS** enviado.

> Um **instantâneo** (`.html`) abre com um clique duplo em qualquer computador, sem a janela de início. Ele é estritamente somente para visualização, para quem só precisa ver ou imprimir o plano.
## 4. Mover pedidos

**Uma entrega** (um cliente em uma rota):

1. Em **Planejamento**, abra a rota (ou clique em **Expandir tudo**). O mapa acompanha as rotas que você abre: com nenhuma ou todas abertas, mostra todas as rotas; com algumas abertas, mostra só essas. Em **Mostrar no mapa** você ainda pode ligar ou desligar rotas isoladas (por exemplo, abra a Baia 1 e a 2, depois ligue a Baia 3: o mapa mostra as três).
2. Clique em **Mover** na entrega, escolha a nova rota, um motivo e uma observação opcional.
3. A janela mostra o efeito na baia de destino (entregas e kg). Clique em **Mover**.

**Um grupo:**

1. Marque as entregas (ou use **▭ Selecionar área** no mapa para desenhar ao redor delas).
2. Clique em **Mover** na barra inferior e continue como acima.

| Uma entrega | Grupo selecionado |
|---|---|
| ![Mover uma](img/14-move-one.png) | ![Selecionar um grupo](img/15-select-group.png) |

## 5. Adiar pedidos

**Uma entrega:**

1. Clique em **Adiar** na entrega.
2. Escolha o dia no calendário. Os dias cujos arquivos estão carregados ficam destacados, e os dias habituais do cliente ficam marcados.
3. Se esse dia tiver rotas, escolha uma **baia** agora ou deixe sem alocação. Se o dia não estiver aberto ou ainda não tiver plano DIPS, ele é aberto e os pedidos aparecem ali na hora: **sem alocação**, ou na **baia de rota fixa** que você escolher (marcada como *rota fixa*). Quando os Recursos do dia forem carregados, os pedidos vão para a carga dessa baia; se o dia não tiver essa baia, eles continuam **sem alocação**. Inclua o motivo e clique em **Adiar**.

**Um grupo:** marque as entregas, clique em **Adiar** na barra inferior e continue como acima.

| Uma entrega, para uma baia | Grupo, ainda sem baia |
|---|---|
| ![Adiar uma](img/16-defer-one.png) | ![Adiar um grupo](img/17-defer-group.png) |

**Depois:** entregas adiadas sem baia ficam no relatório de alterações, em **Adiado — ainda não em uma baia**. Marque-as e clique em **Alocar**. A linha original em **Pedidos adiados** é então atualizada com o dia e a baia em que acabaram. Ela não aparece de novo como realocação.

![Alocar entregas adiadas](img/25-allocate.png)

## 6. Dividir os pedidos de um cliente

1. Clique em **Dividir** em uma entrega que tenha mais de um pedido.
2. Marque os pedidos que vão para uma **nova linha**.
3. Escolha o **romaneio de cada linha** (**P&W** ou **Check Sheet**, para a nova linha e para a linha restante) e depois clique em **Dividir**.
4. Cada linha agora pode ser movida ou adiada sozinha. **Mesclar** junta de novo.

![Dividir](img/18-split.png)

## 7. Inserir um pedido

1. Clique em **+ Inserir pedido**.
2. Digite o número do pedido e o Ship To (digite o número ou comece a digitar um nome). Os dados do cliente e a baia habitual são preenchidos.
3. Escolha a baia e, se quiser, o peso, o endereço e a observação.
4. Escolha o **romaneio** (obrigatório): **P&W** ou **Check Sheet**. O botão escolhido fica cheio. Depois clique em **Inserir pedido**.

![Inserir pedido](img/19-insert-order.png)

## 8. Criar uma rota

1. Clique em **+ Nova rota**.
2. Preencha baia, número de carregamento, motorista, ajudante e caminhão (obrigatórios), além de paletes, km, área e observação (opcionais).
3. Clique em **Incluir rota**. Ela aparece no dia e, no relatório de alterações, em **Novas rotas**.

![Nova rota](img/20-new-route.png)

## 9. Criar um novo dia

1. Clique em **＋ Dia**, ao lado dos botões de dia.
2. Escolha a data. O novo dia **ainda não tem rotas planejadas**: as rotas vêm só dos **Recursos** do dia (carregue o arquivo RESOURCES dele, ou inclua as baias na aba Recursos). As rotas fixas servem só como referência ao adiar pedidos.
3. Clique em **Criar dia**. Quando os arquivos DIPS Plan e Recursos dele chegarem, carregue-os e eles preenchem o mesmo dia.

![Novo dia](img/21-new-day.png)

## 10. Editar ou incluir dados do cliente

**Editar:** no mapa de **Clientes**, clique em um cliente e depois em **✎ Editar dados**. Ou clique em um cliente da lista que não tenha localização. Você pode alterar o nome, o endereço, o Eircode, a baia, os dias de entrega e a janela de horário. Para corrigir a localização, digite as coordenadas, clique no mapa pequeno, arraste o marcador ou pesquise o endereço / Eircode.

**Incluir:** clique em **+ Novo cliente** e preencha o Ship To e os dados.

As alterações de clientes aparecem no relatório de alterações. O cadastro mestre não é alterado, então as edições são o que a equipe copia para os outros sistemas.

![Editar cliente](img/22-edit-customer.png)

## 11. Tipo de romaneio (P&W / Check Sheet)

Todo pedido tem um romaneio:

- **Do arquivo de planejamento:** sempre **Check Sheet**.
- **Pedidos incluídos:** você escolhe ao inserir (obrigatório).
- **Linhas divididas:** você escolhe para cada linha ao dividir.

Os botões: **P&W** tem contorno rosa e fica rosa cheio quando escolhido; **Check Sheet** tem contorno cinza e fica cinza cheio.

Você pode alterar na **Resumo**:

- **Qualquer pedido do dia selecionado** (esteja ou não listado no Resumo): abra a seção 🧾 **Tipo de romaneio** (ou pressione a caixa **Alterações de romaneio**), digite o número do pedido — ou escolha-o na lista, ou digite o nome do cliente ou o Ship To — e clique em **Alterar…**. Um pedido de outro dia mostra uma mensagem dizendo em que dia ele está.
- **Pedidos nas tabelas:** clique na etiqueta dele (**Check Sheet** / **P&W**).

Cada alteração aparece na seção **Tipo de romaneio** e pode ser desfeita. O plano mostra a etiqueta em cada linha. **Onde quer que a etiqueta P&W / Check Sheet apareça, clicar nela altera o tipo de romaneio** (Visualizadores não podem).

**Etiquetas e cores dos usuários.** A etiqueta com o nome de um usuário nas listas (por exemplo *Por* no Resumo) mostra só o nome, na cor desse usuário. Na janela de início (*Quem está planejando?*) o ícone 👤 continua, e cada grupo tem sua própria cor. Um usuário Dev pode mudar a cor de qualquer usuário em **Opções › Usuários › Cor**. **Redefinir** volta à cor do grupo do usuário. Os instantâneos (somente visualização) mostram as etiquetas dos usuários em cinza, porque não trazem dados da empresa.

## 12. Relatório de alterações e exportação das alterações

O **Resumo** (antes *Relatório de alterações*) lista cada alteração, com os números de pedido de que a equipe precisa para atualizar os outros sistemas.

- **Não salvas / Salvas.** As alterações feitas desde o último salvamento (ou abertura) do plano ficam na parte **Não salvas**, no topo (ponto amarelo, igual à luz amarela ao lado de 💾 Salvar); abaixo de uma linha, a parte **Salvas** tem as alterações que já estão no plano salvo. Depois de 💾 Salvar, tudo passa para **Salvas** de uma vez. Ao carregar um plano mais recente por cima das suas alterações, elas continuam em **Não salvas** até você salvar. Um instantâneo não mostra partes.
- **Seções, sempre nesta ordem:** Novas rotas · Realocações entre baias · Adiamentos · Pedidos incluídos · Recolhimentos planejados · Tipo de romaneio · Linhas divididas · Dados de clientes alterados. Cada seção começa **recolhida**: clique no título dela para abrir ou fechar. Edições de Recursos e arquivos carregados não são registradas aqui (os arquivos carregados ficam em Opções).
  - **Novas rotas:** Dia, Rota / Baia (e número de carregamento), Motorista (e ajudante), Caminhão, Observações, Registrado, Desfazer.
  - **Realocações entre baias:** Dia, Cliente (Ship To), Pedidos (com a etiqueta do romaneio), Detalhes (CS / EA / KEG e KGS), De (baia, carregamento), Para (baia, carregamento), Motivo, Registrado, Desfazer.
  - **Adiamentos:** as mesmas colunas, com **Retirado de** e **Reagendado para** (dia, rota / baia, carregamento). Tem três partes: **Adiado para cá · em uma baia**, **Adiado para cá · não alocado (aguardando baia)** (marque-os e **Alocar selecionados**, ou **Alocar…** um a um) e **Adiado para fora**. Com um dia selecionado, *Para cá* = pedidos reagendados para esse dia e *Para fora* = pedidos retirados dele; com **Todos os dias** um adiamento aparece nos dois, mas é contado uma vez (na caixa e no título da seção).
  - **Recolhimentos planejados:** Dia, Recolhimento, Cliente, Rota (carregamento), Equipe (motorista + ajudante, caminhão), Planejado (**Auto** / **Manual**), Tentativa, e um botão **Produtos** que abre e fecha os produtos do recolhimento.
  - **Tipo de romaneio:** encontre qualquer pedido do dia e altere o romaneio dele (veja a [seção 11](#11-tipo-de-romaneio-pw--check-sheet)), e as alterações de romaneio feitas.
  - **Linhas divididas:** Dia, Cliente, Pedidos na nova linha, Detalhes, Linha, Motivo, Registrado, Desfazer. Uma divisão aparece aqui mesmo que o tipo de romaneio não tenha mudado, para que possa sempre ser desfeita.
  - **Dados de clientes alterados** (só usuários **Dev**): agrupados por cliente (Ship To), com **Antes**, **Depois**, Observação, Registrado e Desfazer.
- **Caixas de filtro** (à direita dos botões de dia): **Adiamentos** (Para cá, Para fora), **Alocações** (Não alocado – aguardando baia, Realocado), **Rotas incluídas**, **Pedidos incluídos**, **Alterações de romaneio**, **Pedidos P&W**, **Pedidos** e **Recolhimentos planejados**. Clique em uma caixa para selecioná-la com todas as suas subcaixas, ou clique em uma subcaixa. As seções com linhas para mostrar abrem; desmarque o filtro (ou ✕) e todas as seções se fecham de novo. **Pedidos P&W** mantém só as linhas com pedidos Pink & White. **Pedidos** é o número de pedidos do dia selecionado: é só informação e nunca muda com um filtro. Os botões **⤓ Exportar** gravam o que os filtros mostram (Para cá / Para fora também), com uma coluna **Salvo** sim / não.
- **A pesquisa** procura em tudo, inclusive motorista, ajudante e caminhão (abre as seções com resultados, como um filtro). **Filtrar esta seção** funciona dentro de uma seção.
- **Clique no título de uma coluna** para ordenar a seção (clique de novo para inverter).
- **Registrado** mostra quando e **quem** fez cada alteração (etiqueta 👤 do usuário); a exportação para Excel tem uma coluna **Por**.
- **Desfazer** pergunta para onde voltar: **Voltar à situação anterior** (logo antes desta alteração) ou **Voltar à situação original** (como foi importada: as alterações anteriores dos mesmos pedidos ou do mesmo cliente também são desfeitas). Quando a situação anterior é a original, nada é perguntado. Se alterações posteriores dependerem da que você desfaz (por exemplo, você moveu os pedidos de um cliente e depois dividiu essa linha; adiou pedidos e os alocou no novo dia; colocou pedidos em uma nova rota), elas aparecem na mesma janela e são desfeitas junto. Desfazer a linha de romaneio de uma divisão desfaz a divisão inteira. Alterações desfeitas saem do Resumo, mas continuam no histórico do plano.
- **↩ Recolhimentos planejados** lista os recolhimentos planejados do dia (ou de todos os dias). É uma lista, não uma alteração: fica sempre na parte **Salvas** e tem seu próprio **⤓ Exportar**.
- **⤓ Exportar** em uma seção, ou o botão de exportação no topo para tudo, cria um arquivo Excel. **Imprimir** imprime o relatório com uma linha para assinatura.

| Relatório | Filtro P&W | Depois de alocar e ordenar |
|---|---|---|
| ![Relatório](img/23-report.png) | ![P&W](img/24-report-pw.png) | ![Relatório depois](img/26-report-after.png) |

## 13. Salvar e compartilhar

> A v0.13.20 mudou a janela Salvar, os instantâneos e a forma como o trabalho de dois planejadores é juntado: veja a [seção 30](#30-v01320-anos-arquivos-próprios-janela-salvar-desfazer).

- **💾 Salvar** (canto superior direito) é um botão só. Ele abre a janela de salvar, com duas opções:
  - **Arquivo do plano (.json):** para planejadores que vão continuar trabalhando nele. **Salvar** grava direto em `PLANS/week_XX`, usando a semana do dia que você está planejando (o nome é `versão_data_hora_usuário`, por exemplo `v0.10.0_2026-11-06_16.05_Alex.json`), ou **Salvar como…** para escolher outra **pasta**. O nome do arquivo é sempre `versão_data_hora_usuário` e não pode ser alterado, e "salvo por" é o usuário que está logado.
  - **Instantâneo (.html):** uma cópia só para visualização que qualquer pessoa abre com um clique duplo.
- A linha abaixo do nome do aplicativo mostra o arquivo em que você está trabalhando. Clique nela para ver o histórico (cada arquivo lembra aquele em que se baseou).

### Quando dois planejadores alteram o mesmo plano (conflitos)

A luz ao lado de 💾 Salvar fica **vermelha + amarela** quando um plano mais recente está no repositório e você tem alterações não salvas. Clique nela (ou em Salvar) e escolha:
- **Continuar** (seguir trabalhando): nada muda agora.
- **Carregar** (sugerido, destacado): o plano mais recente é aberto com as suas alterações por cima. Se algumas coisas tiverem sido alteradas nos dois planos de forma diferente, primeiro abre-se uma **tabela de conflitos** (no estilo do Resumo): uma linha por pedido, cliente ou nova rota, com os dados do pedido (dia, baia e número de carregamento, romaneio, linha). As partes que diferem ficam destacadas. Para cada linha escolha **A · Meu**, **B · Mais recente** (o padrão) ou **Original** (como foi enviado), e depois **Aplicar e abrir**. O resultado não é salvo até você pressionar Salvar.
- **Salvar**: seu plano é salvo como de costume, marcado como **⚠ precisa de revisão**.

Só planos do **mesmo repositório** são comparados: um plano salvo em **TESTS** nunca entra em conflito com um em **MAIN** (e vice-versa).

**O que é um conflito?** O aplicativo lê o histórico (log) dos dois planos. Um plano aberto a partir de outro carrega o seu histórico, então o aplicativo sabe o que os dois planos tinham em comum. Um **conflito** é algo alterado em **ambos** os planos depois daquele ponto, terminando em valores **diferentes**. A situação A é a que os dois planos tinham em comum:

| Plano 1 (meu) | Plano 2 (mais recente) | Resultado |
|---|---|---|
| A → B | A → C | **Conflito**: você escolhe B, C ou o original |
| B → C (carregado de um plano que tinha A → B) | A → C | Mesmo final (C): sem conflito |
| A → B | B → C (aberto a partir do plano 1) | Sem conflito: o plano 2 continua o plano 1, C é mantido |
| A → B → A (alterado e voltou, ou Desfazer) | A → C | Sem conflito: o plano 1 não mudou nada no final, C é mantido |
| A → B → C | A → C | Mesmo final: sem conflito |
| A → B, depois **Desfazer** (volta a A); o plano 2 também tinha A → B | B → C | **Conflito** (a reversão é vista, não se perde) |
| A → B, depois **Desfazer**; o plano 2 também tinha A → B | B, sem alteração | Sem conflito: o Desfazer é mantido (A) |

Como cada tipo de alteração é tratado:

| Alteração nos dois planos | Tratada como |
|---|---|
| **Mover x adiar** do mesmo pedido | Uma coisa só (dia e baia do pedido): conflito se dia / baia forem diferentes |
| **Dividir x mover** | Coisas diferentes (a linha x a baia): sem conflito, as duas são mantidas (a linha dividida vai para onde o outro plano moveu os pedidos) |
| **Dividir x dividir** dos mesmos pedidos | Conflito se as linhas forem diferentes; linhas divididas feitas nos dois com o mesmo número são mantidas separadas |
| **Romaneio** alterado nos dois | Conflito só se os tipos de romaneio forem diferentes (ambos P&W = sem conflito) |
| **Dados do cliente** editados nos dois | Conflito se os dados forem diferentes: uma linha por cliente |
| **Nova rota** no mesmo dia com o mesmo número de carregamento e equipes diferentes | Conflito (uma linha por rota). Duas novas rotas que só receberam o mesmo número automático (NR…) são ambas mantidas, e a sua é renumerada |
| **Pedido incluído** nos dois com o mesmo número interno | Os dois pedidos são mantidos (o seu é renumerado) |
| **Inclusão desfeita** em um plano, e o mesmo pedido **movido** (ou com romaneio alterado) no outro | Conflito: escolha o pedido retirado (esse plano), movido (o outro) ou **Original** = onde foi incluído |
| **Recolhimentos, POD, Recursos** | Não comparados: vêm do plano mais recente (como antes) |
| Dias abertos, envios | Juntados: os dois são mantidos |

Uma alteração que perde (o valor do outro plano foi escolhido) continua no histórico, marcada como desfeita pela junção dos planos, para que a próxima comparação a conheça. Planos salvos antes desta versão não têm o histórico completo do Desfazer: para eles, algo alterado de forma diferente nos dois é um conflito, e algo alterado em um plano só é mantido (como antes).

**↺ Redefinir** (Master e Manager) limpa o **planejador** neste notebook:
- o plano e os dias carregados;
- as edições de clientes;
- o cadastro de clientes e as rotas fixas, que são lidos de novo de `MASTER_DATA` assim que você continua.

O vínculo com a pasta da empresa e o arquivo de usuários são **mantidos**, e o notebook continua registrado para o seu dono. O aplicativo volta direto a **Quem está planejando?**. Os arquivos da pasta compartilhada não são tocados, então salve primeiro se quiser guardar o plano. **↺ Redefinir** no título sempre pergunta antes; o **↺ Redefinir** da janela *Permitir acesso* redefine na hora.

## 14. Recursos (rotas, equipes e caminhões)

A aba **Recursos** mostra as rotas de um dia de planejamento como uma planilha. O dia é escolhido com **botões**: um por semana (‹ › passam para outras semanas) e um por dia da semana. Um dia **cheio** tem um plano aberto; um dia **tracejado** ainda não tem plano, e ao pressioná-lo é preciso confirmar antes de o plano ser aberto (um dia vazio, sem rotas até que os seus Recursos sejam carregados ou incluídos). As colunas são: **Shipment Number, Route / Bay, Driver, Helper, Truck, Drops, Kgs, Pallets, DIPS Total KM, Estimated Time, Comments** (os números das linhas ficam à esquerda; não há coluna de ID). As baias Donegal não são listadas. O planejamento e a impressão usam o que está nesta tabela.

- Até você alterar algo, a tabela mostra o arquivo RESOURCES do dia (e as baias fixas). A primeira edição grava a tabela **junto com o plano**; **↺ Voltar aos arquivos** descarta as edições.
- **DIPS Total KM \*** e **Estimated Time \*** vêm do DIPS. Passe o mouse sobre a estrela: *cálculo do DIPS, não atualizado após realocações*.
- **Edite como no Excel:** clique em uma célula e digite (ou clique duas vezes / F2), Enter ou Tab para avançar, Esc para cancelar. As setas movem; **arraste** ou **Shift+clique** seleciona várias células; **Ctrl+C / Ctrl+V** copiam e colam blocos, também de e para o Excel (colar além da última linha inclui linhas; um valor colado sobre uma seleção a preenche); **Delete** limpa.
- **Linhas:** **＋ Linha** fica abaixo da tabela e inclui uma linha abaixo da célula selecionada; **− Excluir linhas** apaga as linhas selecionadas (pergunta antes se houver pedidos nessa carga). **Pressione um número de linha e arraste** para mover a linha.
- **Colunas:** **＋ Coluna** (lado direito da tabela) inclui uma coluna sua; **×** em um cabeçalho oculta uma coluna padrão (ou exclui a sua); **Colunas…** mostra de novo as ocultas (também **General Area**). **Arraste a borda** de um cabeçalho para redimensionar a coluna; **pressione um cabeçalho e arraste** para mover a coluna. Larguras e ordem são salvas com o plano.
- **Drops e Kgs seguem o plano:** são somente leitura e contam os pedidos que estão em cada rota agora, então um movimento ou adiamento no Planejamento os altera.
- **＋ Dia** (no topo) cria um novo dia de planejamento também a partir desta aba.
- **Renomear uma rota:** digite o novo nome em **Route / Bay**. Ele aparece no Planejamento, no mapa e nas capas das folhas de conferência.
- **⤒ Enviar planilha:** carrega uma planilha RESOURCES (.xlsx / .csv) no dia aberto. Se o nome do arquivo tiver outra data (por exemplo `RES_Tue 10.11.xlsx`), pergunta-se qual é o dia. Colunas com outros nomes viram colunas suas.
- **⤓ Exportar Excel:** a tabela no layout dos arquivos RESOURCES (`Shipment, Bay, Driver, Helper, Vehicle, Number of Pallets, DIPS Total KM, General Area, Drops, Kgs`, depois Estimated Time, Comments e as suas colunas), com nome por exemplo `RES_Mon 09.11.xlsx`.
- As edições de Recursos são salvas com o plano, mas não são registradas no relatório de alterações.
- O subtítulo abaixo de **Recursos** tem **Planilha de recursos** e **Clientes**. **Controle de recolhimentos** fica em **Planejamento** ([seção 20](#20-recolhimentos)).

![Recursos](img/31-resources.png)

## 15. Impressão

Organiza o PDF de folhas de conferência do JDE (Offloading Sheet Report ou Delivery Docket) pelo plano do dia: uma página de capa por rota, depois as folhas de conferência dessa rota, prontas para imprimir.

**No topo da tela** ficam as três seções (**Entrega**, **Recolhimento** — veja a [seção 20](#20-recolhimentos) — e **Reimprimir um romaneio**) e os botões de dia. Depois que os PDFs são importados, os **balões de resumo** aparecem à direita: **Páginas de origem**, **Pedidos**, **Remessas**, **Rotas**, **Realocações** (aplicadas / total, divididas em **Movidos**, **Adiados para cá** e **Adiados para fora**), **Para conferir** e **Avisos**. Clique em **Realocações** ou **Para conferir** para ver só esses pedidos na lista de rotas (clique de novo para mostrar tudo). Clique em **Avisos** para abrir a lista de avisos sobre a página: **Pedido**, **Cliente** (com o Ship To), **Etiqueta** (Movido, Adiado para cá, Adiado para fora, Incluído, Dividido, JDE, Recolhimento) e **Erro** (Não está no PDF, Cliente diferente, Cliente ausente, Página duplicada, Pedido dividido entre páginas, Pedido em mais de uma remessa, Contagem de páginas, Sem rota, Para revisar, Remessa diferente). Clique em uma linha para abrir esse pedido na lista de rotas. Uma remessa diferente **não** é um aviso quando o PDF já coloca o pedido na rota planejada.

Todo o resto fica abaixo, com os passos à esquerda:

1. **Importar PDF**: clique em **📁 Selecionar romaneios** e marque os PDFs em CHECK_SHEETS › JDE, ou clique em **⤒ Importar PDF** / solte um PDF sobre ele (mais de um arquivo tudo bem). A janela de pastas tem uma ficha por semana, das mais recentes primeiro, e **✓ carregado** / **⚠ alterado desde o carregamento** / **não carregado** em cada arquivo. **O dia de um PDF é lido das 3 primeiras páginas (a data de entrega), nunca do nome do arquivo.** Ao importar, o dia da Impressão acompanha o PDF. **Conferir Recursos** (abaixo dos botões) abre um balão com as rotas do dia: **Route / Bay** (com a sua remessa), **Driver** (com o ajudante) e **Truck**, e um botão para editá-las em Recursos.
2. **Realocações**: só os pedidos impressos no dia selecionado (pedidos adiados **para fora** não são listados): **Pedido**, **Cliente** (com o Ship To), **De** (baia, com o dia) e **Para** (rota / baia, com o carregamento). Um pedido adiado para cá que ainda não está em uma rota vai para **Não alocado**. As linhas não encontradas no PDF ficam destacadas. Depois de organizar, clique em um pedido para abri-lo em **Rotas e PDF organizado**.
3. **Organizar**: só o botão **Organizar PDFs** (uma linha de texto só quando algo o impede). As rotas vêm na ordem do plano; os pedidos realocados vão para a nova rota; pedidos adiados para outro dia ficam neste dia em **ADIADOS PARA FORA - Não carregar**, e a seção diz o dia de cada um (*Adiado para Ter 10.11*); pedidos adiados para cá e que não estão em uma rota vão para **ADIADOS PARA CÁ - Não alocado**. Essas duas são seções próprias: uma rota que você chame de "Adiado", "Adiado para fora" ou "Adiado para cá" nunca se mistura com elas; cargas que não estão em Recursos vão para **NÃO ALOCADO**; páginas não claras vão para **REVISAR**; páginas só com assinatura ficam de fora. As verificações de integridade ficam abaixo do botão (✓ Todas as verificações passaram; abra para ver os detalhes). Quando nenhum PDF do dia foi importado, mas há pedidos adiados para cá vindos de outro dia, **Organizar PDFs** ainda pode ser pressionado: ele carrega só as folhas de conferência deles (veja *Pedidos adiados de outro dia* abaixo).

**Revisar páginas não encontradas.** Uma página que não faz parte de um pedido identificado mostra **as 2 páginas antes e as 2 páginas depois** dela, do arquivo original (clique em uma para ampliar). As páginas são desenhadas quando entram na tela. Escolha o que fazer: **Imprimir na seção Revisar**, **Descartar página**, **No fim do pedido …** (o pedido anterior: a página é impressa depois das páginas desse pedido) ou **No início do pedido …** (o pedido seguinte: a página é impressa antes das páginas desse pedido). Você também pode juntá-la a outro pedido.

**Rotas e PDF organizado.** No topo: o título, uma etiqueta **Salvo** (o PDF organizado é salvo no repositório, em CHECK_SHEETS › Organised, como `data_hora_usuário.pdf`) ou **Cancelado** (o salvamento foi cancelado; **Não salvo** em vermelho quando não pôde ser salvo; **Não salvo (sem repositório)** ou **Não salvo (somente visualização)** em cinza quando não há pasta da empresa ou um Visualizador organizou), a caixa de pesquisa, **Imprimir selecionados** (verde), **Imprimir tudo**, **Imprimir esta rota** e **Baixar esta rota**. À esquerda, **Selecionar tudo** e **Expandir tudo / Recolher tudo**, depois uma linha por rota / baia: caixa de marcação, **Route / Bay** com todos os seus carregamentos (um carregamento **em negrito** também está em outra rota / baia), **Drops** e **Pedidos**. Clique em uma rota para abrir os pedidos dela: **Pedido**, **Cliente** (com o Ship To), **De** (a baia e o dia de origem) e **Observações** (UPLIFT, ⚠ um aviso). Pedidos do mesmo cliente (mesmo Ship To) aparecem e são impressos um depois do outro (não agrupados). À direita, as páginas organizadas da rota selecionada; clique em uma página para ampliá-la. Para imprimir só parte, marque as rotas (e os pedidos dentro de uma rota) e clique em **Imprimir selecionados**. Cada página é conferida com o original antes de imprimir.

**Capa da rota.** Cada rota começa com uma página de capa: no topo **Drops**, **Pedidos**, **TOTAL CS / EA / KEG** e **TOTAL KG**, depois os **números de remessa** da rota; depois uma linha por pedido: **Order Number**, **Customer Name** (pedidos do mesmo Ship To lado a lado; o Ship To não é impresso), **CS**, **EA**, **KEG** (como no pedido: unidades não são convertidas em caixas), **Peso** e **Observações** (From + UPLIFT). Quando só alguns pedidos da rota têm produtos (relatório de Produtos), uma linha abaixo dos totais diz *Produtos ausentes em N pedidos*: os totais não os incluem.

**Escolher o dia.** Planejamento, Relatório de alterações, Impressão e Recursos escolhem o dia do mesmo jeito: um botão por semana (‹ › para outras semanas) e um por dia da semana. Um dia **cheio** tem um plano aberto; um dia **tracejado** não tem nenhum, e ao pressioná-lo é preciso confirmar antes de ser aberto. O Relatório de alterações também tem **Todos os dias**.

**Pedidos adiados de outro dia.** Um pedido adiado do dia 1 para o dia 2 tem a sua folha de conferência no PDF do dia 1. Ao organizar o dia 2, o aplicativo o pega do PDF do dia original. Se nenhum PDF importado o tiver, **Organizar PDFs carrega sozinho o PDF desse dia de CHECK_SHEETS › JDE** (encontrado pela data nas primeiras páginas): o PDF mais recente primeiro, um de cada vez, e para assim que os pedidos são encontrados, então arquivos mais antigos não são lidos. O arquivo recebe a etiqueta **carregado automaticamente** na lista de importados; só os pedidos adiados para cá são tirados dele, e o dia selecionado e as suas decisões sobre as páginas continuam como estavam. Se um pedido ainda estiver faltando, ele continua como aviso (**Não está no PDF**) e a mensagem diz o motivo: *nenhum repositório conectado*, *nenhuma folha de conferência de Seg 09.11 encontrada em CHECK_SHEETS › JDE*, ou *não está nas folhas de conferência de Seg 09.11* (há um PDF desse dia, mas o pedido não está nele).

**Vários PDFs, vários dias.** Cada PDF pertence a um dia (a data de entrega dele). Um dia usa só o seu próprio PDF: as remessas do PDF de outro dia não aparecem como não alocadas, e o PDF de outro dia é marcado como *Outro dia — não usado para o dia selecionado*. Um segundo PDF do mesmo dia está tudo bem; o mesmo PDF duas vezes é recusado.

**Entrega: recolhimentos.** Um pedido cujo cliente tem um recolhimento planejado naquele dia recebe a etiqueta **UPLIFT &lt;número&gt;** na lista de rotas e na capa: imprima os romaneios de recolhimento deles na seção **Recolhimento** (eles nunca estão no PDF de entregas).

**Reimprimir um romaneio** também procura nos romaneios de recolhimento importados em **Recolhimento** (com a etiqueta UPLIFT). Ele encontra um pedido, de qualquer PDF importado, pelo número ou pelo cliente, e imprime só as suas páginas originais, sem capa. A lista **Cargas** dessa tela mostra os carregamentos (remessas) dos PDFs importados agrupados pelo dia em que foram carregados, com a rota deles quando os Recursos do dia estão carregados: clique em um para listar os seus pedidos.

| Escolher em CHECK_SHEETS › JDE | Impressão |
|---|---|
| ![Pasta JDE](img/32-jde-browser.png) | ![Impressão](img/33-check-sheet-print.png) |

## 16. Opções: personalizar, usuários e arquivos carregados

A aba **Opções** tem estas seções. **O Tema fica sempre por último**: qualquer seção incluída depois fica acima dele.

**Personalizar**

- **Tema:** **Claro**, **Escuro** ou **Igual ao navegador** (o padrão; segue a configuração claro / escuro do navegador ou do computador), para todos. **Redefinir** não o altera. Ele fica guardado no seu navegador (não no plano). A impressão usa sempre o tema claro.
- **Cores** (Master e Dev, salvas no arquivo da empresa para todos): escolha um **grupo de usuários** (Dev, Master, Manager, User, Viewer) ou uma **baia**, depois um ladrilho da colmeia de 127 ladrilhos. A cor do grupo é usada no ícone do usuário, na borda do botão do usuário e em toda etiqueta de usuário; as baias colorem os dois mapas e a lista de rotas. As cores são por grupo, não por usuário.
- Os nomes das rotas são alterados na aba **Recursos**.

**Usuários** (só Master): a lista de usuários com **Gerenciar usuários…** (perfis, pastas, notebooks, nome da empresa).

**Arquivos carregados:** cada arquivo carregado no planejador, em três grupos: **Arquivos mestres** (Clientes, Rotas fixas, Unidades por caixa), **Planejamento** (DIPS, Produtos, Recursos) e **Controle de entregas** (POD pendente, Recolhimento).

**Números de semana** (Master e Dev): a **semana 1** de cada ano, que começa na segunda-feira da semana com 1º de janeiro ou na semana seguinte. Veja a [seção 29](#29-v013191-números-de-semana-e-a-virada-do-ano).

Cada seção e subseção de Opções fica **recolhida toda vez que você abre Opções**: clique em um título para abri-la.

| Opções | Tema escuro |
|---|---|
| ![Opções](img/44-options.png) | ![Tema escuro](img/29-plan-dark.png) |

## 17. Perfis: quem pode fazer o quê

| | Dev | Master | Manager | User | Viewer |
|---|:-:|:-:|:-:|:-:|:-:|
| Ver planos, mapas e relatório; imprimir e exportar | ✅ | ✅ | ✅ | ✅ | ✅ |
| Carregar dias, mover, adiar, dividir, incluir, rotas, dias, clientes, romaneios, salvar | ✅ | ✅ | ✅ | ✅ | — |
| Desfazer, remover dias ou rotas fixas, redefinir | ✅ | ✅ | ✅ | — | — |
| Gerenciar usuários (Opções › Usuários) | ✅ | ✅ | — | — | — |
| Definir o caminho da pasta de… | qualquer um | qualquer um | ele mesmo, Users e Viewers | ele mesmo | ele mesmo |
| Desregistrar o notebook de alguém | outra pessoa | outra pessoa | Users e Viewers | — | — |
| Incluir ou remover usuários | ✅ | ✅ | — | — | — |
| Editar Recursos | ✅ | ✅ | ✅ | ✅ | — |
| Impressão | ✅ | ✅ | ✅ | ✅ | ✅ |
| Opções: tema | ✅ | ✅ | ✅ | ✅ | ✅ |
| Opções: cores das baias | ✅ | ✅ | — | — | — |
| Opções: números de semana | ✅ | ✅ | — | — | — |
| Opções: Arquivos carregados | ✅ | ✅ | ✅ | ✅ | ✅ |

**Dev** é um grupo acima de Master: tudo o que um Master pode fazer, mais o **repositório TESTS** (abaixo). Um **Master atribui** um usuário ao grupo Dev (Opções › Usuários › Gerenciar usuários › Perfil = Dev); depois que um usuário é Dev, só um usuário Dev pode alterá-lo ou removê-lo.

**O repositório TESTS.** `TESTS/` na pasta da empresa guarda uma segunda cópia do layout (`TESTS/REPORTS/week_XX`, `TESTS/PLANS/week_XX`, `TESTS/CHECK_SHEETS/…`), para testar coisas sem tocar nos arquivos reais. **Só o grupo Dev** pode ver, salvar ou enviar ali. Sempre que um usuário Dev **salva um plano ou um instantâneo, envia relatórios ou arquivos, ou salva um PDF organizado**, uma janela pergunta: **Repositório principal** ou **Repositório TESTS** (uma janela por ação; um lote de arquivos pergunta uma vez). Em **📁 Relatórios** um usuário Dev também tem uma chave **Repositório: Principal | TESTS** para navegar e importar de qualquer um. Todos os outros sempre usam o repositório principal e nunca veem TESTS.

**Etiqueta de ambiente (Dev).** Abaixo da etiqueta da versão, um usuário Dev vê **📁 MAIN** ou **🧪 TESTS**: o repositório do plano carregado ou salvo por último (antes de qualquer plano, o último escolhido). A luz vermelha só observa planos desse ambiente. Clique na etiqueta para trocar: como uma redefinição, o plano do planejador é limpo e um novo plano começa no outro ambiente. Salvar ou abrir um plano no outro ambiente também leva você para lá, como um plano novo (sem janela de conflito, sem etiqueta *precisa de revisão*); **Salvar como** em outra pasta mantém o ambiente.

Um **Visualizador** vê o planejador como um instantâneo, sem botões de edição. Os perfis são barreiras para este protótipo, não segurança; veja [backend-blueprint.md](backend-blueprint.md).

| Visualizador | Opções (Master) |
|---|---|
| ![Visualizador](img/42-viewer.png) | ![Opções](img/44-options.png) |

## 18. Faltas de entrega

A aba **📊 Faltas de entrega** (canto superior direito, na sua própria cor) mostra o relatório do Power BI **IRL Delivery Shortages** dentro do planejador. Ela abre com a conta Microsoft conectada ao navegador, então cada pessoa vê o que a sua própria conta permite; **Abrir em uma nova janela** abre o relatório sozinho.

O link **não** está embutido no aplicativo (este repositório é público). Um **Master** o define uma vez: cole o link do relatório, ou o código completo `<iframe …>` de incorporação, na própria aba ou em **Opções › Usuários**. Só links de `powerbi.com` são aceitos. Ele é salvo em `users.json` (campo `deliveryShortagesUrl`), então todos o recebem na próxima vez que abrirem o aplicativo.

![Faltas de entrega](img/27-delivery-shortages.png)

## 19. Página inicial

O planejador abre em **Início**, a primeira aba. Ela mostra os dias de uma semana **um acima do outro**, cada um como uma caixa larga (‹ › e os botões de semana trocam a semana; ela abre na semana atual quando é carregada).

- Um **dia com plano** (um plano está aberto para ele) mostra as suas caixas de resumo. Clique nele para abrir esse dia no Planejamento. Hoje tem um contorno colorido.
  - **Baias**, **Drops**, **Pedidos** — e, abaixo de Pedidos: **Adiados para fora** (pedidos deste dia agora planejados para outro dia), **Adiados para cá** (pedidos de outro dia entregues neste dia), **Realocados** (pedidos movidos para outra rota dentro do dia) e **P&W** (pedidos Pink & White).
  - **Kgs**.
  - **Km** e **Paletes**, em **cinza claro**: vêm da planilha de Recursos e não são alterados pelo planejador.
  - **Produtos** — **CS** (caixas), **EA** (unidades), **KEG** (barris), do relatório de Produtos.
  - **Recolhimentos** — **Planejados** (planejados para o dia), **Concluídos** (marcados como recolhidos) e **Completos** (confirmados pelo armazém, fora do relatório).
- Um **dia sem plano** fica em cinza. Clique nele para abrir a janela que cria o plano desse dia (Master, Manager e User).
- A linha abaixo do título soma a semana e informa quantos recolhimentos estão pendentes.

Os produtos mostram *não carregado* até que o relatório `PROD_<dia da semana>` do dia seja importado (**⤒ Carregar dia** / **📁 Relatórios**).

![Início](img/35-home.png)

## 20. Recolhimentos

Um **recolhimento** é uma coleta em um cliente (barris vazios, mercadoria danificada). O relatório de **recolhimentos pendentes** é o **relatório CU** do JDE (o que você cola na planilha `CU_Rep` da planilha de controle de recolhimentos), exportado **pelo menos duas vezes por dia** para `REPORTS/week_XX`. O nome do arquivo deve conter **UPLIFT** ou **CU_Rep** (por exemplo `UPLIFTS_Wed_AM.xlsx`, `CU_Rep_Wed_PM.xlsx`). Colunas: **Order Number, Shipment Number, Ship To, Ship To Name, Customer PO, Scheduled Pick, Ln Ty, Last Status, Next Status, Extended Amount, 2nd Item Number, Description 1**, uma linha por linha de pedido.

**Como as linhas são resumidas** (igual ao script 1 da planilha): um recolhimento por **Order Number**, com os dados da primeira linha dele, o **menor Next Status** e o **Extended Amount somado** (Valor do pedido). Linhas sem número de pedido, como a **linha de totais** no fim, ficam de fora. A prévia da importação diz quantos pedidos, linhas e linhas deixadas de fora foram encontrados.

**A própria planilha de controle de recolhimentos** (`Uplift_v2.5.xlsx`) também pode ser importada, uma vez, para trazer o seu histórico: a planilha `CU_Rep` é o relatório, e as planilhas **Resumo** (Baia, Reagendar, Situação, Primeira vez vista) e **Arquivo** são mantidas como notas e registros arquivados. As planilhas de Planejamento e Recursos dela não são usadas: carregue os arquivos DIPS Plan e RES normalmente.

1. **Carregar:** solte o arquivo na **caixinha quadrada no canto superior direito do Controle de recolhimentos** (ou clique na caixa para escolhê-lo), ou como os outros relatórios (**⤒ Carregar dia**, **📁 Relatórios**, **Controle de recolhimentos › 📁 Da pasta da empresa**, que abre Relatórios › Controle de entregas). A **hora e o dia de um relatório são o momento em que você o envia** — não o nome do arquivo nem uma data dentro dele. Você pode carregar vários de uma vez: eles são lidos na ordem que o nome sugere (`_AM` antes de `_PM`).
2. **Sem pedidos duplicados.** Um pedido que já está no Controle de recolhimentos é **atualizado**, nunca incluído duas vezes: a prévia da importação diz quantos pedidos já estavam ali (atualizados) e quantos são novos, e avisa quando o arquivo repete uma linha exatamente. Os pedidos são encontrados pelo Order Number.
3. **O relatório mais recente decide** (script 1). Um pedido que ele lista está **pendente** (seus dados e Última vez vista são atualizados; a sua observação continua); um pedido novo é incluído com Primeira vez vista = o relatório; um pedido que ele não lista mais é tratado como cobrado: **arquivado** com as suas notas e o dia e a rota em que foi planejado. Se ele voltar, é restaurado com as suas notas e a Primeira vez vista. Um relatório mais antigo que o mais recente é mantido só como registro.
4. **Ligado às entregas** (script 2). Um recolhimento pendente é ligado a **cada dia de planejamento carregado** em que o cliente tem uma entrega — **somente pelo mesmo Ship To** (o número do endereço). O **endereço do cliente nunca é usado** — alguns endereços não são precisos. Não importa qual dia de planejamento está carregado, porque você aprova cada um. A ligação sugerida no resumo é a primeira entrega do cliente a partir do relatório (o **dia em que o relatório foi enviado**, manhã ou tarde), senão a mais recente carregada. Uma ligação é só uma **proposta**: o recolhimento fica **Não planejado** até você **confirmar** em **Controle de recolhimentos › Dias planejados**. Só uma ligação **hoje ou depois** é marcada como *a confirmar* (e só em Dias planejados); entregas de dias que já passaram não são propostas. Depois ele é planejado com essa entrega (etiqueta **Auto**) e acompanha a entrega se ela for movida para outra rota naquele dia. Se o cliente não tiver entrega nos dias carregados, não há ligação.
5. **Alocar manualmente.** Qualquer recolhimento pendente pode ser colocado em **qualquer rota de qualquer dia carregado**: **Alocar** no Controle de recolhimentos, no balão do mapa do recolhimento, ou em uma parada só de *recolhimento* (etiqueta **Manual · seu nome**). **Voltar para automático** o remove (a sua ligação volta a ser *a confirmar*). Alocar e confirmar exigem o perfil Master, Manager ou User.

Só recolhimentos **planejados** (confirmados ou manuais) aparecem no Planejamento, na Impressão › Recolhimento, no Relatório de alterações e na Página inicial.

**Planejamento.** O lado esquerdo mostra os botões de dia com a **caixa de pesquisa** abaixo deles (tão larga quanto os botões), e as caixas de rotas / drops / kg com **Mostrar no mapa** abaixo delas, então **Rotas e pedidos** começa mais alto. Todo o lado esquerdo rola como uma única página. A lista de rotas tem uma coluna **UPLIFT** entre **Pedidos** e **Kg**: os números de recolhimento, em vermelho, na entrega do cliente. Como nos pedidos, vários números de um cliente são separados por vírgulas, **no máximo 3 por linha**. Um recolhimento colocado em uma rota que não entrega para aquele cliente é uma parada **só de recolhimento** nessa rota. Cada rota conta os seus recolhimentos. No mapa, os recolhimentos são pequenos **triângulos** ao lado do cliente, desenhados **sob** os pontos de entrega (os pontos ficam por cima; um triângulo pode ser clicado onde nenhum ponto o cobre). Dois botões abaixo dos botões de baia em *Mostrar no mapa* mostram ou ocultam os triângulos:
- **▲ Recolhimentos (x)**: x = todos os recolhimentos pendentes (o mesmo número em todo dia). Os triângulos são cinza (tracejados), a menos que estejam planejados no dia mostrado. Cinza escuro no tema claro, cinza claro no tema escuro.
- **▲ CU planejado (x)**: x = os recolhimentos planejados no dia mostrado; triângulos na cor da rota.

Clique em um triângulo para ver os detalhes, **Confirmar com esta entrega**, **Alocar a uma rota…** ou o histórico.

**O Controle de recolhimentos** é uma subseção de **Planejamento** (Planejamento › Controle de recolhimentos). Tem duas visões:

- **Resumo de recolhimentos** (abre primeiro): uma linha por pedido de recolhimento com **Uplift Order**, **Customer Name** (Ship To e baia; sem endereço), **Situação** (o Next Status do relatório), **Valor**, **Rota** (baia e motorista quando planejado; só **Não planejado** quando não está), **Dia planejado** (um botão que abre o dia no Planejamento, com uma etiqueta abaixo: **Auto** quando uma ligação foi confirmada, **Manual · nome** quando alocado à mão; Auto não mostra nome), **Tentativa** (1ª, 2ª, 3ª… e os dias que não foram concluídos), **Primeira vez vista**, **Última vez vista**, **Observações** (a última observação do histórico, com quem e quando), o botão **(i)** e **Alocar**. As caixas no topo filtram (pendentes, a confirmar, não planejados, planejados auto / manual, concluídos, todos). **Relatórios carregados** lista cada relatório com quantos recolhimentos foram novos ou concluídos.
- **Tentativas.** Um recolhimento planejado para um dia em que **não foi coletado** é marcado pelo planejador com a caixa **Não concluído** (Dias planejados e no resumo): o plano vai para o histórico (*Não concluído em 11.11 - Wed (1ª tentativa)*), o dia o mostra como **não concluído**, e o recolhimento pode ser planejado de novo na hora: o próximo plano é a **2ª tentativa** (depois 3ª…). Um relatório mais novo **nunca** marca um plano como não concluído sozinho (um recolhimento ainda no relatório pode estar aguardando o armazém), e marcar como não concluído não trava o recolhimento: você ainda pode confirmá-lo ou alocá-lo. A 1ª e a 2ª tentativa **nunca podem cair no mesmo dia** (um dia não concluído não é oferecido de novo). A tentativa aparece na coluna **Tentativa**, no Relatório de alterações e, em **Impressão › Recolhimento**, como uma etiqueta **2ª tentativa** na lista e na capa da rota, para que o motorista saiba que é uma repetição.
- **Linhas de produto:** o botão **›** abaixo de um número de pedido abre as linhas de produto dele (Ln Ty, produto, descrição, valor); pressione de novo (▾) para fechar. O mesmo em Dias planejados.
- **Dias planejados** (os mesmos botões de semana e dia das outras abas): um dia lista as entregas que combinam com um recolhimento pendente — recolhimento, cliente, rota, motorista e os pedidos da entrega. Marque algumas e **Confirmar selecionados**, ou **Confirmar todos**; cada linha também tem **Confirmar** (e **Desconfirmar** depois de confirmada). Só depois de confirmar é que o recolhimento é planejado (Auto). **Um recolhimento fica no seu dia:** quando é cobrado, a linha mostra **concluído**, e quando **não foi concluído** (veja Tentativas) mostra **não concluído**; só a situação muda. As **caixas** no topo (a confirmar, confirmados · auto, manuais, concluídos, não concluídos, todos) filtram a lista, e toda linha tem o botão de histórico **(i)** e uma coluna **Tentativa**.
- **Concluído não é Completo.** Um recolhimento planejado (confirmado ou manual) tem uma caixa **Concluído**, em Dias planejados e no resumo: marque quando o motorista o coletou. **Concluído** = coletado, mas **ainda não creditado ao cliente**; o armazém precisa confirmar, então o recolhimento **continua no relatório e continua pendente** (não é marcado como *não concluído* por um relatório posterior, e não é impresso de novo em Impressão › Recolhimento). **Completo** = coletado **e confirmado pelo armazém**: o recolhimento **sai do relatório** e vai para o arquivo (*completo*). Desmarque Concluído para desfazer; mover ou desconfirmar o plano remove a marca. Toda alteração fica no histórico.
- **Filtros no resumo.** Ao lado da caixa de pesquisa: o botão **📅 dia planejado** abre um mini calendário: clique em um dia (só dias com recolhimentos podem ser escolhidos), ou **Todos os dias** / **Sem dia (não planejado)**; e **Todas as situações / Situação n** pela **Situação** do relatório (Next Status). Eles se combinam com as caixas e a pesquisa; o **✕** limpa todos. Dias planejados também tem uma coluna **Situação do relatório** (o Next Status do relatório), ao lado da **Situação** do plano, e uma lista **Todas as situações / Situação n** para filtrar por ela.
- **Caixas de seleção e Desfazer.** **Concluído** e **Não concluído** são caixas de seleção em Dias planejados (colunas *Concluído* e *Não concluído*) e no resumo (Dia planejado). O estado delas faz parte do plano, então é **salvo com ele** (o ícone vermelho / verde ao lado de Salvar o acompanha). Desmarcar **Não concluído** volta à situação anterior (o plano volta). **↶ Desfazer** (ao lado da linha, quando há algo a desfazer) devolve o recolhimento à **situação anterior** (concluído / não concluído) e não deixa **nada no histórico**: a linha da alteração que ele desfaz também é retirada. Toda mudança de situação é guardada (concluído / não concluído, confirmar / desconfirmar, manual / voltar ao automático, cancelar / restaurar). ↶ Desfazer pergunta: **situação anterior** (só a última alteração) ou **situação original** (como veio do relatório; a janela lista cada alteração que é desfeita). Quando as duas são iguais, nada é perguntado. Só as linhas do histórico das alterações desfeitas são retiradas. Desmarcar **Não concluído** simplesmente volta um passo.
- **Confirmar ou cancelar.** Quando um relatório está carregado e uma entrega do cliente combina, a linha em Dias planejados fica **a confirmar**: **Confirmar** planeja, **Cancelar** deixa a alocação automática de lado (situação **cancelada**, não proposta de novo para aquele dia, e **não** planejada por *Confirmar todos*). O cancelamento fica no **histórico** (i); **Restaurar** traz a ligação de volta para confirmar.
- **(i)** abre o **histórico** do pedido: um instantâneo cada vez que um relatório o mostrou novo ou alterado (situação, valor, remessa, linhas, arquivo), quando foi arquivado ou voltou, alocações e confirmações (quem e quando), e as **observações**. Digite uma observação e **Incluir observação**: ela se torna a última observação do pedido (a coluna Observações, e a coluna Situação da exportação da planilha).
- **🖨 Impressão › Recolhimento** leva aos romaneios de recolhimento: envie o PDF ali, e o aplicativo o organiza com uma página de capa por rota.
- **⤓ Exportar Excel** grava as planilhas **Resumo** e **Arquivo** no layout da planilha de controle de recolhimentos (**Bay** = rota - motorista + ajudante, por exemplo `BAY 01 - Driver 21 + Helper 21`, **Reschedule** = o dia planejado, Status = a sua observação, First seen, Last seen; Arquivo com Comments e Archived on).

**Impressão › Recolhimento** organiza os **romaneios de recolhimento** do dia como as entregas. Esta seção só fica na tela **Recolhimento** (não em Entrega nem em Reimprimir um romaneio).

1. **Importar o PDF do romaneio de recolhimento** impresso pelo JDE (*DELIVERY DOCKET … REPRINT … \*\*\*UPLIFT\*\*\**, uma página por pedido de recolhimento): **📁 Escolher em CHECK_SHEETS › UPLIFTS** ou solte-o na caixa. Um PDF de recolhimento solto em **Entrega** é enviado para cá, então romaneios e folhas de conferência nunca se misturam.
2. **Cada romaneio é conferido com o relatório de recolhimentos** pelo seu **Order No**, e verificado: **Customer Number** = Ship To e os **códigos de produto** (o Load No não é conferido com a remessa do relatório: o recolhimento é coletado pela rota em que foi planejado). A tabela mostra **onde coletar** (dia e rota, por exemplo `11.11 - Wed · BAY 02 - Driver 22 + Helper 22`), e sinaliza um romaneio que não está no relatório, um já concluído, um não planejado, ou um dado diferente (⚠).
3. **Organizar PDF de recolhimento:** uma capa por rota na ordem do plano do dia, depois a **página original do JDE** de cada recolhimento; um recolhimento sem página nos PDFs importados recebe um romaneio feito pelo planejador (cliente, endereço, produtos, caixas para a quantidade coletada e as assinaturas). Confira a prévia, depois **Imprimir** ou **Baixar**. É um PDF próprio e é salvo em **CHECK_SHEETS › Organised** como `data_hora_usuário_UPLIFTS.pdf`.

**Reimprimir um romaneio** também encontra os romaneios de recolhimento: digite o número do pedido, o número do cliente ou parte do nome; romaneios de recolhimento recebem a etiqueta **UPLIFT**.

**Resumo › Recolhimentos planejados** lista os recolhimentos planejados do dia escolhido (veja a [seção 12](#12-relatório-de-alterações-e-exportação-das-alterações)).

| Controle de recolhimentos › Dias planejados: confirmar as ligações | Planejamento: coluna UPLIFT e triângulos | Controle de recolhimentos › resumo |
|---|---|---|
| ![Dias planejados](img/34-uplift-days.png) | ![Planejamento com recolhimentos](img/36-plan-uplifts.png) | ![Controle de recolhimentos](img/37-uplift-control.png) |

| Alocar manualmente | Romaneios de recolhimento conferidos com o relatório |
|---|---|
| ![Alocar um recolhimento](img/38-uplift-allocate.png) | ![Romaneios de recolhimento](img/39-uplift-dockets.png) |
| Impressão › Recolhimento | Relatório de alterações |
|---|---|
| ![PDF de recolhimento organizado](img/40-print-uplift.png) | ![Recolhimentos planejados](img/41-report-uplifts.png) |

## 21. Transport HUB: recursos de revisão (v0.13.0)

O aplicativo agora se chama **Transport HUB**. O que foi incluído depois da revisão do aplicativo (o plano do restante está em [review-plan.md](review-plan.md)):

**Planejamento**
- **Linha de Rotas e pedidos:** os botões principais ficam na mesma linha do título: **+ Nova rota**, **+ Novo pedido**, **Expandir tudo**, **Recolher tudo**, e as ações nas entregas marcadas: **Mover**, **Adiar**, **Dividir**, **Mesclar** (esperam uma seleção). *Nova rota*: só o **nome (baia), motorista e caminhão** são obrigatórios (o número de carregamento e o ajudante são opcionais; um número de carregamento é criado se estiver vazio). *Novo pedido*: número do pedido, Ship To, baia e romaneio são obrigatórios, e o nome do cliente quando ele não está no cadastro.
- **Produtos de cada pedido:** o botão **›** em uma entrega abre os produtos dos seus pedidos (**2nd item number, descrição, quantidade, UOM** — CS, EA…) do relatório de Produtos, pelo número do pedido; **▾** os fecha. O preço virá depois.
- **Pedidos JDE:** pedidos que estão no relatório de **Produtos** do dia, mas não no plano DIPS (normalmente remessa `10xxxxxx`), aparecem em um aviso. **Revisar pedidos JDE…** lista cada um: confirme o **romaneio** (Check Sheet / P&W) e a **baia** (e o Ship To, se o relatório não tiver) e **Incluir**, ou **Ignorar**. Um pedido **sem remessa** é sinalizado para você decidir. Os pedidos incluídos recebem a etiqueta **Pedido JDE**.
- **EMO:** um pedido que veio direto do relatório DIPS / Produtos para um dia que **não é um dia normal de entrega** do cliente é marcado como **EMO** (também contado em Pedidos na Início). Qualquer coisa feita à mão no planejador (movida, incluída…) não conta; movê-lo para um dia normal de entrega tira a marcação.
- **Google Maps:** o balão do mapa de um cliente ou de uma entrega tem **📍 Google Maps**, que abre exatamente aquele local.
- **Mesmo motorista, baias diferentes:** um aviso sugere mesclar as baias (**Mover … para …** abre Mover com todas as entregas da segunda baia).

**Manifesto.** **🧾 Manifesto** (Planejamento) faz o resumo de carregamento de cada baia para os motoristas, **sem nenhum PDF**: por baia uma **Página de frente** (data, número de carga, baia, motorista, ajudante, veículo, totais de pedidos, entregas, peso, CS, EA, KEG e a lista de pedidos com Ship To, cliente, peso, Eircode, endereço, CS, EA, KEG) e os **Produtos** (pedido, cliente, item, descrição, quantidade, CS / EA / KEG, tipo). Pedidos do mesmo Ship To ficam juntos; cada pedido tem um sombreado (branco / cinza) e os clientes são separados por um espaço; o tipo **WIN** é roxo e **SPR** azul claro. **🖨 Imprimir** (A4 paisagem) ou **⤓ Excel** (duas planilhas). Os romaneios não esperam pelo manifesto.

**POD pendente** (Planejamento › POD). Carregue o relatório de POD (**Relatórios › Controle de entregas**, ou solte-o em Relatórios): a lista das entregas do depósito ainda não cobradas, com a mesma regra dos recolhimentos (o relatório mais recente decide; um pedido que não está mais nele é *completo ou cancelado* e vai para o arquivo; um pedido que já está ali é atualizado, não duplicado). Colunas: **Order Number, Customer Name (Ship To), Status (JDE), Valor, Observações** (a última) e a sua **Situação**: **CHECK** (vermelho, o padrão), **Microlise ok, Dia adiado** (você escolhe o dia), **Cancelar, P&W, JDE parado** e **＋ Incluir opção…** para as suas. O botão **(i)** mostra o histórico: o relatório, cada mudança de situação, as observações e **cada alteração de planejamento desse pedido** (pelo número do pedido).

**Situação dos processos** (Início). Cada dia mostra **Processos n/14**; clique nele para a lista de verificação do dia — Rotas ok, verificação de atualização do HUB, relatório de POD, atualização de Recolhimento, Caminhada de segurança QR, resumo da inspeção do veículo, Vinhos para o piso, fechamento do DIPS, Manifesto do dia seguinte, replanejamento, reprecificação, Impressão (folhas de conferência, recolhimentos), Microlise configurada — e, por rota, verificação Microlise, veículo carregado, romaneios entregues, EPOD, inspeção do veículo. Quem marcou e quando fica guardado no plano.

**Impressão.** O Customer PO do relatório e do PDF não são mais comparados. **Mais de um PDF de folhas de conferência** pode ser carregado para o mesmo dia. O PDF de recolhimento começa com uma **página de resumo** (cada recolhimento impresso, com uma caixa para marcar quando coletado).

**v0.13.02 — da lista de "próximos passos"**
- **Os relatórios são identificados pelo conteúdo** (um relatório de Produtos com colunas *Ship To* / *Ln Ty* não é mais tomado por um relatório de recolhimento) e pelo nome (PROD, UPLIFT / CU_Rep, POD). Depois que um arquivo é lido, a prévia mostra o seu resumo e, acima de cada nome de arquivo, **o que o planejador acha que ele é**: altere na lista se estiver errado. O planejador então confere se o arquivo serviria e, se não servir, pergunta **Sim / Não**.
- Os **pedidos JDE** são **P&W por padrão** (altere para Check Sheet na janela).
- **Etiquetas de romaneio:** clique na etiqueta **P&W** / **Check Sheet** de uma linha de cliente (Planejamento) ou no Relatório de alterações para **trocá-la** pela outra; fica registrado como alteração de romaneio.
- **Planejamento:** uma caixa em cada baia seleciona **todos os seus pedidos**; os botões **Mover / Adiar** de cada linha de cliente sumiram — use os botões principais da linha Rotas e pedidos, que atuam nas entregas marcadas. **Mesclar baias…** (mesmo motorista): escolha qual baia fica; os pedidos das outras baias passam para ela.
- **POD** (Planejamento › POD) é uma lista larga **agrupada por cliente** (todos os números de pedido na mesma coluna): **Order No., Customer Name (Ship To), Status (JDE), Valor, Schedule pick, Planejamento** (o dia em que o pedido é alocado no planejamento), a sua **Situação** (só a área *CHECK* fica vermelha; *Microlise ok* verde), **Observações** (a última observação acima de uma caixa com **incluir**; não precisa abrir o histórico) e o histórico **(i)**. O **›** abaixo de cada número de pedido abre os seus **produtos com a situação de cada produto**. Uma situação ou observação de uma linha de cliente vale para todos os seus pedidos. Uma caixa quadrada recebe o relatório de POD solto nela.
- **Controle de recolhimentos:** os pedidos do **mesmo cliente formam uma linha só** (os números na mesma coluna); **› n recolhimentos · detalhes** abre a linha completa de cada pedido, e cada pedido mantém o botão de linhas de produto.
- **Áreas de soltar:** todo envio tem uma — o botão **Enviar planilha** de Recursos também aceita um arquivo solto.

**v0.13.03 — correções dos primeiros relatórios reais**
- **Relatório de Produtos:** o arquivo real (*Shipment Number, Or Ty, Order Number, Ship To, Sls Cd2, Ln Ty, Ship To Name, 2nd Item Number, Description 1, Quantity Ordered, UOM, Scheduled Pick…*) é identificado como Produtos (quantidade + unidade, sem Next Status / Extended Amount) e lido; **Sls Cd2** (WIN, SPR, BER, CNP…) é o tipo do produto.
- **Relatório de alterações:** lista só o que **ainda difere do original como importado**. Troque uma etiqueta de romaneio e troque de volta, mova um pedido de volta para a sua baia, reverta uma edição de cliente — as linhas somem do relatório e do contador (o histórico fica no log). Vale para todas as seções.
- **Mesclar** (linha Rotas e pedidos): marque as baias (ou entregas) de duas ou mais baias e pressione **Mesclar** — escolha a baia que fica e as entregas marcadas passam para ela. Com uma baia marcada, ele junta de novo as linhas divididas: isso desfaz a divisão (as linhas de romaneio dela também voltam; alterações posteriores que dependem dela aparecem primeiro).
- **POD:** cada pedido tem **a sua própria situação**; a observação é uma por cliente. Depois de carregar um relatório de POD, a lista é atualizada na hora.
- **Limpar filtros (✕):** no Planejamento devolve a tela ao estado em que abre — todas as baias recolhidas e mostradas no mapa, sem seleção. O filtro do mapa **Recolhimentos** (não planejados) começa desligado para todos os usuários; **CU planejado** começa ligado.
- **Mostrar no mapa** é sempre o botão mais à direita de uma linha de cliente.

**v0.13.04 — a luz de trânsito de salvamento.** Ao lado de 💾 Salvar: verde (último plano, nada a salvar), amarela (alterações a salvar), vermelha (há um plano mais recente no repositório), amarela + vermelha (os dois). Com amarela + vermelha, clique na luz ou em Salvar: **continuar trabalhando**, **carregar o plano mais recente** (a janela lista os pedidos / clientes alterados nos dois planos — escolha, para cada um, o plano mais recente, o seu ou a situação original), ou **salvar assim mesmo** (o arquivo recebe a etiqueta ⚠ precisa de revisão). As listas de planos abertos mostram a mesma etiqueta.

## 22. v0.13.11: ordenação, grupos de POD, produtos e Planejamento

**Listas como no Excel (POD, Controle de recolhimentos).** Clique em um título de coluna para ordenar por ela (▲ / ▼; um terceiro clique tira a ordenação). O funil ao lado do título lista os valores da coluna: marque os que quer manter e pressione **OK**. Em uma **coluna de data** (Schedule pick, Planejamento, Dia planejado, Primeira vez vista, Última vez vista) o funil abre um **mini calendário** em vez disso: clique nos dias que quer manter (vários, em qualquer mês), depois **OK**; nenhum dia marcado = todos os dias. As datas são ordenadas pelo dia. Várias colunas podem ser filtradas juntas; **✕** limpa tudo.

**POD**
- **Grupos de clientes** (Opções › Grupos de clientes de POD, Master): dê um nome e os números de Ship To (por exemplo *Staff Cash*, *Sponsorship*). No POD cada grupo tem a sua **caixa de filtro** no topo; os pedidos ficam em uma linha, mas **cada pedido tem a sua própria caixa de observação**.
- Um pedido **adiado para ontem ou antes** fica **vermelho** (como CHECK): confira de novo.

**Recolhimentos.** Um recolhimento marcado como **Concluído** (ainda no relatório) não é mais ligado a outras entregas. Depois de **Não concluído**, **Tentar de novo** permite que ele seja ligado de novo nos dias planejados; **Cancelar** interrompe a ligação.

**Planejamento**
- **Balões:** ao lado de rotas, entregas e kg, **EMO** (os pedidos EMO do dia) e **Adiados para cá** (pedidos, com rotas, entregas, kg e EMO). Pressione um para listar e mostrar no mapa só esses pedidos; pressione de novo para ver todos.
- **Produtos:** cada linha de cliente mostra o seu **CS / EA / KEG** (KEG = Sls Cd5 *LP*; unidades viram caixas quando o relatório de Produtos traz as unidades por caixa). Cada baia mostra os seus totais ao lado de entregas, pedidos, kg, paletes, km e tempo. Clique em qualquer parte de uma linha de cliente para abrir ou fechar os seus produtos (o › à direita é só um sinal; **⌖ Mostrar no mapa** fica à esquerda dele).
- **Mesmo motorista em duas baias:** um botão verde **⇄ Mesclar com …** nas duas linhas de baia. **✕** oculta essa sugestão de vez.
- **Botões de dia:** fundo verde = plano DIPS carregado; só contorno = sem plano DIPS, mas com pedidos adiados para esse dia; cinza = nada ainda.
- **Pedidos JDE** (*Pedidos no relatório de Produtos mas não no planejamento DIPS*): uma janela mais larga; Ship To e nome como no relatório; remessa em branco quando não há; **›** abre os produtos de um pedido; clique na etiqueta **P&W / Check Sheet** para trocá-la; escolha a baia e **Incluir**, ou **Ignorar**.

O **Resumo** usa toda a largura da janela.

## 23. v0.13.12: unidades por caixa, KEGs, painéis

- **Unidades por caixa:** coloque a lista (*Item · Descrição · Units per case*) em **MASTER_DATA** como `UNITS_PER_CASE.xlsx`, ou solte-a em qualquer botão de envio (a Verificação de envio a mostra como **📏 Unidades por caixa** e a salva em MASTER_DATA). No HUB, as unidades avulsas de um produto são então mostradas como caixas + unidades (10 EA de uma caixa de 6 garrafas = 1 CS 4 EA). O **Manifesto** (impressão e Excel) mantém as quantidades originais.
- **KEGs:** um produto com **LP** em **Sls Cd5** é sempre um KEG. A Verificação de envio diz quantas linhas KEG tem o relatório de Produtos; se disser *sem coluna Sls Cd5*, os KEGs não podem ser identificados desse arquivo. Carregue de novo os relatórios de Produtos depois de atualizar para esta versão.
- **Planejamento:** os produtos de cada cliente ficam na coluna **Produtos**, ao lado de Kg.
- **Painéis** começam vazios: um Master inclui os da empresa em **Opções › Painéis**, seja como **arquivo HTML** (só o nome do arquivo, sem pastas; ele é procurado na pasta da empresa, em MASTER_DATA, SOP e DOCS e abre dentro do HUB) ou como **link de incorporação**. Um arquivo HTML precisa ser **autocontido** (CSS, scripts e imagens dentro do arquivo; sem localStorage, sem login): um **relatório do Power BI** entra como link de incorporação. A mesma seção mostra de onde a página SOP é carregada, ou que ela está faltando.
- **Nova rota** vale só para o dia para o qual foi criada.
- **Recolhimento não concluído → Tentar de novo** só muda a situação e o histórico; o recolhimento é ligado de novo quando um novo dia de planejamento tiver uma entrega para esse cliente.

## 24. v0.13.14: cabeçalho, Arquivos, caixa de dias e cores

**Cabeçalho.** O nome da empresa fica abaixo de *Transport HUB* e da versão, em letras pequenas. Clique nele para o **balão da empresa**:
- **Planejamento:** o arquivo de trabalho (`Salvo: "…"`, `Aberto: "…"`): clique nele para ver o histórico do arquivo; abaixo dele, o dia, o usuário e a hora do plano.
- **Arquivos mestres:** clique no título para ver cada tipo de arquivo mestre, quantos itens tem e quando foi editado pela última vez.
- **Outros relatórios:** DIPS Plan, Produtos, Recursos, Recolhimentos e PODs com **Data** (o dia a que o arquivo se refere), **Usuário** (a etiqueta de quem enviou), **Enviado** (quando) e **Verificação**: ✓ verde = é o arquivo mais recente do seu tipo no repositório, ✗ vermelho = há um mais recente, — = sem repositório. Os detalhes são sempre do **último** arquivo enviado de cada tipo.

O **botão da versão** mostra a versão, o usuário e a empresa. O **botão do usuário** tem uma borda na cor do seu grupo. Os botões são 💾 Salvar, a luz de trânsito, **📁 Arquivos** e ↺ Redefinir (*Abrir plano* agora é Arquivos › Planos salvos).

**A caixa de dias** (Planejamento, Recolhimento › Dias planejados, Recursos, Impressão, Resumo) mostra duas semanas: o número da semana à esquerda, de segunda a domingo na horizontal.
- **↑ / ↓** movem uma semana: para trás só até a primeira semana com um dia aberto; para frente livremente.
- As três aparências continuam: **plano DIPS carregado**, **pedidos, sem plano DIPS**, **sem plano ainda** (tracejado: clique para abrir o dia).
- **Um dia** (o padrão): um clique mostra aquele dia. **Vários dias**: um clique inclui o dia ou o retira (um dia sempre fica).
- **Número da semana:** todo dia daquela semana com plano. **Todos os dias:** todo dia do arquivo do plano. Os dois ligam Vários dias.
- Planejamento, Recursos e Impressão mostram um dia de cada vez: o Vários dias, os números de semana e Todos os dias ficam em cinza.
- **A seleção é compartilhada:** um dia escolhido em uma tela é escolhido nas outras. Uma tela que mostra um dia mostra o dia mais recente selecionado; voltar para Um dia mantém o dia mais recente.
- Com vários dias, **Recolhimento › Dias planejados** lista os recolhimentos de todos os dias com uma coluna **Dia**, e o **Resumo** mostra as alterações desses dias.

**Títulos do Resumo** funcionam como POD e Recolhimento: clique em um título para ordenar (▲ / ▼), clique no funil para marcar os valores que quer manter. As colunas de **Dia** abrem o mini calendário. O **✕** da página as limpa.

## 25. v0.13.15: revisão da v0.13.14

**Início.** Nenhuma janela de verificação quando tudo está verde; a janela de Arquivos abre em Planos salvos com **＋ Novo plano** (veja §1). Abrir um plano não abre mais nenhuma janela de resumo.

**Caixa de dias** (mesmo tamanho em todas as telas):
- **Hoje** seleciona hoje, um dia, e mostra a sua semana (sem plano ainda: pergunta se deve abrir um). **Todos** seleciona todos os dias do arquivo do plano (só com Vários dias ligado).
- **Vários dias** é um interruptor: só clicar nele liga ou desliga. Ligado: um dia ou um número de semana inclui ou retira os seus dias; desmarcar a única semana selecionada volta para hoje (Resumo sem plano hoje: vazio). Desligado: um número de semana seleciona o último dia dessa semana com um plano DIPS (senão com pedidos). Desligar mantém o dia mais recente. Recolhimento, Recursos e Resumo podem usá-lo; Planejamento e Impressão mostram sempre um dia.
- As duas semanas mostradas só se movem com **↑ / ↓** (e Hoje).
- **Recursos com vários dias:** uma planilha por dia, da mais antiga para a mais nova; a planilha completa é a que você edita; clique em uma célula de outra planilha para editá-la.

**Telas.** Sem títulos nem comentários no topo (a aba mostra onde você está). Recursos mostra os seus totais ao lado da caixa de dias. No Planejamento os totais e as baias de *Mostrar no mapa* usam o espaço ao lado da caixa de dias, sem nenhuma linha sobre o arquivo carregado abaixo (isso fica no balão da empresa); a **caixa de pesquisa** fica no título *Rotas e pedidos*, entre *Nova rota / Novo pedido* e *Mover · Adiar · Dividir · Mesclar · Expandir tudo · Recolher tudo*.

**Resumo.** Na primeira vez depois que o HUB abre, mostra **hoje** (vazio se hoje não tiver plano); depois mantém a sua escolha. O funil **Registrado** lista os usuários.

**Janela de Arquivos.** Título *Arquivos*; abaixo, as etiquetas que um arquivo daquela caixa pode ter; sem colunas de caminho do repositório nem de nome de arquivo (passe o mouse sobre uma linha para ver o nome). **Dias no planejador…** tem uma seção por semana; cada dia lista o último relatório de cada tipo carregado para ele. Usuários **Dev** têm um pequeno botão **📂 caminho** em cada caixa (e em cada seção do balão da empresa): clique para copiar o caminho da pasta e cole na barra de endereço do Explorador.

**Opções.**
- **Configuração de usuários:** uma seção por grupo; clique nela para abrir.
- **Painéis:** *⚠ ainda não salvo* aparece até você clicar em **Salvar painéis**: só então os outros usuários os recebem. **SOP** só aparece quando incluído aqui como arquivo HTML (*Transport-SOP.html*).
- **Arquivos carregados › Arquivos mestres:** **📂 Alterar arquivo…** (Master, Dev) escolhe o arquivo de `MASTER_DATA` usado como aquele tipo, qualquer que seja o nome; um arquivo de outro lugar é copiado para `MASTER_DATA`. Um arquivo que não corresponde ao tipo é recusado com um aviso (nada muda). As listas são ordenadas pela semana, depois pelo arquivo.
- **Personalizar:** uma linha de escala de cinza abaixo da colmeia; a cor do grupo ou da baia escolhida fica circulada.

**Cores.** A lista de usuários no início mostra a cor do grupo como borda e texto; as etiquetas a têm como fundo (texto preto ou branco); o botão do usuário a tem no seu ícone.

## 26. v0.13.16: situação automática do POD, Microlise, filtros de Clientes

**Situação do POD (automática).** Até alguém escolher uma situação, cada pedido mostra a primeira destas que for verdadeira, com *· auto* na sua caixa:
1. **JDE parado**: Next Status 571, 574 ou 575 (o pedido ou uma das suas linhas).
2. O **nome do grupo**, quando o Ship To dele está em um grupo de clientes de POD (Opções › Grupos de clientes de POD).
3. **Dia adiado**: o pedido está adiado no planejamento (o dia aparece ao lado, em vermelho quando já passou).
4. **Microlise ok**: marcado no Resumo (abaixo).
5. **P&W**: o romaneio do pedido no planejamento é P&W.
6. **Vazios**: toda linha do pedido é uma linha de vazios (o Customer PO diz "empties", ou o item é um dos *códigos de itens vazios* em Opções).
7. Senão **CHECK** (vermelho).

Outras regras que também sejam verdadeiras aparecem como pequenas etiquetas abaixo da caixa. Uma situação que você escolhe sempre prevalece (sem *auto*); **↺ Automático** na lista devolve o pedido ao HUB. **Cancelar**, **Cobrado** e **Coleta** são definidas só por um usuário.

**Resumo › Microlise.** As linhas de *Realocações entre baias*, *Adiados para cá · em uma baia* e *Pedidos incluídos* têm uma caixa de marcação **Microlise** (à esquerda de *Registrado*): marque quando os pedidos foram alocados à mão na Microlise. A situação deles no POD passa a ser *Microlise ok*.

**Clientes (Dados operacionais).**
- **Filtros:** *Sem Eircode*, *Sem dados do cliente* (encontrados nos relatórios, mas não no cadastro), *Sem rotas fixas* (a baia do cliente não é uma baia de rota fixa).
- **Janela de horário:** escolha *de* e *até*: só aparecem clientes cuja janela de recebimento cobre tudo isso (clientes sem janela de horário ficam ocultos enquanto ela estiver ligada).
- **Baias (rotas fixas):** um botão por baia de rota fixa, na cor da baia (as cores de Opções › Personalizar são usadas nos mapas de Clientes e de Planejamento). Clique em baias para mostrar só as deles; *Todas* mostra todos os clientes.
- **🔎 Encontrar clientes ausentes:** os clientes dos relatórios de planejamento e de Produtos carregados que não estão no cadastro. Marque os que quer incluir: o nome e o Ship To são salvos no arquivo da empresa para todos; complete o resto com ✎ Editar dados.

**Planejamento › 📍 Mostrar cliente.** Digite um nome de cliente ou um Ship To: o cliente é mostrado no mapa (um círculo maior e tracejado quando não está no planejamento do dia), para você ver as baias que entregam por perto. Nada é incluído no plano. Remova-o com o seu ✕; ele também sai quando o dia muda ou com ✕ limpar filtros.

**Impressão.**
- *Revisar páginas não encontradas* mostra a página com a página anterior e a seguinte. Uma página pode ser impressa com o pedido anterior ou o seguinte, mantida para Revisar ou descartada. Uma vez decidida, sai da lista (**Mostrar decididas** as mostra de novo).
- Clique em qualquer página (Revisar, Rotas, PDF organizado) para abrir a janela de zoom: 3 páginas lado a lado, rolagem para a esquerda / direita, zoom de 50% a 200% com a barra, − / ＋ ou Ctrl + roda do mouse.

**Caixa de dias.** **Todos** liga Vários dias e seleciona todos os dias; clique de novo para voltar a hoje (um dia).

**A Verificação de envio** mostra só os arquivos que você acabou de soltar ou escolher. **Recursos:** uma rota incluída no Planejamento não pode ser removida editando Recursos (a sua linha volta, marcada por uma borda colorida no número).

**Arquivos.** Só as semanas recentes são lidas quando o repositório é atualizado (mais rápido); **＋ Semanas anteriores** lê as outras.

## 27. v0.13.18: revisão da v0.13.16

**Impressão.**
- A janela de zoom mantém o mesmo tamanho qualquer que seja o zoom: só as páginas crescem ou diminuem dentro dela.
- *Revisar páginas não encontradas*: uma página pode ser **colocada depois do pedido A** (o pedido anterior) ou **colocada depois do pedido B** (o pedido seguinte), mantida na **seção Revisar**, ou **descartada**. (Antes, "no fim de A" e "no início de B" eram duas opções que imprimiam a página no mesmo lugar.)

**Caixa de dias (todas as telas).**
- **Hoje** fica aceso sempre que hoje for o único dia selecionado, tenha você clicado em Hoje ou no dia de hoje.
- As duas semanas mostradas tentam exibir o maior número de dias abertos: em Hoje, Todos e Vários dias, a semana de hoje fica no topo, a menos que nada esteja aberto na semana seguinte e algo esteja aberto na semana anterior; então a semana de hoje vai para o fim. As setas ainda se movem livremente.
- A legenda (*plano DIPS carregado*, *pedidos, sem plano DIPS*, *sem plano ainda*) fica à direita do título **Dia de planejamento**, na mesma linha.

**Resumo.** Em *Adiamentos*, **Adiados para cá** e **Adiados para fora** são subseções: clique no título de cada uma para fechar ou abrir só ela (as duas são impressas abertas).

**Clientes (Dados operacionais).** O painel à esquerda do mapa é feito em módulos:
- **Canto superior esquerdo:** Dia de entrega, Área e as caixas de filtro. Uma caixa mostra o seu número; clique nela para filtrar a lista (a caixa fica destacada).
  - **Todos os clientes** (os clientes do dia de entrega e da área escolhidos) com **Dados completos** (endereço, Eircode, localização, baia fixa, janela de horário e dias de entrega preenchidos; observações não contam) e **Dados faltando**. Clique em *Todos os clientes* para limpar os filtros das caixas.
  - **Baias:** as baias fixas por semana (cada baia × dia do arquivo de Rotas fixas) para o dia de entrega e a área escolhidos. Clique nela para listar só os clientes de uma baia de rota fixa.
  - **Janela de horário:** *de* / *até*: só clientes cuja janela cobre tudo isso.
  - **Faltando:** Endereço, Eircode, Localização, Baia fixa (sem baia, ou uma baia que não é rota fixa), Janela de horário, Dias de entrega. Clique em uma caixinha para listar os clientes que a têm faltando; várias = faltando qualquer uma delas; a caixa grande = faltando algum dado. Esses números seguem os filtros de Dia de entrega, Área, Baias e Janela de horário.
  - **Não está no cadastro** (Dev, Master, Manager): clientes incluídos com 🔎 Encontrar clientes ausentes.
- **Canto superior direito: Baias (rotas fixas).** Só as rotas fixas da Área e dos dias de entrega escolhidos. Clique em uma baia para ocultar ou mostrar os seus clientes (uma baia oculta fica esmaecida); **Todas** / **Nenhuma** atuam nas baias mostradas, como no Planejamento.
- **Embaixo:** pesquisa, **+ Novo cliente**, e abaixo deles os totais do cadastro (clientes e baias, nunca filtrados) com quantos são mostrados; **🔎 Encontrar clientes ausentes** (Dev, Master, Manager) e a lista. A lista suspensa de Baia sumiu.
- **Editar cliente** abre como um balão à esquerda (do mesmo tamanho que a janela tinha): o mapa de Clientes à direita continua utilizável, e o marcador é colocado nele (clique no mapa ou arraste o marcador). Clique em um cliente da lista para abri-lo. **Encontrar endereço** procura o endereço / Eircode digitado (OpenStreetMap) e coloca o marcador ali para você conferir.

**Planejamento.**
- **Mostrar cliente** funciona pela caixa de pesquisa: quando o texto não combina com nada no dia, a nota abaixo da pesquisa lista os outros dias que combinam (clique em um: a caixa de dias se move para mostrá-lo) e oferece **📍 Mostrar cliente(s)**: todo cliente do cadastro que combina é mostrado no mapa (o mapa se centraliza neles), nada é incluído no plano, os filtros ficam e a caixa de pesquisa é limpa.
- Os clientes mostrados aparecem em **📍 Clientes mostrados**, abaixo da caixa de dias (fechado por padrão): ✕ em cada um, ou **✕ todos**. Eles são limpos quando o dia muda ou com ✕ limpar filtros.
- Não há mais os botões **⤒ Carregar dia** ou **＋ Dia** (use Arquivos e a caixa de dias). **🧾 Manifesto** agora é uma caixa ao lado de Rotas, Entregas e Kg.
- As caixas: linha de cima Rotas · Entregas · Kg · Manifesto; linha de baixo EMO · **Adiamentos** (**Para cá**: clique para listar só eles; **Para fora**: quantos pedidos do dia foram adiados para outro dia).

**Caixas de pesquisa.** O ✕ ao lado de cada caixa de pesquisa tem a altura da caixa.

## 28. v0.13.19: refeitura do POD, janela Salvar

**POD.**
- **Caixas de filtro:** **Todos** (cada pedido do relatório) · **Pendentes**: CHECK, Adiamentos passados (adiados para hoje ou antes), Adiamentos (um dia futuro), P&W, JDE parado · **Ações**: Cobrado, Cancelar, Coleta, Vazios, Microlise ok e os seus grupos de clientes de POD (por exemplo Staff Cash) · **Outros**: situações incluídas pelos usuários · **Arquivo**. Clique em *Pendentes* ou *Ações* para listar cada pedido das suas caixas; clique de novo em uma caixa para mostrar tudo.
- **Uma linha por pedido:** o nome do cliente e a observação dele se estendem pelas linhas dos seus pedidos, então cada situação, caixa de observação (grupos de POD) e botão de histórico fica na linha do seu pedido. O mesmo no Controle de recolhimentos.
- **Caixa de situação:** opções em ordem alfabética (↺ Automático e ＋ Incluir opção… por último). Uma situação encontrada pelo HUB fica em **negrito** (`· auto`). Sem etiquetas abaixo da caixa: a coluna Planejamento mostra o dia.
- **Microlise:** um pedido marcado no Resumo › Microlise fica *Microlise ok*. Se ele ainda estiver no relatório de POD no dia seguinte ao dia do seu planejamento, passa para **CHECK** e recebe a observação *Verificar data da Microlise – <dia>*.
- **Arquivo:** a coluna Situação mostra **Completo** (última situação Cobrado, Microlise ok, Coleta, JDE parado), **Cancelado** (Cancelar) ou **Completo/Cancelado** (qualquer outra, e pedidos arquivados antes da v0.13.19).
- **Observações:** a observação à esquerda, à direita quando e quem (data, hora, usuário). O mesmo no Controle de recolhimentos.
- **Situação (JDE):** cada situação das linhas do pedido, uma vez cada. Uma linha em 571, 574 ou 575 = **JDE parado**.
- **Janela de histórico** (ⓘ de um pedido): o pedido e o cliente no topo, os seus dados em pequenas caixas, uma caixa de observação (digite e depois **＋** ou Enter), e a lista de observações, mudanças de situação (*De → Para*) e alterações de planejamento, com quando e quem. **Só Dev:** 🗑 apaga uma linha; **🗑 Todas** (clique duas vezes) apaga a lista.

**Planejamento.**
- Pedidos JDE: a lista de baias começa com **Não alocado** (para incluir o pedido ainda sem baia). O aviso JDE fica abaixo da caixa de dias, ao lado de Mostrar no mapa.
- Adiar: qualquer dia pode ser escolhido, inclusive dias passados (para corrigir pedidos), exceto o próprio dia da entrega.

**Janela Salvar (💾).**
- A janela quase ocupa a tela toda.
- **📄 Arquivo do planejamento:** as alterações *Não salvas* de **todos os dias** (qualquer que seja o dia selecionado em outro lugar): uma seção por dia (clique no título para fechar ou abrir; os balões contam cada tipo de alteração), **uma linha por pedido** com as suas alterações na ordem em que foram feitas e onde o pedido está **agora**. Clique em um título (Pedido, Cliente, Alterações, Agora) para ordenar; clique de novo para inverter. 💾 **Salvar** ou **Salvar como…** salvam de imediato.
- **📸 Instantâneos:** escolha os dias na caixa de dias (clique em um dia ou em um número de semana; Todos / Nenhum; sempre vários dias). Todos vêm selecionados no início. Não é possível criar um instantâneo enquanto a luz estiver amarela: salve primeiro o arquivo do planejamento.
- **Salvar como** abre a janela *Salvar arquivo* do navegador: escolha qualquer lugar (inclusive a Área de Trabalho, para enviar o arquivo por e-mail) e, se quiser, outro nome de arquivo. É só uma **cópia**: o plano não é salvo no repositório por ela (a luz continua amarela até você pressionar 💾 Salvar).
- **Janela de conflito** (Carregar): uma linha por conflito com Cliente (Ship To), Pedido, O que difere, e as três escolhas **A · Meu plano**, **B · Plano mais recente**, **C · Dados originais**, cada uma mostrando só o que difere.
- Antes de salvar, o HUB olha o repositório de novo: se alguém salvou um plano há pouco, você recebe a janela vermelha + amarela em vez de sobrescrever em silêncio.
- **Janela vermelha + amarela:** **Voltar** (continuar trabalhando) · **Comparar** (carregar o plano mais recente com as suas alterações por cima; decida cada conflito) · **Trocar o plano** (clique duas vezes: as suas alterações são descartadas e Planos salvos abre) · **Salvar** (o seu plano é salvo na hora, marcado como *precisa de revisão*).

**Controle de recolhimentos.** Um cliente com vários recolhimentos é uma linha só: quantos, as situações deles, o valor total, baias, dias, maior tentativa, primeira / última vez vista e a última observação. **› detalhes** mostra a linha completa de cada pedido abaixo dela. Suas caixas **não concluído** / **concluído** atuam em todos os recolhimentos planejados do cliente.

**POD (revisão 2).** Todo pedido tem a sua própria caixa de observação. **›** ao lado de um pedido abre os seus produtos logo abaixo dele; **› todas as linhas** abaixo do cliente os abre para todos os seus pedidos. Os valores aparecem com €.

**Depois de Comparar.** Quando o plano mais recente é carregado com as suas alterações por cima, um balão no canto superior direito diz *Alterações não salvas* (5 s, depois some): clique nele para vê-las no Resumo.

**Janelas.** Cada janela tem um tamanho fixo para o que mostra (perguntas pequenas, formulários médios, tabelas largas, Salvar e Arquivos em tela cheia).

**Ambiente (Dev).** Clique na etiqueta MAIN / TESTS para trocar de imediato (o planejador é limpo e Planos salvos do outro ambiente abre). Com alterações não salvas, você é perguntado antes.

## 29. v0.13.19.1: números de semana e a virada do ano

**Semana 1 do ano (Dev e Master).** **Opções › 📅 Números de semana**: para cada ano, escolha a segunda-feira em que a semana 1 começa, depois **Salvar números de semana**.
- As duas escolhas são a semana com 1º de janeiro e a semana seguinte. Para 2027: **Seg 28/12/2026** ou **Seg 04/01/2027**. A marcada como *(padrão)* é usada quando nada é escolhido.
- Fica salvo no arquivo da empresa, para todos. Os outros o veem na próxima vez que abrirem o HUB.
- Todo número de semana segue essa escolha, também as últimas semanas do ano anterior: com 28/12/2026 como semana 1 de 2027, 2026 termina na semana 52.
- Arquivos novos são salvos na pasta `week_XX` do novo número. Arquivos já salvos ficam onde estão: os da `week_53` aparecem em **Semana 1** em Arquivos.
- Todos devem usar a v0.13.19.1 ou uma versão posterior antes de ela ser alterada: uma versão mais antiga mantém os números padrão e remove a configuração quando salva o arquivo da empresa.

**Luz vermelha.** A verificação de um plano mais recente agora também funciona nas semanas em torno de 1º de janeiro.

---

## 30. v0.13.20: anos, arquivos próprios, janela Salvar, desfazer

**Pastas**
```
pasta da empresa/
  MASTER_DATA/
  POD/          um histórico, sem mês nem ano
  UPLIFTS/      um histórico, sem mês nem ano
  CUSTOMERS/    edições de clientes feitas no HUB (a planilha mestra nunca é alterada)
  PLANS/2026/week_52/   PLANS/2027/week_01/
  REPORTS/2027/week_01/
  CHECK_SHEETS/JDE/2027/week_01/
```
- O ano é o ano da **semana** (Opções › Números de semana): com a semana 1 de 2027 começando em 28/12/2026, um plano de 29/12/2026 é salvo em `PLANS/2027/week_01`.
- Pastas de semana sem ano continuam sendo lidas. Para organizar, mova-as para `2026` à mão, uma vez, quando **todos** tiverem esta versão. Quando 28/12/2026 for a semana 1 de 2027, a `week_53` pode ir para `2026` como está.
- Todos mudam para esta versão no mesmo dia. Uma versão mais antiga não vê as pastas de ano, nem POD, UPLIFTS ou CUSTOMERS.

**Salvar (💾).** Uma seção para cada parte com alterações: Planejamento, Recolhimento, Relatório de POD, Clientes.
- Todas vêm marcadas. Desmarque uma parte para deixá-la para depois: ela continua não salva e a luz continua amarela.
- Uma linha por pedido: Pedido, Dia, Cliente, Carga + Baia (**antes** destas alterações), depois as suas alterações em blocos, da esquerda para a direita. O bloco de borda forte é a última alteração: onde o pedido está agora.
- Um bloco mostra o tipo, de → para, e abaixo a observação, o usuário e a hora. Um adiamento conta em *Adiados para fora* e *Adiados para cá*.
- Clique em um título para ordenar, em um tipo em *Mostrar somente* para ver os pedidos com aquele tipo de alteração, e em uma seção para fechá-la.
- *Também salvos* conta os relatórios carregados e as alterações de Recursos: eles não têm linha.
- Em Recolhimento, POD e Clientes, o que um relatório alterou é uma linha no topo da seção. **Ver alterações no POD ›** abre a tela em **Não salvas**, com uma coluna *Alterações*.
- O primeiro salvamento depois de uma versão mais antiga diz *Primeiro salvamento na sua própria pasta* para POD, Recolhimento e Clientes.

**Alguém salvou antes de você.** Uma janela mostra primeiro as alterações dele.
- Pedidos diferentes: **Juntar e salvar** mantém as dele e as suas.
- O mesmo pedido alterado pelos dois: escolha **Meu** ou **Deles** na linha dele.
- **Cancelar** não salva nada. **Salvar o meu, precisa de revisão** (só planejamento) salva o seu plano como está, com a etiqueta.

**Desfazer e refazer.** ↶ ↷ ao lado de 💾, ou **Ctrl+Z** / **Ctrl+Y**.
- As últimas 15 ações, nunca antes do último salvamento **daquela parte**: se você salvar só o Planejamento, as alterações de POD e Recolhimento ainda podem ser desfeitas.
- Em POD e Recolhimento › **Não salvas**, ↶ Desfazer em uma linha desfaz só a última alteração daquele pedido.
- Passe o mouse sobre ↶ para ler o que ele vai desfazer.
- Carregar um relatório volta um passo; o arquivo Excel continua em REPORTS.
- As opções (cores, grupos, painéis) valem para a empresa inteira: desfazer grava o arquivo da empresa de novo. Se alguém alterou as opções depois de você, nada é desfeito e uma mensagem diz isso.
- Em uma caixa de texto, Ctrl+Z só desfaz o texto.
- Não é possível: carregar um novo **cadastro de clientes** (a página começa de novo depois disso).

**Avisos da luz.** Amarela por 5 minutos: um aviso pede para salvar, e volta 5 minutos depois de você fechá-lo (✕) se ainda houver algo não salvo. Vermelha: há um plano mais recente no repositório.

**Motivos.** A caixa de Mover, Adiar e Alocar começa com `--` e não é obrigatória. Por enquanto, um motivo só aparece em listas com uma coluna *Motivo*.

**Um plano para cada mês.** Abrir ou enviar o primeiro dia de um novo mês pergunta *Iniciar o plano de janeiro?*
- **Iniciar:** o plano em que você está é salvo, depois um novo começa com os dias do mês e os pedidos adiados para ele.
- **Não, manter este plano:** o dia abre no mesmo plano. Não é perguntado de novo para aquele mês.
- Um envio com dias dos dois meses: os dias do mês antigo vão para o plano antigo, os outros para o novo.
- POD, Recolhimento e dados de clientes continuam como estão.

**Instantâneos.** Nada vem marcado no início. **Planejamentos** (nenhum dia vem selecionado no início: escolha os dias; Resumo e Recursos vão junto), **Recolhimento**, **Relatório de POD**. Recolhimento e POD são levados como você os vê nas suas telas: confira a linha abaixo do nome para a lista e o número de filtros.

**Renomear a pasta da empresa** (por exemplo `Route_Planning` → `HUB`), em um momento tranquilo:
1. Todos salvam e fecham o HUB.
2. Na pasta **antiga**, um Dev ou Master abre Opções › Configuração de usuários e altera o caminho de **cada** usuário para que termine no novo nome. A partir daí a pasta antiga não deixa mais ninguém entrar, então nenhum trabalho é salvo ali por engano.
3. Copie a pasta inteira ao lado da antiga, com o novo nome. Compartilhe e sincronize em todos os computadores.
4. Na pasta antiga, substitua o aplicativo por [`hub-moved.html`](hub-moved.html), **renomeado para o nome do arquivo do aplicativo** (`Route Planner.html`). Ele abre o arquivo de mesmo nome na pasta `HUB` ao lado dela. Para outro nome, altere `NEW_FOLDER` na página.
5. Cada usuário abre o favorito antigo, clica no botão, pressiona **Ctrl+D** para salvar o novo favorito, e escolhe a nova pasta quando o HUB pedir.
