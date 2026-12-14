export interface ApiEndpointsConfig {
  mode: "local" | "official";
  regimeRegularUrl: string;
  simplesNacionalUrl: string;
  danfseUrl: string;
}

export const DEFAULT_API_CONFIG: ApiEndpointsConfig = {
  mode: "local",
  regimeRegularUrl: "http://localhost:8080/api/calculadora",
  simplesNacionalUrl: "http://localhost:8082/api",
  danfseUrl: "http://localhost:8081/api/danfse",
};

export interface RegimeRegularInput {
  tipoDocumento: "NFE" | "NFSE" | "NFCE";
  uf: string;
  municipio: string;
  ncmOuNbs: string;
  cst: string;
  cClassTrib: string;
  valorOperacao: number;
  desconto: number;
  frete: number;
  seguro: number;
  outrasDespesas: number;
  tributosPorFora: number;
  aliquotaCbs: number;
  aliquotaIbsUf: number;
  aliquotaIbsMun: number;
  aliquotaIs: number;
  redutorAliquotaPct: number;
  cenarioTransicao: "2026" | "2027" | "2033" | "custom";
}

export interface RegimeRegularResult {
  baseCalculoUnificada: number;
  aliquotaCbsEfetiva: number;
  aliquotaIbsUfEfetiva: number;
  aliquotaIbsMunEfetiva: number;
  aliquotaIsEfetiva: number;
  valorCbs: number;
  valorIbsUf: number;
  valorIbsMun: number;
  valorIbsTotal: number;
  valorIs: number;
  totalTributosRtc: number;
  valorTotalOperacao: number;
  cargaEfetivaPct: number;
  xmlGrupoIbsCbs: string;
  jsonPayload: Record<string, unknown>;
}

export const CST_OPTIONS = [
  { code: "000", label: "000 — Tributação integral" },
  { code: "200", label: "200 — Alíquota reduzida (LC 214/2025)" },
  { code: "400", label: "400 — Isenção" },
  { code: "410", label: "410 — Imunidade / Não incidência" },
  { code: "510", label: "510 — Diferimento" },
  { code: "620", label: "620 — Tributação monofásica" },
];

export const TRANSITION_PRESETS: Record<
  "2026" | "2027" | "2033",
  { label: string; cbs: number; ibsUf: number; ibsMun: number; is: number; note: string }
> = {
  "2026": {
    label: "2026 · Alíquota Teste",
    cbs: 0.9,
    ibsUf: 0.1,
    ibsMun: 0.0,
    is: 0.0,
    note: "Fase de testes LC 214/2025: 0,9% CBS + 0,1% IBS (compensável com PIS/COFINS).",
  },
  "2027": {
    label: "2027–2028 · CBS Cheia",
    cbs: 8.8,
    ibsUf: 0.05,
    ibsMun: 0.05,
    is: 0.0,
    note: "Extinção PIS/COFINS, entrada da CBS integral e alíquota teste IBS (0,1%).",
  },
  "2033": {
    label: "2033 · Transição Completa",
    cbs: 8.8,
    ibsUf: 11.8,
    ibsMun: 5.9,
    is: 0.0,
    note: "Referência padrão pós-transição (~26,5% IVA Dual sem ICMS/ISS).",
  },
};

export const UF_LIST = [
  "RS", "SP", "RJ", "MG", "PR", "SC", "BA", "DF", "GO", "PE", "CE", "PA", "ES", "MT", "MS", "AM",
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0);
}

export function calcularRegimeRegular(input: RegimeRegularInput): RegimeRegularResult {
  const bruto =
    Math.max(0, input.valorOperacao) +
    Math.max(0, input.frete) +
    Math.max(0, input.seguro) +
    Math.max(0, input.outrasDespesas) -
    Math.max(0, input.desconto);

  const baseCalculoUnificada = round2(Math.max(0, bruto - Math.max(0, input.tributosPorFora)));

  const isExempt = input.cst === "400" || input.cst === "410";
  const fatorReducao = isExempt ? 0 : Math.max(0, 1 - Math.min(100, input.redutorAliquotaPct) / 100);

  const aliquotaCbsEfetiva = round4(input.aliquotaCbs * fatorReducao);
  const aliquotaIbsUfEfetiva = round4(input.aliquotaIbsUf * fatorReducao);
  const aliquotaIbsMunEfetiva = round4(input.aliquotaIbsMun * fatorReducao);
  const aliquotaIsEfetiva = isExempt ? 0 : round4(input.aliquotaIs);

  const valorCbs = round2(baseCalculoUnificada * (aliquotaCbsEfetiva / 100));
  const valorIbsUf = round2(baseCalculoUnificada * (aliquotaIbsUfEfetiva / 100));
  const valorIbsMun = round2(baseCalculoUnificada * (aliquotaIbsMunEfetiva / 100));
  const valorIbsTotal = round2(valorIbsUf + valorIbsMun);
  const valorIs = round2(baseCalculoUnificada * (aliquotaIsEfetiva / 100));

  const totalTributosRtc = round2(valorCbs + valorIbsTotal + valorIs);
  const valorTotalOperacao = round2(baseCalculoUnificada + totalTributosRtc);
  const cargaEfetivaPct =
    baseCalculoUnificada > 0 ? round2((totalTributosRtc / baseCalculoUnificada) * 100) : 0;

  const xmlGrupoIbsCbs = `<IBSCBS>
  <CST>${input.cst}</CST>
  <cClassTrib>${input.cClassTrib || "000001"}</cClassTrib>
  <gIBSCBS>
    <vBC>${baseCalculoUnificada.toFixed(2)}</vBC>
    <gIBSUF>
      <pIBSUF>${aliquotaIbsUfEfetiva.toFixed(4)}</pIBSUF>
      <vIBSUF>${valorIbsUf.toFixed(2)}</vIBSUF>
    </gIBSUF>
    <gIBSMun>
      <pIBSMun>${aliquotaIbsMunEfetiva.toFixed(4)}</pIBSMun>
      <vIBSMun>${valorIbsMun.toFixed(2)}</vIBSMun>
    </gIBSMun>
    <gCBS>
      <pCBS>${aliquotaCbsEfetiva.toFixed(4)}</pCBS>
      <vCBS>${valorCbs.toFixed(2)}</vCBS>
    </gCBS>
  </gIBSCBS>${
    valorIs > 0
      ? `
  <gIS>
    <vBCIS>${baseCalculoUnificada.toFixed(2)}</vBCIS>
    <pIS>${aliquotaIsEfetiva.toFixed(4)}</pIS>
    <vIS>${valorIs.toFixed(2)}</vIS>
  </gIS>`
      : ""
  }
</IBSCBS>`;

  const jsonPayload = {
    id: "striver-rtc-001",
    versao: "1.0.0",
    dataHoraEmissao: "2026-12-14T14:30:00-03:00",
    municipio: input.municipio || 4314902,
    uf: input.uf,
    itens: [
      {
        numero: 1,
        ncm: input.tipoDocumento !== "NFSE" ? input.ncmOuNbs : undefined,
        nbs: input.tipoDocumento === "NFSE" ? input.ncmOuNbs : undefined,
        cst: input.cst,
        cClassTrib: input.cClassTrib || "000001",
        baseCalculo: baseCalculoUnificada,
        quantidade: 1,
        unidade: "UN",
      },
    ],
  };

  return {
    baseCalculoUnificada,
    aliquotaCbsEfetiva,
    aliquotaIbsUfEfetiva,
    aliquotaIbsMunEfetiva,
    aliquotaIsEfetiva,
    valorCbs,
    valorIbsUf,
    valorIbsMun,
    valorIbsTotal,
    valorIs,
    totalTributosRtc,
    valorTotalOperacao,
    cargaEfetivaPct,
    xmlGrupoIbsCbs,
    jsonPayload,
  };
}

// --- SIMPLES NACIONAL (LC 214/2025) ---

export type AnexoSimples = "I" | "II" | "III" | "IV" | "V";

interface FaixaSimples {
  limite: number;
  aliquotaNominal: number;
  parcelaDeduzir: number;
}

const TABELAS_SIMPLES: Record<AnexoSimples, { nome: string; faixas: FaixaSimples[] }> = {
  I: {
    nome: "Anexo I — Comércio",
    faixas: [
      { limite: 180000, aliquotaNominal: 4.0, parcelaDeduzir: 0 },
      { limite: 360000, aliquotaNominal: 7.3, parcelaDeduzir: 5940 },
      { limite: 720000, aliquotaNominal: 9.5, parcelaDeduzir: 13860 },
      { limite: 1800000, aliquotaNominal: 10.7, parcelaDeduzir: 22500 },
      { limite: 3600000, aliquotaNominal: 14.3, parcelaDeduzir: 87300 },
      { limite: 4800000, aliquotaNominal: 19.0, parcelaDeduzir: 378000 },
    ],
  },
  II: {
    nome: "Anexo II — Indústria",
    faixas: [
      { limite: 180000, aliquotaNominal: 4.5, parcelaDeduzir: 0 },
      { limite: 360000, aliquotaNominal: 7.8, parcelaDeduzir: 5940 },
      { limite: 720000, aliquotaNominal: 10.0, parcelaDeduzir: 13860 },
      { limite: 1800000, aliquotaNominal: 11.2, parcelaDeduzir: 22500 },
      { limite: 3600000, aliquotaNominal: 14.7, parcelaDeduzir: 85500 },
      { limite: 4800000, aliquotaNominal: 30.0, parcelaDeduzir: 720000 },
    ],
  },
  III: {
    nome: "Anexo III — Serviços (Locação, TI, Manutenção)",
    faixas: [
      { limite: 180000, aliquotaNominal: 6.0, parcelaDeduzir: 0 },
      { limite: 360000, aliquotaNominal: 11.2, parcelaDeduzir: 9360 },
      { limite: 720000, aliquotaNominal: 13.5, parcelaDeduzir: 17640 },
      { limite: 1800000, aliquotaNominal: 16.0, parcelaDeduzir: 35640 },
      { limite: 3600000, aliquotaNominal: 21.0, parcelaDeduzir: 125640 },
      { limite: 4800000, aliquotaNominal: 33.0, parcelaDeduzir: 648000 },
    ],
  },
  IV: {
    nome: "Anexo IV — Serviços (Construção, Advocacia, Limpeza)",
    faixas: [
      { limite: 180000, aliquotaNominal: 4.5, parcelaDeduzir: 0 },
      { limite: 360000, aliquotaNominal: 9.0, parcelaDeduzir: 8100 },
      { limite: 720000, aliquotaNominal: 10.2, parcelaDeduzir: 12420 },
      { limite: 1800000, aliquotaNominal: 14.0, parcelaDeduzir: 39780 },
      { limite: 3600000, aliquotaNominal: 22.0, parcelaDeduzir: 183780 },
      { limite: 4800000, aliquotaNominal: 33.0, parcelaDeduzir: 828000 },
    ],
  },
  V: {
    nome: "Anexo V — Serviços (Engenharia, Consultoria, Software)",
    faixas: [
      { limite: 180000, aliquotaNominal: 15.5, parcelaDeduzir: 0 },
      { limite: 360000, aliquotaNominal: 18.0, parcelaDeduzir: 4500 },
      { limite: 720000, aliquotaNominal: 19.5, parcelaDeduzir: 9900 },
      { limite: 1800000, aliquotaNominal: 20.5, parcelaDeduzir: 17100 },
      { limite: 3600000, aliquotaNominal: 23.0, parcelaDeduzir: 62100 },
      { limite: 4800000, aliquotaNominal: 30.5, parcelaDeduzir: 540000 },
    ],
  },
};

export interface SimplesNacionalInput {
  anexo: AnexoSimples;
  rbt12: number;
  valorOperacao: number;
  modalidade: "das_integrado" | "hibrido_fora_das";
  cClassTrib: string;
}

export interface SimplesNacionalResult {
  anexoNome: string;
  faixaIndice: number;
  aliquotaNominal: number;
  aliquotaEfetivaDas: number;
  valorDasTotal: number;
  parcelaCbsEstimada: number;
  parcelaIbsEstimada: number;
  creditoTransferivel: number;
  jsonPayload: Record<string, unknown>;
}

export function getAnexosSimples() {
  return Object.entries(TABELAS_SIMPLES).map(([key, val]) => ({
    id: key as AnexoSimples,
    nome: val.nome,
  }));
}

export function calcularSimplesNacional(input: SimplesNacionalInput): SimplesNacionalResult {
  const tabela = TABELAS_SIMPLES[input.anexo];
  const rbt12 = Math.max(1, input.rbt12);

  let faixaIndice = tabela.faixas.findIndex((f) => rbt12 <= f.limite);
  if (faixaIndice === -1) faixaIndice = tabela.faixas.length - 1;
  const faixa = tabela.faixas[faixaIndice];

  const aliquotaEfetivaDas = round4(
    Math.max(0, (rbt12 * (faixa.aliquotaNominal / 100) - faixa.parcelaDeduzir) / rbt12) * 100
  );

  if (input.modalidade === "hibrido_fora_das") {
    // Recolhimento de CBS/IBS pelo regime regular por fora para transferência integral de crédito
    const parcelaCbsEstimada = round2(input.valorOperacao * 0.088);
    const parcelaIbsEstimada = round2(input.valorOperacao * 0.177);
    const valorDasResidual = round2(input.valorOperacao * (Math.max(0, aliquotaEfetivaDas * 0.45) / 100));
    const creditoTransferivel = round2(parcelaCbsEstimada + parcelaIbsEstimada);

    return {
      anexoNome: tabela.nome,
      faixaIndice: faixaIndice + 1,
      aliquotaNominal: faixa.aliquotaNominal,
      aliquotaEfetivaDas,
      valorDasTotal: round2(valorDasResidual + creditoTransferivel),
      parcelaCbsEstimada,
      parcelaIbsEstimada,
      creditoTransferivel,
      jsonPayload: {
        anexo: input.anexo,
        rbt12,
        modalidade: "POR_FORA_HIBRIDO",
        cClassTrib: input.cClassTrib || "000001",
        valorOperacao: input.valorOperacao,
      },
    };
  }

  // Padrão: CBS/IBS integrados no DAS (~42% da alíquota efetiva substitui PIS/COFINS/ICMS/ISS)
  const valorDasTotal = round2(input.valorOperacao * (aliquotaEfetivaDas / 100));
  const parcelaCbsEstimada = round2(valorDasTotal * 0.16);
  const parcelaIbsEstimada = round2(valorDasTotal * 0.28);
  const creditoTransferivel = round2(parcelaCbsEstimada + parcelaIbsEstimada);

  return {
    anexoNome: tabela.nome,
    faixaIndice: faixaIndice + 1,
    aliquotaNominal: faixa.aliquotaNominal,
    aliquotaEfetivaDas,
    valorDasTotal,
    parcelaCbsEstimada,
    parcelaIbsEstimada,
    creditoTransferivel,
    jsonPayload: {
      anexo: input.anexo,
      rbt12,
      modalidade: "DENTRO_DAS",
      cClassTrib: input.cClassTrib || "000001",
      valorOperacao: input.valorOperacao,
    },
  };
}

// --- DANFSe XML PARSER ---

export interface DanfseData {
  numero: string;
  chaveAcesso: string;
  dataEmissao: string;
  municipioEmissor: string;
  prestadorNome: string;
  prestadorCnpj: string;
  tomadorNome: string;
  tomadorDoc: string;
  descricaoServico: string;
  codigoTributacao: string;
  valorServico: number;
  baseCalculo: number;
  aliquotaIss: number;
  valorIss: number;
  valorCbs: number;
  valorIbs: number;
  valorLiquido: number;
}

function extractTag(xml: string, tag: string): string {
  const regex = new RegExp(`<(?:[a-zA-Z0-9_]+:)?${tag}[^>]*>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_]+:)?${tag}>`, "i");
  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

function extractBlock(xml: string, tag: string): string {
  const regex = new RegExp(`<(?:[a-zA-Z0-9_]+:)?${tag}[^>]*>[\\s\\S]*?<\\/(?:[a-zA-Z0-9_]+:)?${tag}>`, "i");
  const match = xml.match(regex);
  return match ? match[0] : "";
}

export function parseNfseXml(xml: string): DanfseData {
  const emitBlock = extractBlock(xml, "emit") || extractBlock(xml, "Prestador") || xml;
  const tomaBlock = extractBlock(xml, "toma") || extractBlock(xml, "Tomador") || xml;
  const servBlock = extractBlock(xml, "serv") || extractBlock(xml, "Servico") || xml;
  const valBlock = extractBlock(xml, "valores") || extractBlock(xml, "Valores") || xml;

  const valorServico = parseFloat(extractTag(valBlock, "vServ") || extractTag(xml, "ValorServicos") || "0") || 0;
  const baseCalculo = parseFloat(extractTag(valBlock, "vBC") || extractTag(xml, "BaseCalculo") || String(valorServico)) || valorServico;
  const aliquotaIss = parseFloat(extractTag(valBlock, "pAliq") || extractTag(xml, "Aliquota") || "0") || 0;
  const valorIss = parseFloat(extractTag(valBlock, "vISSQN") || extractTag(xml, "ValorIss") || "0") || 0;
  const valorCbs = parseFloat(extractTag(xml, "vCBS") || "0") || 0;
  const valorIbs =
    (parseFloat(extractTag(xml, "vIBSUF") || "0") || 0) +
    (parseFloat(extractTag(xml, "vIBSMun") || "0") || 0);
  const valorLiquido =
    parseFloat(extractTag(valBlock, "vLiq") || extractTag(xml, "ValorLiquidoNfse") || String(valorServico)) ||
    valorServico;

  return {
    numero: extractTag(xml, "nNFSe") || extractTag(xml, "Numero") || "000001",
    chaveAcesso:
      extractTag(xml, "chNFSe") ||
      "43149022212345678000190560000000000012612987654321",
    dataEmissao: extractTag(xml, "dhEmi") || extractTag(xml, "DataEmissao") || "2026-12-14T14:30:00-03:00",
    municipioEmissor: extractTag(xml, "xLocEmi") || "Porto Alegre - RS",
    prestadorNome: extractTag(emitBlock, "xNome") || extractTag(emitBlock, "RazaoSocial") || "Striver Dev Tecnologia Ltda",
    prestadorCnpj: extractTag(emitBlock, "CNPJ") || "45.123.456/0001-90",
    tomadorNome: extractTag(tomaBlock, "xNome") || extractTag(tomaBlock, "RazaoSocial") || "Cliente Corporativo S.A.",
    tomadorDoc: extractTag(tomaBlock, "CNPJ") || extractTag(tomaBlock, "CPF") || "12.345.678/0001-00",
    descricaoServico:
      extractTag(servBlock, "xDescServ") ||
      extractTag(servBlock, "Discriminacao") ||
      "Desenvolvimento de arquitetura de software sob medida e integração fiscal RTC.",
    codigoTributacao: extractTag(servBlock, "cTribNac") || "01.01.01",
    valorServico,
    baseCalculo,
    aliquotaIss,
    valorIss,
    valorCbs,
    valorIbs,
    valorLiquido,
  };
}

export const SAMPLE_NFSE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<NFSe versao="1.00" xmlns="http://www.sped.fazenda.gov.br/nfse">
  <infNFSe Id="NFS4314902224512345600019000000000001422612">
    <xLocEmi>Porto Alegre - RS</xLocEmi>
    <nNFSe>2026000142</nNFSe>
    <dhEmi>2026-12-14T14:30:00-03:00</dhEmi>
    <chNFSe>43149022245123456000190560000000001422612998877665</chNFSe>
    <emit>
      <CNPJ>45.123.456/0001-90</CNPJ>
      <xNome>STRIVER DEV ENGENHARIA DE SOFTWARE LTDA</xNome>
    </emit>
    <toma>
      <CNPJ>98.765.432/0001-10</CNPJ>
      <xNome>INDUSTRIA GAUCHA DE VAREJO S.A.</xNome>
    </toma>
    <serv>
      <cTribNac>01.01.01</cTribNac>
      <xDescServ>Engenharia de software, arquitetura cloud e integração da Calculadora RTC (LC 214/2025) em sistema ERP.</xDescServ>
    </serv>
    <valores>
      <vServ>15000.00</vServ>
      <vBC>15000.00</vBC>
      <pAliq>2.00</pAliq>
      <vISSQN>300.00</vISSQN>
      <vLiq>15000.00</vLiq>
    </valores>
    <IBSCBS>
      <CST>000</CST>
      <cClassTrib>000001</cClassTrib>
      <gIBSCBS>
        <vBC>15000.00</vBC>
        <gIBSUF><pIBSUF>0.1000</pIBSUF><vIBSUF>15.00</vIBSUF></gIBSUF>
        <gIBSMun><pIBSMun>0.0000</pIBSMun><vIBSMun>0.00</vIBSMun></gIBSMun>
        <gCBS><pCBS>0.9000</pCBS><vCBS>135.00</vCBS></gCBS>
      </gIBSCBS>
    </IBSCBS>
  </infNFSe>
</NFSe>`;
