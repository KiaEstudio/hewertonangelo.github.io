# Hewerton Angelo · Dados, código e operação

[Ver portfólio](https://kiaestudio.github.io/hewertonangelo.github.io/) · [LinkedIn](https://www.linkedin.com/in/hewertonangelo/)

Portfólio estático em HTML, CSS e JavaScript, com dez estudos de caso em analytics, logística, manutenção e automação. Quatro deles oferecem demonstrações interativas. O Mapa Vivo de Perdas 3D apresenta um protótipo navegável com dados fictícios; o estudo Loss Intelligence é alimentado por um **pipeline Python real**, executado sobre uma base **100% sintética**.

| Estudo | O que está disponível |
| --- | --- |
| Mapa Vivo de Perdas 3D | [Estudo de caso](projetos/mapa-vivo.html), [demonstração interativa](https://kiaestudio.github.io/mapa-vivo-de-perdas-3d/) e [código do protótipo](https://github.com/KiaEstudio/mapa-vivo-de-perdas-3d). |
| Loss Intelligence | [Dashboard interativo](projetos/perdas.html), [pipeline Python](analysis/build_demo.py), [consulta SQL de exemplo](analysis/loss_metrics.sql). |
| Planejamento em 52 semanas | [Calendário interativo](projetos/manutencao.html) com periodicidades mensais, bimestrais, trimestrais, semestrais e anuais. |
| Action Planner | [Quadro Kanban](projetos/acoes.html) com filtros e estados locais. |
| Monitoramento de alto valor | Visão no dashboard de perdas com percentil 90 calculado apenas na amostra fictícia. |
| Indicadores de manutenção | Estudo descritivo sobre WIP e acompanhamento gerencial. |
| Requisições digitais | Estudo descritivo de digitalização do fluxo de materiais e EPIs. |
| Recebimento single x massivo | Estudo descritivo com camadas gerenciais, operação e priorização por aging. |
| Acuracidade de inventário | Estudo descritivo de investigação de divergências e controles de estoque. |
| Catálogo visual de peças | Estudo descritivo de busca visual, disponibilidade e requisição. |

## Pipeline de dados

`analysis/build_demo.py` gera eventos de rastreamento fictícios de forma determinística, consolida o **último evento por `shipment_id`**, calcula volumes e perdas, compara unidades dentro do mesmo cluster, obtém uma projeção linear ilustrativa para um mês parcial e grava `assets/data/loss-analytics.json`. O navegador lê esse JSON para construir o painel. Há validações para garantir que as somas por etapa, unidade e cluster coincidam com os totais do mês.

```bash
python3 -m pip install -r analysis/requirements.txt
python3 analysis/build_demo.py --check
python3 -m unittest discover -s analysis -p 'test_*.py'
python3 -m http.server 8000
```

Abra `http://localhost:8000/` depois de iniciar o servidor. Para regenerar o JSON após mudar o script, execute `python3 analysis/build_demo.py` sem `--check`. A consulta `analysis/loss_metrics.sql` é um exemplo **independente e executável no BigQuery** sobre linhas inventadas; o dashboard público recebe seus dados do Python, não dessa consulta.

## Interface

- Direção editorial escura, tipografia de grande escala, perspectiva, brilho cônico e parallax discreto em elementos decorativos, inspirada na referência visual fornecida.
- Destaque com prévia do Mapa Vivo de Perdas 3D e estudo de caso próprio com acesso ao protótipo público.
- Galeria filtrável, navegação rápida por `Ctrl/⌘ + K` e estudos de caso em modal.
- SVG de dados gerado no navegador, conteúdo responsivo e suporte a `prefers-reduced-motion`.
- Sem framework JavaScript, sem conta de usuário, sem token ou integração corporativa.

## Escopo público

Os nomes de unidades, remessas, equipamentos, tarefas, volumes, valores e taxas das demonstrações foram inventados. Números de exemplo **não representam resultados de empregadores**. O mapa 3D funciona como uma simulação local: não consulta sensores, contas, planilhas, APIs ou bases corporativas. Os estudos descritivos explicam o tipo de problema trabalhado sem publicar bases, regras internas, contatos pessoais ou métricas não verificadas. A trajetória resumida aponta para o [LinkedIn público](https://www.linkedin.com/in/hewertonangelo/) para detalhes atualizados.

A versão anterior do site permanece preservada na branch [`archive/legacy-2020-portfolio`](https://github.com/KiaEstudio/hewertonangelo.github.io/tree/archive/legacy-2020-portfolio). Os arquivos legados seguem no repositório; o site atual usa `index.html`, `portfolio-v2.css`, `portfolio-immersive.css`, `portfolio-v2.js`, `analytics.css`, `analytics.js`, `analysis/`, `assets/` e `projetos/`.
