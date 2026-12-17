# Portfólio profissional — Hewerton Angelo

Site estático para GitHub Pages, em português, com apresentação profissional e três demonstrações interativas:

| Projeto | Página | O que mostra |
| --- | --- | --- |
| Planejamento preventivo | `projetos/manutencao.html` | Horizonte de 52 semanas, filtros por área e periodicidade, calendário mensal a anual. |
| Análise de perdas | `projetos/perdas.html` | Taxa de perdas, causas por etapa, ranking por taxa e projeção simples para um mês parcial. |
| Action Planner | `projetos/acoes.html` | Quadro Kanban com filtros, movimentação por arrastar ou botões, prazos e estado local. |

Os dados, nomes de equipamentos, unidades, datas, tarefas e volumes das demonstrações são **fictícios**. Elas ilustram o tipo de problema resolvido; não se conectam a SAP, BigQuery, Sheets ou qualquer sistema corporativo. A versão operacional de cada projeto tem regras e integrações próprias.

## Organização

- `index.html`: apresentação, projetos, trajetória e contato.
- `projetos/`: exemplos interativos.
- `styles.css`: estilos compartilhados, inclusive layout responsivo.
- `demos.js`: dados de amostra e lógica das demonstrações.
- `app.js`: ano no rodapé.
- `favicon.svg`: ícone próprio.
- `.nojekyll`: publica o HTML estático sem processamento do Jekyll.

Abra `index.html` em um navegador ou execute `python3 -m http.server 8000` na raiz e visite `http://localhost:8000/`. Não há dependências de build, banco de dados ou chaves de API. As fontes externas são opcionais; há fontes de sistema como alternativa.

## Notas da demonstração

- Manutenção: 2027 começa na segunda-feira, 4 de janeiro; o mapa exibe 52 semanas até 2 de janeiro de 2028. Os compromissos são datas do calendário, repetidas por **meses** (1, 2, 3, 6 ou 12), e depois posicionadas na semana correspondente. Não se usa o atalho impreciso de tratar um mês como quatro semanas.
- Perdas: taxa = perdas / volume processado. A projeção ilustrativa para dezembro usa 16 dias observados e 31 dias no mês; meses fechados não recebem projeção.
- Ações: alterações ficam apenas no `localStorage` do navegador; o botão de restauração repõe as tarefas de exemplo.

Contato público: [LinkedIn](https://www.linkedin.com/in/hewertonangelo/) · [GitHub](https://github.com/KiaEstudio).
