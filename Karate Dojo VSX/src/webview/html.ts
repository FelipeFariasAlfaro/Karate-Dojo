import * as vscode from 'vscode';

export function getWebviewContent(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const nonce = getNonce();
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
:root {
  --bg: var(--vscode-editor-background);
  --fg: var(--vscode-editor-foreground);
  --input-bg: var(--vscode-input-background);
  --input-border: var(--vscode-input-border);
  --input-fg: var(--vscode-input-foreground);
  --btn-bg: var(--vscode-button-background);
  --btn-fg: var(--vscode-button-foreground);
  --btn-hover: var(--vscode-button-hoverBackground);
  --secondary-btn: var(--vscode-button-secondaryBackground);
  --secondary-fg: var(--vscode-button-secondaryForeground);
  --border: var(--vscode-panel-border);
  --accent: #e94560;
  --success: #4caf50;
  --muted: var(--vscode-descriptionForeground);
  --card-bg: var(--vscode-sideBar-background);
  --radius: 8px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: var(--vscode-font-family); font-size: 13px; color: var(--fg); background: var(--bg); padding: 0; }
.container { padding: 10px; display: flex; flex-direction: column; height: 100vh; }

/* Tabs */
.tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--border); margin-bottom: 10px; flex-shrink: 0; overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; -webkit-overflow-scrolling: touch; }
.tabs::-webkit-scrollbar { height: 3px; }
.tabs::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
.tab { padding: 10px 16px; cursor: pointer; color: var(--muted); border-bottom: 2px solid transparent; transition: all 0.2s; font-size: 12px; font-weight: 500; white-space: nowrap; flex-shrink: 0; }
.tab:hover { color: var(--fg); }
.tab.active { color: var(--accent); border-bottom-color: var(--accent); }

/* Panels */
.panel { display: none; flex: 1; overflow-y: auto; flex-direction: column; gap: 10px; }
.panel.active { display: flex; }

/* Cards */
.card { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px; }

/* Typography */
h2 { font-size: 16px; font-weight: 600; margin-bottom: 4px; color: var(--fg); }
h3 { font-size: 13px; font-weight: 600; margin-bottom: 8px; color: var(--fg); }
.subtitle { font-size: 12px; color: var(--muted); margin-bottom: 10px; }

/* Form elements */
label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; font-weight: 500; }
input, select, textarea {
  width: 100%; padding: 6px 10px; border: 1px solid var(--input-border);
  background: var(--input-bg); color: var(--input-fg); border-radius: 6px;
  font-family: inherit; font-size: 13px; margin-bottom: 8px; resize: vertical;
}
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--accent); }
textarea { min-height: 80px; font-family: var(--vscode-editor-font-family); font-size: 12px; }

/* Buttons */
button {
  padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;
  font-size: 12px; font-weight: 600; transition: opacity 0.2s;
  background: var(--btn-bg); color: var(--btn-fg);
}
button:hover { opacity: 0.9; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
button.secondary { background: var(--secondary-btn); color: var(--secondary-fg); }
button.danger { background: #d32f2f; color: #fff; }
button.success { background: var(--success); color: #fff; }
.btn-row { display: flex; gap: 8px; flex-wrap: wrap; }

/* Chat */
.chat-messages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 8px 0; min-height: 200px; }
.chat-msg { padding: 10px 14px; border-radius: var(--radius); max-width: 90%; word-break: break-word; line-height: 1.5; }
.chat-msg.user { background: var(--btn-bg); color: var(--btn-fg); align-self: flex-end; }
.chat-msg.assistant { background: var(--card-bg); border: 1px solid var(--border); align-self: flex-start; }
.chat-msg pre { background: rgba(0,0,0,0.2); padding: 8px; border-radius: 4px; overflow-x: auto; margin: 8px 0; font-size: 12px; }
.chat-msg code { font-family: var(--vscode-editor-font-family); font-size: 12px; }
.chat-input-row { display: flex; gap: 8px; margin-top: 12px; flex-shrink: 0; }
.chat-input-row input { flex: 1; margin-bottom: 0; }

/* Code preview */
.code-preview { background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; padding: 12px; font-family: var(--vscode-editor-font-family); font-size: 12px; white-space: pre-wrap; overflow-x: auto; max-height: 400px; overflow-y: auto; line-height: 1.5; }

/* Mock routes table */
.routes-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.routes-table th { text-align: left; padding: 8px; background: var(--input-bg); color: var(--muted); font-weight: 600; border-bottom: 1px solid var(--border); }
.routes-table td { padding: 8px; border-bottom: 1px solid var(--border); }
.routes-table .method { font-weight: 700; font-family: monospace; }

/* Status badge */
.status { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
.status.running { background: rgba(76,175,80,0.2); color: var(--success); }
.status.stopped { background: rgba(255,87,34,0.2); color: #ff5722; }

/* Spinner */
.spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid var(--muted); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Analysis result */
.analysis-result { line-height: 1.8; font-size: 13px; }
.analysis-result h1 { font-size: 20px; font-weight: 700; margin-top: 24px; margin-bottom: 8px; color: var(--accent); border-bottom: 1px solid var(--border); padding-bottom: 6px; }
.analysis-result h2 { font-size: 16px; font-weight: 700; margin-top: 20px; margin-bottom: 6px; color: var(--fg); }
.analysis-result h3 { font-size: 14px; font-weight: 600; margin-top: 16px; margin-bottom: 4px; color: var(--fg); }
.analysis-result h4 { font-size: 13px; font-weight: 600; margin-top: 12px; margin-bottom: 4px; color: var(--muted); }
.analysis-result p { margin-bottom: 10px; }
.analysis-result ul, .analysis-result ol { margin-left: 20px; margin-bottom: 12px; }
.analysis-result li { margin-bottom: 4px; }
.analysis-result code { background: rgba(255,255,255,0.06); padding: 2px 6px; border-radius: 4px; font-family: var(--vscode-editor-font-family); font-size: 12px; color: #e06c75; }
.analysis-result pre { background: rgba(0,0,0,0.3); padding: 14px 16px; border-radius: 8px; overflow-x: auto; margin: 12px 0; border: 1px solid var(--border); }
.analysis-result pre code { background: none; padding: 0; color: var(--fg); display: block; white-space: pre; }
.analysis-result blockquote { border-left: 3px solid var(--accent); padding: 8px 14px; margin: 12px 0; background: rgba(233,69,96,0.05); border-radius: 0 6px 6px 0; }
.analysis-result hr { border: none; border-top: 1px solid var(--border); margin: 20px 0; }
.analysis-result strong { color: var(--fg); font-weight: 700; }
.analysis-result table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12px; }
.analysis-result th { background: var(--input-bg); padding: 8px 10px; text-align: left; font-weight: 600; border-bottom: 1px solid var(--border); }
.analysis-result td { padding: 6px 10px; border-bottom: 1px solid var(--border); }
</style>
</head>
<body>
<div class="container">
  <div class="tabs">
    <div class="tab active" data-tab="agent">Karate Agent</div>
    <div class="tab" data-tab="create">Crear Feature</div>
    <div class="tab" data-tab="analyze">Analizar Feature</div>
    <div class="tab" data-tab="mock">Mock Server</div>
    <div class="tab" data-tab="settings">Config</div>
  </div>

  <!-- AGENT TAB -->
  <div class="panel active" id="panel-agent">
    <h2>Karate Agent</h2>
    <p class="subtitle">Pregúntame sobre Karate Framework 2026. Tengo toda la documentación integrada.</p>
    <div class="chat-messages" id="agentMessages"></div>
    <div class="chat-input-row">
      <input type="text" id="agentInput" placeholder="Escribe tu pregunta sobre Karate..." />
      <button id="agentSend">Enviar</button>
    </div>
  </div>

  <!-- CREATE FEATURE TAB -->
  <div class="panel" id="panel-create">
    <h2>Crear Feature</h2>
    <p class="subtitle">Pega un curl, contrato OpenAPI/Swagger, colección Postman o texto descriptivo para generar un .feature completo.</p>
    <div class="card">
      <label for="createType">Tipo de entrada</label>
      <select id="createType">
        <option value="curl">cURL</option>
        <option value="swagger">Contrato OpenAPI / Swagger (JSON/YAML)</option>
        <option value="postman">Colección Postman (JSON)</option>
        <option value="text">Texto descriptivo</option>
      </select>
      <label for="createInput">Entrada</label>
      <textarea id="createInput" placeholder="Pega aquí tu curl, contrato, colección o descripción..."></textarea>
      <label for="createContext">Contexto adicional (opcional)</label>
      <p style="font-size:11px; color:var(--muted); margin-bottom:6px;">Agrega instrucciones o información extra para la generación. Por ejemplo: pega un body response de ejemplo para que la IA valide sus campos, indica qué validaciones específicas necesitas, o describe reglas de negocio que deben cubrirse.</p>
      <textarea id="createContext" placeholder="Ej: El response es: {&quot;id&quot;: 1, &quot;name&quot;: &quot;John&quot;, &quot;email&quot;: &quot;john@test.com&quot;}&#10;&#10;O instrucciones como: Añade validaciones de schema, verifica que el email tenga formato válido, incluye un Scenario Outline con datos de prueba..." style="min-height:60px"></textarea>
      <div class="btn-row">
        <button id="createBtn">Generar Feature</button>
        <button id="createCopyBtn" class="secondary" style="display:none">Copiar al clipboard</button>
      </div>
    </div>
    <div id="createResult" style="display:none">
      <h3>Feature generado</h3>
      <div class="code-preview" id="createCode"></div>
    </div>
  </div>

  <!-- ANALYZE FEATURE TAB -->
  <div class="panel" id="panel-analyze">
    <h2>Analizar Feature</h2>
    <p class="subtitle">Analiza el archivo .feature abierto actualmente. Obtén cobertura, riesgos y scenarios propuestos.</p>
    <div class="card">
      <div class="btn-row">
        <button id="analyzeBtn">Analizar Feature Activo</button>
      </div>
    </div>
    <div id="analyzeResult" style="display:none">
      <div class="analysis-result" id="analyzeContent"></div>
    </div>
  </div>

  <!-- MOCK SERVER TAB -->
  <div class="panel" id="panel-mock">
    <h2>Mock Server Local</h2>
    <p class="subtitle">Servidor HTTP local para simular APIs. Configura rutas con respuestas fijas.</p>
    <div class="card">
      <div class="btn-row" style="align-items:center; margin-bottom:12px;">
        <button id="mockStartBtn" class="success">Iniciar</button>
        <button id="mockStopBtn" class="danger" style="display:none">Detener</button>
        <span id="mockStatus" class="status stopped">Detenido</span>
      </div>
      <h3>Agregar ruta</h3>
      <div style="display:grid; grid-template-columns: 100px 1fr; gap:8px; margin-bottom:12px;">
        <select id="mockMethod"><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select>
        <input id="mockPath" placeholder="/api/users" style="margin-bottom:0" />
      </div>
      <div style="display:grid; grid-template-columns: 80px 1fr; gap:8px; margin-bottom:12px;">
        <input id="mockStatusCode" type="number" value="200" style="margin-bottom:0" />
        <input id="mockHeaders" placeholder='Content-Type: application/json' style="margin-bottom:0" />
      </div>
      <textarea id="mockBody" placeholder='{"message": "mock response"}' style="min-height:80px"></textarea>
      <button id="mockAddRoute" class="secondary">Agregar ruta</button>
    </div>
    <div class="card">
      <h3>Rutas configuradas</h3>
      <table class="routes-table">
        <thead><tr><th>Método</th><th>Path</th><th>Status</th><th></th></tr></thead>
        <tbody id="mockRoutesBody"><tr><td colspan="4" style="color:var(--muted)">Sin rutas configuradas</td></tr></tbody>
      </table>
    </div>
    <div class="card">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
        <h3 style="margin:0">Monitoreo en tiempo real</h3>
        <button id="mockRecordBtn" class="success" style="font-size:11px; padding:5px 12px;">Grabar sesión</button>
        <button id="mockStopRecordBtn" class="danger" style="font-size:11px; padding:5px 12px; display:none;">Detener grabación</button>
        <button id="mockGenFeatureBtn" class="secondary" style="font-size:11px; padding:5px 12px; display:none;">Generar .feature</button>
        <span id="mockRecordingBadge" style="display:none; font-size:11px; color:#ff5252; font-weight:700;">● REC</span>
        <span style="flex:1"></span>
        <button id="mockClearLogBtn" class="secondary" style="font-size:11px; padding:5px 10px;">Limpiar</button>
      </div>
      <div id="mockLogContainer" style="max-height:300px; overflow-y:auto; border:1px solid var(--border); border-radius:6px; font-size:12px;">
        <table class="routes-table" style="margin:0;">
          <thead><tr><th style="width:50px">Hora</th><th style="width:60px">Método</th><th>Path</th><th style="width:40px">Status</th><th>Body</th></tr></thead>
          <tbody id="mockLogBody"><tr><td colspan="5" style="color:var(--muted)">Esperando requests...</td></tr></tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- SETTINGS TAB -->
  <div class="panel" id="panel-settings">
    <h2>Configuración de IA</h2>
    <p class="subtitle">Configura el proveedor y modelo de IA para todas las funcionalidades.</p>
    <div class="card">
      <label for="cfgProvider">Proveedor</label>
      <select id="cfgProvider">
        <option value="gemini">Google Gemini</option>
        <option value="openai">OpenAI</option>
        <option value="anthropic">Anthropic (Claude)</option>
        <option value="ollama">Ollama (local)</option>
      </select>
      <label for="cfgApiKey">API Key</label>
      <input type="password" id="cfgApiKey" placeholder="Tu API Key" />
      <button id="cfgValidate" class="secondary" style="margin-bottom:12px; width:100%;">Validar API Key y obtener modelos</button>
      <p id="cfgStatus" style="margin-bottom:12px; font-size:12px; color:var(--muted)"></p>
      <label for="cfgModel">Modelo</label>
      <select id="cfgModel"><option value="">— Valida la key para ver modelos disponibles —</option></select>
      <label for="cfgBaseUrl">URL Base (opcional)</label>
      <input id="cfgBaseUrl" placeholder="Para Ollama: http://localhost:11434" />
      <label for="cfgMockPort">Puerto Mock Server</label>
      <input id="cfgMockPort" type="number" value="9876" />
      <div class="btn-row" style="margin-top:8px;">
        <button id="cfgSave">Guardar configuración</button>
      </div>
    </div>
    <p style="margin-top:16px; font-size:11px; color:var(--muted); text-align:center;">Proyecto Open Source creado por Felipe Farias A. — farias3felipe@gmail.com</p>
  </div>
</div>

<script nonce="${nonce}">
const vscode = acquireVsCodeApi();

// Tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  });
});

// --- AGENT ---
const agentMessages = document.getElementById('agentMessages');
const agentInput = document.getElementById('agentInput');
const agentSend = document.getElementById('agentSend');

function addChatMsg(text, role) {
  const div = document.createElement('div');
  div.className = 'chat-msg ' + role;
  div.innerHTML = role === 'assistant' ? formatMarkdown(text) : escapeHtml(text);
  agentMessages.appendChild(div);
  agentMessages.scrollTop = agentMessages.scrollHeight;
}

agentSend.addEventListener('click', () => sendAgentMsg());
agentInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendAgentMsg(); });

function sendAgentMsg() {
  const msg = agentInput.value.trim();
  if (!msg) return;
  addChatMsg(msg, 'user');
  agentInput.value = '';
  agentSend.disabled = true;
  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  agentMessages.appendChild(spinner);
  vscode.postMessage({ type: 'agentChat', payload: { message: msg } });
}

// --- CREATE FEATURE ---
const createBtn = document.getElementById('createBtn');
const createCopyBtn = document.getElementById('createCopyBtn');
createBtn.addEventListener('click', () => {
  const input = document.getElementById('createInput').value.trim();
  const inputType = document.getElementById('createType').value;
  const context = document.getElementById('createContext').value.trim();
  if (!input) return;
  createBtn.disabled = true;
  createBtn.textContent = 'Generando...';
  vscode.postMessage({ type: 'generateFeature', payload: { input, inputType, context } });
});
createCopyBtn.addEventListener('click', () => {
  const code = document.getElementById('createCode').textContent;
  navigator.clipboard.writeText(code);
  createCopyBtn.textContent = 'Copiado!';
  setTimeout(() => createCopyBtn.textContent = 'Copiar al clipboard', 1500);
});

// --- ANALYZE ---
document.getElementById('analyzeBtn').addEventListener('click', () => {
  const btn = document.getElementById('analyzeBtn');
  btn.disabled = true;
  btn.textContent = 'Analizando...';
  vscode.postMessage({ type: 'analyzeFeature', payload: {} });
});

// --- MOCK SERVER ---
document.getElementById('mockStartBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerStart' });
});
document.getElementById('mockStopBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerStop' });
});
document.getElementById('mockAddRoute').addEventListener('click', () => {
  const method = document.getElementById('mockMethod').value;
  const path = document.getElementById('mockPath').value.trim();
  const status = parseInt(document.getElementById('mockStatusCode').value) || 200;
  const body = document.getElementById('mockBody').value;
  if (!path) return;
  vscode.postMessage({ type: 'mockServerAddRoute', payload: { method, path, status, body, headers: {} } });
  document.getElementById('mockPath').value = '';
  document.getElementById('mockBody').value = '';
});

// Monitoring
document.getElementById('mockRecordBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerStartRecording' });
});
document.getElementById('mockStopRecordBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerStopRecording' });
});
document.getElementById('mockGenFeatureBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerGenerateFeature', payload: {} });
});
document.getElementById('mockClearLogBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'mockServerClearLog' });
  document.getElementById('mockLogBody').innerHTML = '<tr><td colspan="5" style="color:var(--muted)">Esperando requests...</td></tr>';
});

// --- SETTINGS ---
document.getElementById('cfgValidate').addEventListener('click', () => {
  const cfg = getConfigFromForm();
  document.getElementById('cfgStatus').textContent = 'Validando...';
  vscode.postMessage({ type: 'validateKey', payload: cfg });
});
document.getElementById('cfgSave').addEventListener('click', () => {
  const cfg = getConfigFromForm();
  vscode.postMessage({ type: 'saveConfig', payload: cfg });
});

function getConfigFromForm() {
  return {
    provider: document.getElementById('cfgProvider').value,
    apiKey: document.getElementById('cfgApiKey').value,
    model: document.getElementById('cfgModel').value,
    baseUrl: document.getElementById('cfgBaseUrl').value,
    mockServerPort: parseInt(document.getElementById('cfgMockPort').value) || 9876,
  };
}

// Load config on start.
vscode.postMessage({ type: 'getConfig' });

// --- MESSAGE HANDLER ---
window.addEventListener('message', (event) => {
  const { type, payload } = event.data;
  switch (type) {
    case 'config':
      document.getElementById('cfgProvider').value = payload.provider;
      document.getElementById('cfgApiKey').value = payload.apiKey;
      document.getElementById('cfgBaseUrl').value = payload.baseUrl;
      document.getElementById('cfgMockPort').value = payload.mockServerPort;
      // Set model: if it's a saved value, add it as option so it shows.
      const modelSel = document.getElementById('cfgModel');
      if (payload.model) {
        const exists = Array.from(modelSel.options).some(o => o.value === payload.model);
        if (!exists) {
          const opt = document.createElement('option');
          opt.value = payload.model;
          opt.textContent = payload.model;
          modelSel.insertBefore(opt, modelSel.firstChild);
        }
        modelSel.value = payload.model;
      }
      break;
    case 'configSaved':
      document.getElementById('cfgStatus').innerHTML = '<span style="color:var(--success)">Configuración guardada</span>';
      break;
    case 'validateResult':
      if (payload.success) {
        const modelSelect = document.getElementById('cfgModel');
        const currentModel = modelSelect.value;
        modelSelect.innerHTML = '';
        payload.models.forEach(m => {
          const opt = document.createElement('option');
          opt.value = m;
          opt.textContent = m;
          if (m === currentModel) opt.selected = true;
          modelSelect.appendChild(opt);
        });
        document.getElementById('cfgStatus').innerHTML = '<span style="color:var(--success)">✓ Credenciales válidas · ' + payload.models.length + ' modelos disponibles</span>';
      } else {
        document.getElementById('cfgStatus').innerHTML = '<span style="color:#d32f2f">' + escapeHtml(payload.error) + '</span>';
      }
      break;
    case 'agentResponse':
      agentMessages.querySelector('.spinner')?.remove();
      agentSend.disabled = false;
      addChatMsg(payload.answer, 'assistant');
      break;
    case 'featureGenerated':
      createBtn.disabled = false;
      createBtn.textContent = 'Generar Feature';
      document.getElementById('createResult').style.display = 'block';
      document.getElementById('createCode').textContent = payload.feature;
      createCopyBtn.style.display = 'inline-block';
      break;
    case 'analysisResult':
      const analyzeBtn = document.getElementById('analyzeBtn');
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = 'Analizar Feature Activo';
      document.getElementById('analyzeResult').style.display = 'block';
      document.getElementById('analyzeContent').innerHTML = formatMarkdown(payload.analysis);
      break;
    case 'mockServerStatus':
      if (payload.running) {
        document.getElementById('mockStartBtn').style.display = 'none';
        document.getElementById('mockStopBtn').style.display = 'inline-block';
        document.getElementById('mockStatus').className = 'status running';
        document.getElementById('mockStatus').textContent = 'Puerto ' + payload.port;
      } else {
        document.getElementById('mockStartBtn').style.display = 'inline-block';
        document.getElementById('mockStopBtn').style.display = 'none';
        document.getElementById('mockStatus').className = 'status stopped';
        document.getElementById('mockStatus').textContent = 'Detenido';
      }
      break;
    case 'mockServerRoutes':
      renderRoutes(payload.routes);
      break;
    case 'mockServerNewRequest':
      appendLogEntry(payload.entry);
      break;
    case 'mockServerLog':
      renderFullLog(payload.log);
      break;
    case 'mockServerRecordingStatus':
      if (payload.recording) {
        document.getElementById('mockRecordBtn').style.display = 'none';
        document.getElementById('mockStopRecordBtn').style.display = 'inline-block';
        document.getElementById('mockRecordingBadge').style.display = 'inline';
        document.getElementById('mockGenFeatureBtn').style.display = 'none';
      } else {
        document.getElementById('mockRecordBtn').style.display = 'inline-block';
        document.getElementById('mockStopRecordBtn').style.display = 'none';
        document.getElementById('mockRecordingBadge').style.display = 'none';
        if (payload.session && payload.session.length > 0) {
          document.getElementById('mockGenFeatureBtn').style.display = 'inline-block';
        }
      }
      break;
    case 'mockServerFeatureGenerated':
      // Feature was opened in a new editor by the extension.
      break;
    case 'command':
      if (payload?.command === 'analyzeCurrentFile') {
        document.querySelector('[data-tab="analyze"]').click();
        document.getElementById('analyzeBtn').click();
      }
      break;
  }
});

function renderRoutes(routes) {
  const tbody = document.getElementById('mockRoutesBody');
  if (!routes || routes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="color:var(--muted)">Sin rutas configuradas</td></tr>';
    return;
  }
  const port = document.getElementById('cfgMockPort').value || '9876';
  let html = '';
  routes.forEach(function(r) {
    const curl = buildCurl(r, port);
    html += '<tr><td class="method">' + r.method + '</td><td>' + escapeHtml(r.path) + '</td><td>' + r.status + '</td><td><button class="danger" style="padding:3px 8px;font-size:11px" data-remove-id="' + r.id + '">x</button></td></tr>';
    html += '<tr><td colspan="4" style="padding:2px 8px 8px;border-bottom:1px solid var(--border)"><code style="font-size:11px;color:var(--muted);word-break:break-all;cursor:pointer" title="Click para copiar">' + escapeHtml(curl) + '</code></td></tr>';
  });
  tbody.innerHTML = html;
  // Attach event listeners.
  tbody.querySelectorAll('[data-remove-id]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      removeRoute(btn.getAttribute('data-remove-id'));
    });
  });
  tbody.querySelectorAll('code').forEach(function(el) {
    el.addEventListener('click', function() {
      navigator.clipboard.writeText(el.textContent);
      el.style.color = 'var(--success)';
      setTimeout(function() { el.style.color = 'var(--muted)'; }, 1000);
    });
  });
}

function buildCurl(route, port) {
  let curl = 'curl -X ' + route.method + " 'http://localhost:" + port + route.path + "'";
  if (route.headers && route.headers['Content-Type']) {
    curl += " -H 'Content-Type: " + route.headers['Content-Type'] + "'";
  }
  if (route.method !== 'GET' && route.method !== 'DELETE') {
    curl += " -d '...'";
  }
  return curl;
}

function removeRoute(id) {
  vscode.postMessage({ type: 'mockServerRemoveRoute', payload: { id } });
}

function escapeHtml(s) {
  return String(s).replace(new RegExp('&', 'g'),'&amp;').replace(new RegExp('<', 'g'),'&lt;').replace(new RegExp('>', 'g'),'&gt;').replace(new RegExp('"', 'g'),'&quot;');
}

function formatMarkdown(text) {
  if (!text) return '';
  let html = text;

  // Code blocks (triple backtick) — protect first.
  const codeBlocks = [];
  const cbRegex = new RegExp(String.fromCharCode(96).repeat(3) + '(\\\\w*)\\\\n([\\\\s\\\\S]*?)' + String.fromCharCode(96).repeat(3), 'g');
  html = html.replace(cbRegex, function(_, lang, code) {
    const idx = codeBlocks.length;
    codeBlocks.push('<pre><code>' + escapeHtml(code.trim()) + '</code></pre>');
    return '%%CODEBLOCK_' + idx + '%%';
  });

  // Escape remaining HTML.
  html = escapeHtml(html);

  // Restore code blocks.
  codeBlocks.forEach(function(block, i) {
    html = html.replace('%%CODEBLOCK_' + i + '%%', block);
  });

  // Inline code (single backtick).
  const icRegex = new RegExp(String.fromCharCode(96) + '([^' + String.fromCharCode(96) + ']+)' + String.fromCharCode(96), 'g');
  html = html.replace(icRegex, '<code>$1</code>');

  // Headings.
  html = html.replace(new RegExp('^####\\\\s+(.+)$', 'gm'), '<h4>$1<\\/h4>');
  html = html.replace(new RegExp('^###\\\\s+(.+)$', 'gm'), '<h3>$1<\\/h3>');
  html = html.replace(new RegExp('^##\\\\s+(.+)$', 'gm'), '<h2>$1<\\/h2>');
  html = html.replace(new RegExp('^#\\\\s+(.+)$', 'gm'), '<h1>$1<\\/h1>');

  // Bold and italic.
  html = html.replace(new RegExp('\\\\*\\\\*(.+?)\\\\*\\\\*', 'g'), '<strong>$1<\\/strong>');
  html = html.replace(new RegExp('\\\\*(.+?)\\\\*', 'g'), '<em>$1<\\/em>');

  // Horizontal rule.
  html = html.replace(new RegExp('^---$', 'gm'), '<hr>');

  // Blockquote.
  html = html.replace(new RegExp('^>\\\\s?(.+)$', 'gm'), '<blockquote>$1<\\/blockquote>');

  // Unordered list items.
  html = html.replace(new RegExp('^[-*]\\\\s+(.+)$', 'gm'), '<li>$1<\\/li>');
  // Ordered list items.
  html = html.replace(new RegExp('^\\\\d+\\\\.\\\\s+(.+)$', 'gm'), '<li>$1<\\/li>');
  // Wrap consecutive <li> in <ul>.
  html = html.replace(new RegExp('((?:<li>.*?<\\\\/li>\\\\s*)+)', 'g'), '<ul>$1<\\/ul>');

  // Paragraphs: double newlines become paragraph breaks.
  html = html.replace(new RegExp('\\\\n\\\\n+', 'g'), '<\\/p><p>');
  // Single newlines inside paragraphs become <br>.
  html = html.replace(new RegExp('\\\\n', 'g'), '<br>');
  // Wrap in paragraph.
  html = '<p>' + html + '<\\/p>';

  // Clean up empty paragraphs and paragraph around block elements.
  html = html.replace(new RegExp('<p>\\\\s*<\\\\/p>', 'g'), '');
  html = html.replace(new RegExp('<p>\\\\s*(<h[1-4]|<pre|<ul|<hr|<blockquote)', 'g'), '$1');
  html = html.replace(new RegExp('(<\\\\/h[1-4]>|<\\\\/pre>|<\\\\/ul>|<hr>|<\\\\/blockquote>)\\\\s*<\\\\/p>', 'g'), '$1');

  return html;
}

function appendLogEntry(entry) {
  const tbody = document.getElementById('mockLogBody');
  if (tbody.querySelector('td[colspan]')) {
    tbody.innerHTML = '';
  }
  const time = new Date(entry.timestamp).toLocaleTimeString('es', { hour12: false });
  const statusColor = entry.responseStatus < 400 ? 'var(--success)' : '#ff5252';
  const bodyPreview = entry.body ? entry.body.slice(0, 60) + (entry.body.length > 60 ? '...' : '') : '—';
  const row = document.createElement('tr');
  row.innerHTML =
    '<td style="color:var(--muted)">' + time + '</td>' +
    '<td class="method">' + entry.method + '</td>' +
    '<td>' + escapeHtml(entry.path) + (entry.query ? '?' + escapeHtml(entry.query) : '') + '</td>' +
    '<td style="color:' + statusColor + ';font-weight:700">' + entry.responseStatus + '</td>' +
    '<td style="color:var(--muted);font-size:11px">' + escapeHtml(bodyPreview) + '</td>';
  tbody.appendChild(row);
  const container = document.getElementById('mockLogContainer');
  container.scrollTop = container.scrollHeight;
}

function renderFullLog(log) {
  const tbody = document.getElementById('mockLogBody');
  if (!log || log.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--muted)">Esperando requests...</td></tr>';
    return;
  }
  tbody.innerHTML = '';
  log.forEach(entry => appendLogEntry(entry));
}
</script>
</body>
</html>`;
}

function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
