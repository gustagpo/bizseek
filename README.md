# BizSeek · Propostas comerciais & Consulta de CNPJ

Aplicação React com duas ferramentas, alternáveis pela barra superior:

1. **Gerar proposta** — preenche um formulário e baixa um `.docx` de proposta
   comercial profissional, usando a proposta-modelo da empresa como template.
2. **Consultar CNPJ** — consulta dados cadastrais pela base pública da Receita
   Federal (ver seção mais abaixo).

## 🧾 Gerador de propostas

O documento é montado **no próprio navegador** (sem backend) com a biblioteca
[`docx`](https://docx.js.org) e baixado via `file-saver`. O layout e as
cláusulas reproduzem a proposta-modelo da empresa (DTEC DIGITAL).

### O que você informa no formulário

| Campo | Formato | Exemplo |
|-------|---------|---------|
| **Nome do cliente** | texto (vira o título e a assinatura) | `Valentina Athayde` |
| Razão social / CNPJ | texto (opcional) | `00.000.000/0000-00` |
| Contato / Telefone / E-mail | texto | `(21) 9 9628-9125` |
| Cidade da assinatura | texto | `GOIÂNIA, GO` |
| Data da proposta | texto por extenso | `19 de junho de 2026` |
| **Categoria do escopo** | texto (subtítulo) | `POSICIONAMENTO DIGITAL` |
| **Serviços** (lista) | cada um com título, descrição, entregas (1 por linha) e observação | — |
| Considerações finais | texto | — |
| **Tipo de cobrança** | `Mensal` ou `Pagamento único` | — |
| **Produtos** (tabela) | lista de `produto` + `valor` | `Gestão de Growth` / `R$ 2.500,00` |
| Observação de investimento | texto | `Tráfego pago à parte…` |
| Total c/ impostos | texto monetário | `R$ 2.500,00` |
| Válida p/ assinatura até | data | `20/05/2026` |
| Condições de pagamento | texto | `02 parcelas de igual valor…` |
| Documento válido até | data | `10/04/2026` |
| **Despesas / empresa** (avançado) | valores de diária, km, dados da CONTRATADA | já preenchidos |

> **Valores monetários e datas são texto livre** — digite-os já formatados
> (`R$ 2.500,00`, `20/05/2026`) exatamente como devem aparecer no documento.
> Cláusulas legais fixas (pagamento, despesas, LGPD, suporte etc.) já vêm
> escritas e são reaproveitadas em toda proposta; ajuste apenas o que muda.

As cláusulas fixas e os valores padrão da empresa ficam em
`src/proposal/template.js`; a montagem do `.docx` em `src/proposal/buildDocx.js`.

---

## 🔎 Consulta de CNPJ

Frontend React moderno para consultar dados cadastrais de empresas pelo CNPJ,
usando a API pública [`publica.cnpj.ws`](https://publica.cnpj.ws) (fonte:
Receita Federal do Brasil).

## 🔗 Fontes de dados consolidadas

A busca cruza várias bases públicas **direto do navegador** (sem backend). A
fonte-base usa uma **cadeia de fallback** e os enriquecedores rodam em paralelo
(falha de uma não quebra o resultado):

| Fonte | Papel | Endpoint | Traz |
|------|-------|----------|------|
| CNPJ.ws | base (1ª) | `publica.cnpj.ws/cnpj/{cnpj}` | Base RFB: estabelecimento, sócios, simples |
| BrasilAPI | base (fallback) | `brasilapi.com.br/api/cnpj/v1/{cnpj}` | Fallback robusto, CNAEs descritos, QSA |
| OpenCNPJ | base (fallback) | `api.opencnpj.org/{cnpj}` | Fallback rápido |
| CNPJá Open | enriquecimento | `open.cnpja.com/office/{cnpj}` | **Simples/MEI (datas), inscrições com status, SUFRAMA** |
| ViaCEP | endereço | `viacep.com.br/ws/{cep}/json/` | Completa endereço pelo CEP |
| IBGE | CNAE | `servicodados.ibge.gov.br/api/v2/cnae/classes/{cod}` | Descrição oficial do CNAE |

O resultado é mesclado num único objeto: a base é preservada e o
enriquecimento entra em `enriquecimento`, com `_fontes` indicando quais
responderam (exibidas como chips no resumo). A orquestração fica em
`src/services/consolidate.js` e cada fonte em `src/services/providers/`.

> **Sanções (CEIS/CNEP/CEPIM):** a API oficial do Portal da Transparência exige
> token e não tem CORS, então não é chamável direto do navegador. O resumo traz
> um botão **"Verificar sanções"** que faz deep-link para a consulta oficial já
> filtrada pelo CNPJ. A consulta inline em tempo real exigiria um backend/proxy.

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
