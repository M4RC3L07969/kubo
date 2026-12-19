# kubo

**Português** · [English](README.en.md)

[![CI](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml/badge.svg)](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml)

**Use online: https://m4rc3l07969.github.io/kubo/**

Timer de cubo mágico no estilo do [csTimer](https://cstimer.net/), feito em React.
Gera embaralhamentos do mesmo tipo usado em competições oficiais, cronometra a
inspeção com as regras da WCA e calcula as médias que todo cubista acompanha.

Modalidades: **2x2 a 7x7, Pyraminx, Skewb, FTO, Megaminx, Square-1, Clock, 3x3 OH, 3BLD, 4BLD e 5BLD**.
O FTO passa a ser oficial na WCA em 2 de janeiro de 2027, e o Clock deixa de ser depois do Mundial de julho de 2027 (ele continua no kubo).

## O que ele faz

- **Embaralhamentos oficiais** no mesmo padrão da WCA, com botões de anterior/próximo.
- **Modalidades às cegas** começam com a inspeção desligada, como na regra.
- **Treinos de 3x3 (não oficiais):** PLL, OLL, último layer, cross pronta (F2L + último layer) e último par + último layer. Cada um tem os próprios recordes e começa sem inspeção.
- **Desenho do embaralhamento:** uma imagem pequena, com as faces abertas, de como o quebra-cabeça fica depois do embaralhamento, para conferir se você aplicou certo. Clique para ampliar; dá para esconder em Opções.
- **Inspeção de 15 s** com as regras da WCA, que pode ser desligada para treinar às cegas (BLD).
- **Segurar para começar:** a barra de espaço precisa ficar pressionada por 0,3 s antes de soltar, para começar o tempo. Para começar a inspeção basta segurar 0,1 s, só para evitar toque sem querer. Dá para aumentar para 0,55 s (como o Stackmat) ou 1 s em **Opções → Segurar para começar**.
- **Cancelar a inspeção:** durante a inspeção aparece o botão **Cancelar inspeção** (ou use Esc); nada é registrado.
- **Médias:** mo3, ao5, ao12 e, conforme a sessão cresce, ao50 (50+ tempos), ao100 (100+) e ao1000 (1000+).
- **Ver a média por dentro:** clique em qualquer número do quadro "atual / melhor" para ver os tempos daquela média, com os descartados entre parênteses e o embaralhamento de cada um. O botão **Copiar** gera um texto pronto para mandar.
- **Desvio padrão (σ):** o quanto seus tempos variam. Quanto menor, mais constante.
- **Gráfico:** botão **Gráfico** no quadro de estatísticas. A aba **Evolução** mostra cada tempo (recordes em vermelho) e as linhas do ao5, ao12 e ao100; a aba **Distribuição** mostra quantos tempos caíram em cada faixa e quantos ficaram abaixo de cada marca. Dá para ver os últimos 100, os últimos 1000 ou todos.
- **Recordes em vermelho:** todo tempo ou média que foi recorde quando aconteceu fica vermelho na lista, e dá para ver a evolução.
- **Penalidades:** marcar +2 ou DNF e apagar tempos.
- **Sessões:** cada sessão tem o próprio cubo, a inspeção ligada ou desligada, e os próprios tempos e recordes.
- **Backup:** os dados ficam salvos no navegador, com exportação e importação em `.json`.
- **Login com Google (opcional):** sincroniza seus tempos entre PC e celular. Sem login, tudo continua funcionando só no navegador.
- **Importar do csTimer:** traz suas sessões de todas as modalidades acima com tempos, penalidades, embaralhamentos e datas.
- **Aparência:** tema claro, escuro ou igual ao sistema. Funciona no celular: tocar no cronômetro faz o papel da barra de espaço.
- **Aprender:** duas trilhas, **Primeiros passos** e **CFOP**, com uma página inicial que mostra as lições de cada uma e quantos casos do CFOP você já sabe. Toda lição tem botão para abrir o timer. Lições com cubo 3D animado: segurar o cubo (cores e posição padrão), notação (R, U, F, ', 2, Rw, M/E/S, x/y/z), como embaralhar passo a passo, o **método iniciante** em 7 passos (cada caso de exemplo e cada regra do texto são conferidos por testes num cubo virtual) e como usar o timer.
- **Algoritmos (trilha CFOP):** F2L (41 casos), OLL e PLL em 2 etapas (10 e 6) e OLL e PLL completas (57 e 21), VHLS (32) e COLL (40), cada caso com desenho, cubo 3D animado, alternativas e botão de copiar. Os testes conferem no cubo virtual que cada algoritmo resolve o caso com o nome dele, que nenhum caso se repete e que cada conjunto cobre todos os casos.
- **Seu progresso:** marque cada caso como *não sei*, *aprendendo* ou *sei*, escolha a alternativa que você usa ou cole o seu algoritmo (o kubo confere no cubo virtual se ele resolve o caso) e filtre a lição pelo nível. Salvo no navegador e, com login, na sua conta.
- **Treino por casos:** nos treinos de PLL, OLL, VHLS e COLL, sorteie todos os casos, só os que você está aprendendo ou os que escolher um por um.
- **Timer físico:** em **Opções → Entrada do tempo** dá para trocar o timer do kubo por:
  - **Digitar o tempo** feito no seu timer (`12.34`, `1:02.34`, `1234` vira 12.34, `12.34+` para +2, `DNF`);
  - **Timer com fio** (Stackmat, QiYi, YJ e outros com saída de áudio), ligado com um cabo P2 na entrada de microfone; o kubo lê o sinal do timer pelo som, só no navegador;
  - **GAN (Bluetooth)**, como o GAN Smart Timer e o GAN Halo, no Chrome ou no Edge (computador ou Android).
  Nos dois últimos, a inspeção e o "segurar para começar" ficam com o timer físico; o kubo só recebe o tempo final.
- **Português e inglês:** abre em português se o navegador estiver em qualquer variação de português, e em inglês nos outros casos. Dá para escolher em **Opções → Idioma**.

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 20.19 ou mais novo.

```powershell
npm install
npm run dev
```

Depois abra http://localhost:5173. A porta é fixa de propósito: o navegador
guarda os tempos por endereço, então mudar de porta faria os tempos "sumirem"
(eles continuariam salvos, só que no endereço antigo). Se a 5173 estiver
ocupada, o Vite avisa em vez de trocar de porta sozinho.

Pelo mesmo motivo, os tempos do `localhost` e os do site online ficam
separados. Para levar de um para o outro, use **Exportar/Importar JSON**.

Outros comandos:

| Comando            | Para quê                                                    |
| ------------------ | ----------------------------------------------------------- |
| `npm test`         | testes das regras (médias, inspeção, dados, csTimer)        |
| `npm run test:e2e` | testes E2E: um navegador de verdade usa o kubo como você     |
| `npm run build`    | gera a versão final em `dist/`                               |
| `npm run preview`  | abre a versão final em http://localhost:4173/kubo/           |
| `npm run lint`     | procura problemas no código                                  |

Na primeira vez que rodar os testes E2E, instale o navegador do Playwright:
`npx playwright install chromium`.

## Como usar

| Ação                          | Como                                                             |
| ----------------------------- | ---------------------------------------------------------------- |
| Começar (sem inspeção)        | segure espaço até o número ficar **verde** e solte               |
| Começar (com inspeção)        | aperte e solte espaço para iniciar a inspeção (precisa segurar 0,1 s, para evitar toque sem querer); depois segure até ficar verde e solte |
| Parar                         | qualquer tecla                                                   |
| Cancelar antes de começar     | Esc, ou o botão **Cancelar inspeção** durante a inspeção         |
| Esc durante a resolução       | para e registra **DNF** (igual ao csTimer)                       |
| Mudar penalidade ou apagar    | botões embaixo do tempo, ou clique no tempo na lista             |

Cores do cronômetro (as mesmas do csTimer):

- **vermelho**: segurando, ainda não pode soltar;
- **amarelo**: segurando durante a inspeção;
- **verde**: pode soltar.

## Regras usadas

### Inspeção (Regulamento da WCA, artigo A3)

| Tempo de inspeção ao começar | Resultado         |
| ---------------------------- | ----------------- |
| menos de 15 s                | sem penalidade    |
| de 15 s até antes de 17 s    | **+2** no tempo   |
| 17 s ou mais                 | **DNF**           |

Nos casos exatos (15,00 s e 17,00 s), vale a penalidade maior, como manda o
regulamento desde 2024. Há avisos aos **8 s** e aos **12 s**, por voz ou bipe
(você escolhe nas opções).

### Médias

- **mo3**: média simples dos últimos 3. Um DNF já faz a média virar DNF.
- **ao5 / ao12**: tira o melhor e o pior tempo e faz a média do resto.
- **ao50 / ao100 / ao1000**: tiram 5% de cada lado, arredondado para cima, como no csTimer (3, 5 e 50 tempos de cada lado).
- **σ (desvio padrão)**: calculado sobre os tempos válidos da sessão (sem DNF). Na janela de uma média, só sobre os tempos que contam.
- Um DNF conta como o pior tempo. Se houver mais DNFs do que tempos descartados, a média vira DNF.
- O tempo simples é cortado nos centésimos (12,349 → 12,34). As médias são arredondadas nos centésimos, como faz a WCA.

## De onde vêm os embaralhamentos

Não existe um banco de embaralhamentos prontos: eles são **gerados na hora**.

Em competições oficiais, a WCA exige o programa dela, o
[TNoodle](https://www.worldcubeassociation.org/regulations/scrambles/). Ele usa
o método de **estado aleatório**:

1. sorteia uma posição qualquer do cubo, todas com a mesma chance;
2. calcula uma sequência de movimentos que leva até ela.

Isso é mais justo que aplicar movimentos aleatórios, que deixam umas posições
mais prováveis que outras. Nos cubos grandes (5x5 a 7x7, 5BLD) e no Megaminx,
calcular isso seria pesado demais, então a própria WCA usa movimentos
aleatórios em quantidade suficiente para misturar bem.

O kubo usa o [cubing.js](https://js.cubing.net/cubing/scramble/), mantido pela
mesma comunidade que mantém o TNoodle, e segue o mesmo método da WCA em cada
modalidade:

| Método              | Modalidades                                                  |
| ------------------- | ------------------------------------------------------------ |
| estado aleatório    | 2x2, 3x3, 4x4, Pyraminx, Skewb, FTO, Square-1, Clock, OH, 3BLD, 4BLD |
| movimentos aleatórios | 5x5, 6x6, 7x7, 5BLD, Megaminx                              |

Nas modalidades às cegas, o embaralhamento termina com movimentos que giram o
cubo inteiro (como `Rw` e `Uw`), para a orientação também ser sorteada.
Pela regra, só o TNoodle vale numa competição, mas os embaralhamentos daqui são
do mesmo tipo.

### Treinos de 3x3

Os treinos não valem para competição. Como no csTimer, o kubo sorteia um estado
do cubo em que só a parte do treino está fora do lugar (por exemplo, no PLL só
as peças da última camada trocam de lugar, sem girar), com todos os casos com a
mesma chance, e o cubing.js calcula uma sequência que leva até ele. Assim os
casos não saem de uma lista fixa de algoritmos.

| Treino        | O que fica embaralhado                                       |
| ------------- | ------------------------------------------------------------ |
| PLL           | peças da última camada trocam de lugar                       |
| OLL           | peças da última camada giram (e a camada pode estar girada)  |
| Último layer  | a última camada inteira                                      |
| Cross pronta  | tudo menos a cruz                                            |
| Último par    | a última camada e o par da frente-direita                    |

Por padrão a cruz é **branca**: você embaralha com o branco em cima, como
sempre, e depois vira o cubo para resolver com a cruz embaixo. Quem faz cruz
amarela troca isso em **Opções → Cruz nos treinos de 3x3**.

Os cálculos rodam em segundo plano, numa thread separada (Web Worker), e o
próximo embaralhamento já fica pronto enquanto você resolve o atual. O primeiro
do 4x4 e do 4BLD pode levar alguns segundos.

## Onde ficam os dados

Tudo fica no `localStorage` do navegador, que guarda os dados em formato JSON
(chave `kubo:data:v1`).

- Sem login, os dados ficam **só neste navegador, neste computador**. Se você limpar os dados do site, eles somem, então exporte de vez em quando em **Opções → Exportar JSON** (ou entre com o Google).
- **Importar JSON** substitui tudo o que está salvo (o app pede confirmação antes).
- Se o conteúdo salvo estiver corrompido, o app começa do zero e guarda uma cópia do conteúdo estragado numa chave de reserva.

Formato do arquivo (resumido):

```json
{
  "version": 1,
  "settings": { "language": "auto", "inspectionDirection": "up", "inspectionAlert": "voice", "runningDisplay": "tenths", "theme": "system" },
  "currentSessionId": "…",
  "sessions": [
    {
      "id": "…",
      "name": "Sessão 1",
      "event": "333",
      "inspection": true,
      "solves": [
        { "id": "…", "ms": 12345, "penalty": "none", "scramble": "R U R' …", "event": "333", "date": "2026-12-08T19:00:00.000Z", "inspectionMs": 9876 }
      ]
    }
  ]
}
```

`ms` é o tempo bruto, sem penalidade. `penalty` pode ser `none`, `+2` ou `dnf`.

### Importar do csTimer

No csTimer: **Exportar → Exportar para arquivo**. No kubo: **Opções → Importar do csTimer**.

- Cada sessão de uma modalidade que o kubo tem vira uma sessão nova (o nome ganha "(csTimer)"); nada do que já existe é apagado.
- Sessões de BLD (3BLD, 4BLD e 5BLD) e de treinos (PLL, OLL etc.) entram com a inspeção desligada.
- Modalidades que o kubo não tem (FMC, "2-gen" etc.) ficam de fora, e a prévia mostra quais foram.
- Importar o mesmo arquivo de novo não duplica nada: sessões já importadas são reconhecidas e puladas.
- O csTimer não guarda quanto durou a inspeção, então esse dado fica vazio nos tempos importados.

## Login e sincronização (Supabase)

Com **Entrar com Google**, os tempos também vão para um banco PostgreSQL no
[Supabase](https://supabase.com/) e aparecem iguais em todo aparelho em que
você entrar.

**Como funciona**

- O kubo continua salvando tudo no navegador primeiro. A nuvem recebe as alterações logo depois (e a cada minuto, ao voltar para a aba e quando a internet volta). Sem internet, nada se perde: vai quando a conexão voltar.
- Na primeira vez que você entra, os tempos que já estavam no navegador sobem para a sua conta.
- Se o mesmo tempo for alterado em dois aparelhos ao mesmo tempo, a alteração que chegar por último à nuvem vale. Apagar sempre vence.
- Ao **sair**, os tempos que já estão na nuvem saem do aparelho (continuam na conta). O que ainda não foi enviado fica.

**Segurança**

- O site só tem a chave **pública** do Supabase (em `.env.production`). Ela foi feita para ser pública: sozinha, não dá acesso a nada. A chave **secreta** não é usada em lugar nenhum.
- Quem protege os dados são as regras do próprio banco (RLS, segurança por linha), em [`supabase/migrations`](supabase/migrations):
  - cada linha tem dono, preenchido pelo banco a partir do login (o navegador não escolhe);
  - cada pessoa só lê, cria e altera as próprias sessões e tempos;
  - ninguém apaga de verdade pelo app (apagar marca `deleted`), e ninguém troca o dono de uma linha;
  - visitante sem login não acessa nada (só a função `kubo_ping`, que não lê nem grava dados);
  - o banco recusa valores inválidos (penalidade, tempo negativo, embaralhamento gigante, código de modalidade fora do formato) e limita cada conta a 200 sessões e 100.000 tempos.
- [`supabase/tests/seguranca.sql`](supabase/tests/seguranca.sql) é um **teste de invasão**: duas contas de mentira, Ana e Beto, tentam ler, criar, alterar e apagar os dados uma da outra, e um visitante tenta acessar sem login. Ele roda no CI contra um Supabase local, e o site só é publicado se passar.
- O login aceita só Google e só volta para `localhost:5173` e para o site publicado.

**Plano grátis do Supabase**

O Supabase pausa projetos grátis depois de 7 dias com pouco uso. A tarefa
[`manter-banco-acordado.yml`](.github/workflows/manter-banco-acordado.yml)
chama o banco a cada 3 dias para isso não acontecer. Se pausar mesmo assim,
basta abrir o projeto no painel do Supabase e clicar em **Resume project**;
os dados não se perdem. (O GitHub desliga tarefas agendadas de repositórios
sem nenhum commit por 60 dias, mas avisa por e-mail antes.)

**Mudanças no banco**

Toda mudança vira um arquivo novo em `supabase/migrations/` e precisa passar
pelo teste de invasão. Para rodar o teste localmente, com o
[Supabase CLI](https://supabase.com/docs/guides/local-development) e o Docker:

```powershell
npx supabase db start
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/seguranca.sql
```

## Testes e publicação

A cada envio para o GitHub, o workflow [`ci.yml`](.github/workflows/ci.yml) roda:

1. lint;
2. testes das regras (Vitest), incluindo a sincronização;
3. build;
4. teste de invasão do banco (Supabase local);
5. testes E2E (Playwright) na versão final. O relógio da página é controlado pelo teste, então dá para conferir exatamente: soltar a barra antes de 0,3 s não inicia, inspeção de 15,5 s vira +2, de 17,2 s vira DNF, avisos aos 8 s e 12 s, recordes em vermelho, importação do csTimer, backup e o idioma certo para cada navegador.

Se tudo passar na branch `main`, o site é publicado sozinho no GitHub Pages.

## Estrutura do projeto

```
src/
  App.jsx                 casca do app: dados, opções e qual página mostrar
  pages/                  páginas (timer, aprender e as lições)
  components/             partes da tela (mostrador, lista, janelas)
    ui/                   componentes do shadcn/ui
  hooks/                  estado: cronômetro, embaralhamentos, dados, tema, idioma
  i18n/                   tradução (pt-BR e en-US, com i18next)
  lib/
    timer-machine.js      fases do cronômetro (segurar, inspeção, resolução)
    inspection.js         regras da inspeção
    stats.js              médias, recordes, desvio padrão e distribuição
    chart-scale.js        escalas e marcações dos gráficos
    share.js              texto de uma média para copiar
    time.js               formatação de tempos e penalidades
    scramble.js           embaralhamentos (cubing.js)
    training.js           embaralhamentos dos treinos de 3x3
    beginner.js           passos e exemplos do método iniciante
    storage.js            salvar, carregar, exportar e importar
    cstimer-import.js     leitura do arquivo exportado pelo csTimer
    alerts.js             voz e bipe dos 8 s e 12 s
    supabase.js           conexão com o Supabase e login com Google
    sync.js               regras da sincronização (o que enviar, como juntar)
    sync-remote.js        envio e busca no Supabase
supabase/
  migrations/             estrutura do banco e regras de segurança (SQL)
  tests/seguranca.sql     teste de invasão (Ana × Beto × visitante)
e2e/                      testes E2E (Playwright) e arquivos de exemplo
.github/                  workflows (testes/publicação, banco acordado)
```

As regras ficam em `src/lib/`, separadas da tela, e têm testes (`*.test.js`).

## Tecnologias

- [React](https://react.dev/) 19 com [Vite](https://vite.dev/), em JavaScript
- [Tailwind CSS](https://tailwindcss.com/) 4 e [shadcn/ui](https://ui.shadcn.com/) (componentes em `src/components/ui`; para adicionar outros, use `npx shadcn@latest add <nome>`)
- [cubing.js](https://js.cubing.net/cubing/) para os embaralhamentos e os desenhos
- [i18next](https://www.i18next.com/) com [react-i18next](https://react.i18next.com/) para o português e o inglês
- [Supabase](https://supabase.com/) (PostgreSQL + login com Google) para a sincronização
- [Vitest](https://vitest.dev/) para os testes das regras e [Playwright](https://playwright.dev/) para os testes E2E

## Licença

[MIT](LICENSE).

O cubing.js tem licença própria (MPL-2.0 ou GPL-3.0, à escolha) e entra só
como dependência, instalada pelo `npm install`, sem nenhum arquivo dele
copiado para este repositório.
