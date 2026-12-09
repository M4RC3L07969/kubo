# kubo

[![CI](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml/badge.svg)](https://github.com/M4RC3L07969/kubo/actions/workflows/ci.yml)

**Use online: https://m4rc3l07969.github.io/kubo/**

Timer de cubo mágico no estilo do [csTimer](https://cstimer.net/), feito em React.
Gera embaralhamentos do mesmo tipo usado em competições oficiais, cronometra a
inspeção com as regras da WCA e calcula as médias que todo cubista acompanha.

Cubos: **2x2, 3x3 e 4x4**.

## O que ele faz

- **Embaralhamentos oficiais** de estado aleatório, com botões de anterior/próximo.
- **Inspeção de 15 s** com as regras da WCA, que pode ser desligada para treinar às cegas (BLD).
- **Segurar para começar:** a barra de espaço precisa ficar pressionada por 0,3 s.
- **Médias:** mo3, ao5, ao12 e, a partir de 100 tempos na sessão, ao100.
- **Recordes em vermelho:** todo tempo ou média que foi recorde quando aconteceu fica vermelho na lista, e dá para ver a evolução.
- **Penalidades:** marcar +2 ou DNF e apagar tempos.
- **Sessões:** cada sessão tem o próprio cubo, a inspeção ligada ou desligada, e os próprios tempos e recordes.
- **Backup:** os dados ficam salvos no navegador, com exportação e importação em `.json`.
- **Importar do csTimer:** traz suas sessões de 2x2, 3x3 e 4x4 com tempos, penalidades, embaralhamentos e datas.
- **Aparência:** tema claro, escuro ou igual ao sistema. Funciona no celular: tocar no cronômetro faz o papel da barra de espaço.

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
| Começar (com inspeção)        | aperte espaço uma vez para iniciar a inspeção, depois segure até ficar verde e solte |
| Parar                         | qualquer tecla                                                   |
| Cancelar antes de começar     | Esc                                                              |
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
- **ao100**: tira os 5 melhores e os 5 piores (5% de cada lado, como no csTimer).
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
mais prováveis que outras.

O kubo usa o [cubing.js](https://js.cubing.net/cubing/scramble/), mantido pela
mesma comunidade que mantém o TNoodle. Ele gera embaralhamentos de estado
aleatório para 2x2, 3x3 e 4x4. Pela regra, só o TNoodle vale numa competição,
mas os embaralhamentos daqui são do mesmo tipo.

Os cálculos rodam em segundo plano, numa thread separada (Web Worker), e o
próximo embaralhamento já fica pronto enquanto você resolve o atual. O primeiro
do 4x4 pode levar alguns segundos.

## Onde ficam os dados

Tudo fica no `localStorage` do navegador, que guarda os dados em formato JSON
(chave `kubo:data:v1`).

- Os dados ficam **neste navegador, neste computador**. Se você limpar os dados do site, eles somem, então exporte de vez em quando em **Opções → Exportar JSON**.
- **Importar JSON** substitui tudo o que está salvo (o app pede confirmação antes).
- Se o conteúdo salvo estiver corrompido, o app começa do zero e guarda uma cópia do conteúdo estragado numa chave de reserva.

Formato do arquivo (resumido):

```json
{
  "version": 1,
  "settings": { "inspectionDirection": "up", "inspectionAlert": "voice", "runningDisplay": "tenths", "theme": "system" },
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

- Cada sessão de 2x2, 3x3 ou 4x4 vira uma sessão nova (o nome ganha "(csTimer)"); nada do que já existe é apagado.
- Sessões de outros cubos e de treinos (Square-1, "2-gen" etc.) ficam de fora, e o kubo mostra quais foram.
- Sessões de BLD (3x3 e 4x4 às cegas) entram com a inspeção desligada.
- Importar o mesmo arquivo de novo não duplica nada: sessões já importadas são reconhecidas e puladas.
- O csTimer não guarda quanto durou a inspeção, então esse dado fica vazio nos tempos importados.

## Testes e publicação

A cada envio para o GitHub, o workflow [`ci.yml`](.github/workflows/ci.yml) roda:

1. lint;
2. testes das regras (Vitest);
3. build;
4. testes E2E (Playwright) na versão final. O relógio da página é controlado pelo teste, então dá para conferir exatamente: soltar a barra antes de 0,3 s não inicia, inspeção de 15,5 s vira +2, de 17,2 s vira DNF, avisos aos 8 s e 12 s, recordes em vermelho, importação do csTimer e backup.

Se tudo passar na branch `main`, o site é publicado sozinho no GitHub Pages.

## Estrutura do projeto

```
src/
  App.jsx                 tela principal
  components/             partes da tela (mostrador, lista, janelas)
    ui/                   componentes do shadcn/ui
  hooks/                  estado: cronômetro, embaralhamentos, dados, tema
  lib/
    timer-machine.js      fases do cronômetro (segurar, inspeção, resolução)
    inspection.js         regras da inspeção
    stats.js              médias e recordes
    time.js               formatação de tempos e penalidades
    scramble.js           embaralhamentos (cubing.js)
    storage.js            salvar, carregar, exportar e importar
    cstimer-import.js     leitura do arquivo exportado pelo csTimer
    alerts.js             voz e bipe dos 8 s e 12 s
e2e/                      testes E2E (Playwright) e arquivos de exemplo
.github/                  workflow de testes/publicação e Dependabot
```

As regras ficam em `src/lib/`, separadas da tela, e têm testes (`*.test.js`).

## Tecnologias

- [React](https://react.dev/) 19 com [Vite](https://vite.dev/), em JavaScript
- [Tailwind CSS](https://tailwindcss.com/) 4 e [shadcn/ui](https://ui.shadcn.com/) (componentes em `src/components/ui`; para adicionar outros, use `npx shadcn@latest add <nome>`)
- [cubing.js](https://js.cubing.net/cubing/) para os embaralhamentos
- [Vitest](https://vitest.dev/) para os testes das regras e [Playwright](https://playwright.dev/) para os testes E2E

## Licença

[MIT](LICENSE).

O cubing.js tem licença própria (MPL-2.0 ou GPL-3.0, à escolha) e entra só
como dependência, instalada pelo `npm install`, sem nenhum arquivo dele
copiado para este repositório.
