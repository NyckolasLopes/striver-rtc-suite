# Striver RTC Suite · Reforma Tributária (LC 214/2025)

Painel Web unificado com a identidade visual **Striver Dev** (`striverdev.vercel.app`) para os projetos públicos da **Receita Federal** referentes à Reforma Tributária do Consumo (Calculadora RTC):

- **Regime Regular** ([`ReceitaFederal/calculadora-rtc-regime-regular`](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular)) — Cálculo de CBS, IBS Estadual, IBS Municipal e Imposto Seletivo (IS), geração do grupo XML `<IBSCBS>` e payload JSON para `POST /api/calculadora/regime-geral`.
- **Simples Nacional** ([`ReceitaFederal/calculadora-rtc-simples-nacional`](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional)) — Enquadramento nos Anexos I–V, cálculo de alíquota efetiva, apuração por dentro do DAS vs. regime híbrido e payload JSON para `POST /api/calculadora/observabilidade/simples-nacional`.
- **Gerador de DANFSe** ([`ReceitaFederal/calculadora-rtc-gerador-danfse`](https://github.com/ReceitaFederal/calculadora-rtc-gerador-danfse)) — Leitura de XML NFS-e, pré-visualização imprimível da DANFSe (com suporte a `stc` e `canhoto`) e integração via proxy para geração de PDF oficial no serviço Go (`POST /api/danfse`).

## Stack

- **Next.js** (App Router) + **React** + **TypeScript**
- **Tailwind CSS v4** com tokens visuais Striver Dev (`#060908`, `#111a16`, `#6be149`, `Inter Tight`, `Instrument Serif`, `JetBrains Mono`)
- **API Proxy** (`/api/proxy`) para comunicação sem CORS com os microsserviços Java/Go da Receita Federal

## Como executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

### Modo Motor Local vs. APIs Oficiais

Por padrão, o painel executa o **Motor Local (LC 214/2025)** no navegador. Caso esteja rodando os repositórios oficiais da Receita Federal localmente (portas `8080`, `8082` e `8081`), clique em **APIs** no cabeçalho para configurar os endpoints e testar diretamente nos microsserviços Java/Go.
