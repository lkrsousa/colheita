# Colheita

Um ritual de fim de ano em quatro etapas, direto no navegador:

1. **Roda da vida**: pinte, anel por anel, como cada área da sua vida está hoje e até onde você quer chegar.
2. **Reflexão**: perguntas guiadas sobre o ano, perguntas específicas para as áreas com maior distância, um marco por mês e a palavra do ano.
3. **Metas**: até 3 áreas de foco, com até 3 metas cada (porquê, primeiro passo, sinal de sucesso e prazo).
4. **Check-ins**: revisões trimestrais para repintar a roda e atualizar as metas, com evento repetido no Google Agenda ou arquivo `.ics`.

No fim, dá para baixar um **PDF** com tudo, copiar um resumo em Markdown ou exportar as metas para o [Cultivo](#formato-das-metas-para-o-cultivo).

## Privacidade

Não há servidor, conta nem rastreamento. Tudo fica salvo no `localStorage` do seu navegador. Para guardar ou levar para outro aparelho, use **Copiar JSON** e depois **Importar**.

A página carrega fontes do Google Fonts; o gerador de PDF ([jsPDF](https://github.com/parallax/jsPDF), licença MIT) vem junto no repositório.

## Rodar localmente

Não precisa de build. Qualquer servidor estático serve:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar no GitHub Pages

1. Crie um repositório público chamado `colheita` e suba estes arquivos na raiz.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Em um ou dois minutos o app fica em `https://<seu-usuario>.github.io/colheita/`.

## Estrutura

```
index.html              marcação e estilos de cada etapa
js/app.js               estado, roda em SVG, etapas, check-ins, PDF e .ics
js/vendor/jspdf.umd.min.js
favicon.svg
manifest.webmanifest
```

## Formato dos dados

O JSON completo (`Copiar JSON`) tem esta forma:

```json
{
  "app": "colheita",
  "versao": 3,
  "ano": 2026,
  "areas": [{ "id": "a1", "nome": "Saúde", "cor": "#e4572e", "atual": 6, "desejado": 8, "nota": "" }],
  "ref": { "resp": {}, "area": {}, "meses": [], "palavra": "" },
  "metas": { "foco": ["a1"], "tema": "", "itens": [] },
  "checkin": { "inicio": "2027-03-28", "hora": "10:00", "registros": [] }
}
```

### Formato das metas para o Cultivo

`Copiar metas para o Cultivo` gera só as metas com título:

```json
{
  "formato": "colheita.metas",
  "versao": 1,
  "ano": 2027,
  "tema": "Constância",
  "metas": [
    {
      "area": { "nome": "Finanças", "atual": 4, "desejado": 8 },
      "titulo": "Montar reserva de emergência de 6 meses",
      "porque": "Para ter liberdade de escolha.",
      "primeiro_passo": "Abrir conta separada e programar transferência mensal",
      "sinal_de_sucesso": "Saldo equivalente a 6 meses de custos",
      "prazo": "T4"
    }
  ]
}
```

`prazo` é `T1` a `T4` (trimestre), `ano` (ao longo do ano) ou `null`.

## Licença

MIT. Veja [LICENSE](LICENSE).
