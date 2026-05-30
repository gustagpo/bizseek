# BizSeek · Consulta de CNPJ

Frontend React moderno para consultar dados cadastrais de empresas pelo CNPJ,
usando a API pública [`publica.cnpj.ws`](https://publica.cnpj.ws) (fonte:
Receita Federal do Brasil).

## ✨ Recursos

- **Campo de CNPJ com máscara** progressiva (`00.000.000/0000-00`) e validação
  dos dígitos verificadores.
- **Estados de loading** com skeleton animado e **tratamento de erros** amigável
  por código HTTP (400, 404, 429, 500, falha de rede).
- **Resumo bonito** com razão social, fantasia, situação cadastral (badge
  colorido), endereço, cidade/UF, CNAE principal e secundários, telefone,
  e-mail e inscrições estaduais.
- **Seção dinâmica** que renderiza automaticamente **todos** os campos do JSON,
  incluindo objetos aninhados, listas e listas de objetos (renderizadas como
  tabela ou cards). Como cada CNPJ pode retornar dados diferentes, nada é
  perdido.
- **JSON bruto** com botão para visualizar e **copiar** para a área de
  transferência.
- **Contador de campos preenchidos** (varredura recursiva do payload).
- **Formatação automática** de CNPJ, CEP, datas (`dd/mm/aaaa`), booleanos
  (`Sim`/`Não`) e capital social (R$).
- Layout **profissional e responsivo** com React + Tailwind CSS.
- **Sem biblioteca externa de ícones** — todos os ícones são SVGs inline.

## 🚀 Como rodar

```bash
npm install
npm run dev      # ambiente de desenvolvimento (http://localhost:5173)
npm run build    # build de produção em /dist
npm run preview  # pré-visualiza o build
```

## 🧱 Stack

- [React 18](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)

## 📁 Estrutura

```
src/
├─ components/
│  ├─ DynamicData.jsx   # renderizador recursivo de qualquer JSON
│  ├─ Icons.jsx         # ícones SVG inline (sem dependências)
│  └─ SummaryCard.jsx   # cartão de resumo cadastral
├─ utils/
│  ├─ formatters.js     # máscaras e formatações (CNPJ, CEP, data, R$…)
│  └─ summary.js        # extrai o resumo do payload aninhado da API
├─ App.jsx              # tela principal (busca, abas, estados)
├─ main.jsx
└─ index.css
```

> A API `publica.cnpj.ws` é gratuita e possui limite de requisições por minuto.
> Caso receba o erro `429`, aguarde alguns segundos antes de nova consulta.
