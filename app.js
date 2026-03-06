const DATA_URI_PREFIX = "data:text/html;base64,";

const state = {
  records: [],
  filteredIndices: [],
  selectedOriginalIndex: null,
};

const els = {
  dataUrlInput: document.getElementById("dataUrlInput"),
  loadUrlBtn: document.getElementById("loadUrlBtn"),
  fileInput: document.getElementById("fileInput"),
  filterInput: document.getElementById("filterInput"),
  statusText: document.getElementById("statusText"),
  countText: document.getElementById("countText"),
  recordList: document.getElementById("recordList"),
  metaPanel: document.getElementById("metaPanel"),
  htmlFrame: document.getElementById("htmlFrame"),
  ementaText: document.getElementById("ementaText"),
  htmlText: document.getElementById("htmlText"),
  base64Text: document.getElementById("base64Text"),
  rawText: document.getElementById("rawText"),
  tabs: Array.from(document.querySelectorAll(".tab")),
  viewerRender: document.getElementById("viewerRender"),
  viewerEmenta: document.getElementById("viewerEmenta"),
  viewerHtml: document.getElementById("viewerHtml"),
  viewerBase64: document.getElementById("viewerBase64"),
  viewerRaw: document.getElementById("viewerRaw"),
};

function setStatus(text) {
  els.statusText.textContent = text;
}

function pickValue(record, keys) {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    if (typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function parsePayload(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  const listKeys = ["itens", "items", "records", "data", "resultados"];
  for (const key of listKeys) {
    if (payload && Array.isArray(payload[key])) {
      return payload[key];
    }
  }
  throw new Error("Formato inválido. Esperado array JSON ou objeto com lista em 'itens', 'items', 'records' ou 'data'.");
}

function parseJsonl(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    out.push(JSON.parse(trimmed));
  }
  return out;
}

function b64ToUtf8(b64) {
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

function decodeHtmlEntities(text) {
  const txt = document.createElement("textarea");
  txt.innerHTML = text;
  return txt.value;
}

function extractBase64FromLinkPdf(linkPdf) {
  if (typeof linkPdf !== "string") {
    return "";
  }
  const trimmed = linkPdf.trim();
  if (!trimmed.toLowerCase().startsWith(DATA_URI_PREFIX)) {
    return "";
  }
  return trimmed.slice(DATA_URI_PREFIX.length).trim();
}

function normalizeRecord(rawRecord, index) {
  const tribunal = pickValue(rawRecord, ["tribunal", "sigla", "fonte", "source"]) || "TJMA";
  const processo = pickValue(rawRecord, [
    "processo_id",
    "numero_processo",
    "num_processo",
    "processo",
    "cnj",
    "id_processo",
  ]);
  const relator = pickValue(rawRecord, ["relator", "relator_nome", "desembargador", "magistrado"]);
  const orgao = pickValue(rawRecord, ["orgao", "orgao_julgador", "colegiado", "camara", "turma"]);
  const classe = pickValue(rawRecord, ["classe", "tipo_decisao", "classe_processual", "especie"]);
  const sistema = pickValue(rawRecord, ["sistema", "origem_sistema", "sistema_origem"]);
  const data = pickValue(rawRecord, ["data_pub", "data_julgamento", "data", "dt_julgamento", "dt_publicacao"]);
  const ementa = pickValue(rawRecord, ["texto_ementa", "ementa", "resumo", "texto"]);
  const inteiroTeor = pickValue(rawRecord, ["inteiro_teor", "texto_inteiro_teor", "acordao"]);
  const base64 =
    pickValue(rawRecord, ["inteiro_teor_html_base64", "html_base64", "base64_html"]) ||
    extractBase64FromLinkPdf(rawRecord.link_pdf);

  return {
    raw: rawRecord,
    tribunal,
    processo,
    relator,
    orgao,
    classe,
    sistema,
    data,
    ementa,
    inteiroTeor,
    base64,
    sourceIndex: index,
  };
}

function getFilterText(record) {
  return [
    record.tribunal,
    record.processo,
    record.sistema,
    record.relator,
    record.orgao,
    record.classe,
    record.data,
    record.ementa,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function applyFilter() {
  const query = els.filterInput.value.trim().toLowerCase();
  if (!query) {
    state.filteredIndices = state.records.map((_, idx) => idx);
  } else {
    state.filteredIndices = state.records
      .map((record, idx) => ({ idx, text: getFilterText(record) }))
      .filter((entry) => entry.text.includes(query))
      .map((entry) => entry.idx);
  }

  els.countText.textContent = `${state.filteredIndices.length}/${state.records.length}`;

  if (
    state.selectedOriginalIndex === null ||
    !state.filteredIndices.includes(state.selectedOriginalIndex)
  ) {
    state.selectedOriginalIndex = state.filteredIndices.length ? state.filteredIndices[0] : null;
  }

  renderRecordList();
  renderSelectedRecord();
}

function renderRecordList() {
  const fragment = document.createDocumentFragment();
  for (const originalIndex of state.filteredIndices) {
    const record = state.records[originalIndex];
    const item = document.createElement("li");
    item.className = "record-item";
    if (originalIndex === state.selectedOriginalIndex) {
      item.classList.add("active");
    }
    item.innerHTML = `
      <div class="line1">${record.processo || "(sem número do processo)"}</div>
      <div class="line2">${record.tribunal || "-"} | ${record.data || "-"}</div>
      <div class="line3">${record.orgao || record.relator || "-"}</div>
      <div class="line4">${record.base64 ? "com HTML/base64" : "sem HTML/base64"}</div>
    `;
    item.addEventListener("click", () => {
      state.selectedOriginalIndex = originalIndex;
      renderRecordList();
      renderSelectedRecord();
    });
    fragment.appendChild(item);
  }
  els.recordList.innerHTML = "";
  els.recordList.appendChild(fragment);
}

function renderMeta(record, htmlDecoded) {
  const htmlLength = htmlDecoded ? htmlDecoded.length : 0;
  const b64Length = record.base64 ? record.base64.length : 0;
  const ementaLength = record.ementa.length;
  const inteiroTeorLength = record.inteiroTeor.length;
  const originalKeys = Object.keys(record.raw || {}).length;

  els.metaPanel.innerHTML = `
    <div><strong>Tribunal:</strong> ${record.tribunal || "-"}</div>
    <div><strong>Processo:</strong> ${record.processo || "-"}</div>
    <div><strong>Data:</strong> ${record.data || "-"}</div>
    <div><strong>Sistema:</strong> ${record.sistema || "-"}</div>
    <div><strong>Relator:</strong> ${record.relator || "-"}</div>
    <div><strong>Órgão:</strong> ${record.orgao || "-"}</div>
    <div><strong>Classe:</strong> ${record.classe || "-"}</div>
    <div><strong>Índice origem:</strong> ${record.sourceIndex}</div>
    <div><strong>Campos originais:</strong> ${originalKeys}</div>
    <div><strong>Tam. ementa:</strong> ${ementaLength}</div>
    <div><strong>Tam. inteiro teor:</strong> ${inteiroTeorLength}</div>
    <div><strong>Tam. base64:</strong> ${b64Length}</div>
    <div><strong>Tam. HTML:</strong> ${htmlLength}</div>
  `;
}

function renderSelectedRecord() {
  if (state.selectedOriginalIndex === null) {
    els.metaPanel.innerHTML = "<div>Nenhum registro para exibir.</div>";
    els.htmlFrame.srcdoc = "<p style='font-family: sans-serif'>Nenhum registro selecionado.</p>";
    els.ementaText.textContent = "";
    els.htmlText.value = "";
    els.base64Text.value = "";
    els.rawText.value = "";
    return;
  }

  const record = state.records[state.selectedOriginalIndex];
  const ementaDecoded = decodeHtmlEntities(record.ementa);
  let htmlDecoded = "";

  els.ementaText.textContent = ementaDecoded || "(sem ementa disponível)";
  els.rawText.value = JSON.stringify(record.raw, null, 2);

  if (record.base64) {
    try {
      htmlDecoded = b64ToUtf8(record.base64);
      els.htmlFrame.srcdoc = htmlDecoded;
      els.htmlText.value = htmlDecoded;
      els.base64Text.value = record.base64;
    } catch (error) {
      const message = `Falha ao decodificar base64: ${error.message}`;
      els.htmlFrame.srcdoc = `<p style="font-family: sans-serif; color: #b00020">${message}</p>`;
      els.htmlText.value = message;
      els.base64Text.value = record.base64;
    }
  } else {
    const message = "Este registro não possui HTML em Base64 nem link_pdf no formato data:text/html;base64,...";
    els.htmlFrame.srcdoc = `<p style="font-family: sans-serif">${message}</p>`;
    els.htmlText.value = message;
    els.base64Text.value = "";
  }

  renderMeta(record, htmlDecoded);
}

function switchTab(target) {
  for (const tab of els.tabs) {
    tab.classList.toggle("active", tab.dataset.tab === target);
  }
  els.viewerRender.classList.toggle("hidden", target !== "render");
  els.viewerEmenta.classList.toggle("hidden", target !== "ementa");
  els.viewerHtml.classList.toggle("hidden", target !== "html");
  els.viewerBase64.classList.toggle("hidden", target !== "base64");
  els.viewerRaw.classList.toggle("hidden", target !== "raw");
}

function setRecords(records, sourceLabel) {
  state.records = records.map((record, idx) => normalizeRecord(record, idx));
  state.selectedOriginalIndex = null;
  applyFilter();
  setStatus(`Carregado: ${state.records.length} registros (${sourceLabel})`);
}

async function loadFromUrl(url) {
  setStatus("Carregando...");
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Falha HTTP ${response.status} ao carregar ${url}`);
  }
  const payload = await response.json();
  setRecords(parsePayload(payload), url);
}

async function loadFromFile(file) {
  setStatus(`Lendo arquivo local: ${file.name}...`);
  const text = await file.text();
  const lowerName = file.name.toLowerCase();
  const records = lowerName.endsWith(".jsonl")
    ? parseJsonl(text)
    : parsePayload(JSON.parse(text));
  setRecords(records, file.name);
}

function bindEvents() {
  els.loadUrlBtn.addEventListener("click", async () => {
    const url = els.dataUrlInput.value.trim();
    if (!url) {
      setStatus("Informe uma URL/caminho para carregar.");
      return;
    }
    try {
      await loadFromUrl(url);
    } catch (error) {
      setStatus(`Erro: ${error.message}. Dica: rode um servidor local e aponte para um JSON/JSONL válido.`);
    }
  });

  els.fileInput.addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }
    try {
      await loadFromFile(file);
    } catch (error) {
      setStatus(`Erro ao abrir arquivo: ${error.message}`);
    }
  });

  els.filterInput.addEventListener("input", () => {
    applyFilter();
  });

  for (const tab of els.tabs) {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  }
}

async function init() {
  bindEvents();
  switchTab("render");
  try {
    await loadFromUrl(els.dataUrlInput.value.trim());
  } catch (error) {
    setStatus(`Erro inicial: ${error.message}. Você pode carregar um arquivo manualmente.`);
  }
}

init();
