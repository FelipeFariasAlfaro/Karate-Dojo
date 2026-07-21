package com.hakalab.karate

object WebviewHtml {
    fun getContent(): String {
        val css = getCss()
        val body = getBody()
        val script = getScript()
        return """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>$css</style>
</head>
<body>
$body
<script>$script</script>
</body>
</html>"""
    }

    private fun getCss(): String = """
:root { --bg:#1e1e2e; --fg:#cdd6f4; --input-bg:#313244; --input-border:#45475a; --input-fg:#cdd6f4; --btn-bg:#e94560; --btn-fg:#fff; --secondary-btn:#45475a; --secondary-fg:#cdd6f4; --border:#45475a; --accent:#e94560; --success:#a6e3a1; --muted:#6c7086; --card-bg:#181825; --radius:8px; }
* { box-sizing:border-box; margin:0; padding:0; }
body { font-family:'JetBrains Mono','Segoe UI',sans-serif; font-size:13px; color:var(--fg); background:var(--bg); padding:0; }
.container { padding:10px; display:flex; flex-direction:column; height:100vh; }
.tabs { display:flex; gap:2px; border-bottom:1px solid var(--border); margin-bottom:10px; flex-shrink:0; overflow-x:auto; }
.tabs::-webkit-scrollbar { height:3px; }
.tabs::-webkit-scrollbar-thumb { background:var(--border); border-radius:2px; }
.tab { padding:10px 16px; cursor:pointer; color:var(--muted); border-bottom:2px solid transparent; font-size:12px; font-weight:500; white-space:nowrap; flex-shrink:0; }
.tab:hover { color:var(--fg); }
.tab.active { color:var(--accent); border-bottom-color:var(--accent); }
.panel { display:none; flex:1; overflow-y:auto; flex-direction:column; gap:10px; }
.panel.active { display:flex; }
.card { background:var(--card-bg); border:1px solid var(--border); border-radius:var(--radius); padding:12px; }
h2 { font-size:16px; font-weight:600; margin-bottom:4px; }
h3 { font-size:13px; font-weight:600; margin-bottom:8px; }
.subtitle { font-size:12px; color:var(--muted); margin-bottom:10px; }
label { display:block; font-size:12px; color:var(--muted); margin-bottom:4px; font-weight:500; }
input,select,textarea { width:100%; padding:6px 10px; border:1px solid var(--input-border); background:var(--input-bg); color:var(--input-fg); border-radius:6px; font-family:inherit; font-size:13px; margin-bottom:8px; resize:vertical; }
input:focus,select:focus,textarea:focus { outline:none; border-color:var(--accent); }
textarea { min-height:80px; }
button { padding:8px 16px; border:none; border-radius:6px; cursor:pointer; font-size:12px; font-weight:600; background:var(--btn-bg); color:var(--btn-fg); }
button:hover { opacity:0.9; }
button:disabled { opacity:0.5; cursor:not-allowed; }
button.secondary { background:var(--secondary-btn); color:var(--secondary-fg); }
button.danger { background:#d32f2f; color:#fff; }
button.success { background:#a6e3a1; color:#1e1e2e; }
.btn-row { display:flex; gap:8px; flex-wrap:wrap; }
.chat-messages { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:12px; padding:8px 0; min-height:200px; }
.chat-msg { padding:10px 14px; border-radius:var(--radius); max-width:90%; word-break:break-word; line-height:1.5; }
.chat-msg.user { background:var(--btn-bg); color:var(--btn-fg); align-self:flex-end; }
.chat-msg.assistant { background:var(--card-bg); border:1px solid var(--border); align-self:flex-start; }
.chat-msg pre { background:rgba(0,0,0,0.3); padding:8px; border-radius:4px; overflow-x:auto; margin:8px 0; font-size:12px; }
.chat-input-row { display:flex; gap:8px; margin-top:12px; flex-shrink:0; }
.chat-input-row input { flex:1; margin-bottom:0; }
.code-preview { background:var(--input-bg); border:1px solid var(--border); border-radius:6px; padding:12px; font-family:monospace; font-size:12px; white-space:pre-wrap; overflow-x:auto; max-height:400px; overflow-y:auto; line-height:1.5; }
.routes-table { width:100%; border-collapse:collapse; font-size:12px; }
.routes-table th { text-align:left; padding:8px; background:var(--input-bg); color:var(--muted); font-weight:600; border-bottom:1px solid var(--border); }
.routes-table td { padding:8px; border-bottom:1px solid var(--border); }
.routes-table .method { font-weight:700; font-family:monospace; }
.status { display:inline-block; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700; }
.status.running { background:rgba(166,227,161,0.2); color:var(--success); }
.status.stopped { background:rgba(255,87,34,0.2); color:#ff5722; }
.spinner { display:inline-block; width:14px; height:14px; border:2px solid var(--muted); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.analysis-result { line-height:1.8; font-size:13px; }
.analysis-result h1 { font-size:20px; font-weight:700; margin-top:24px; margin-bottom:8px; color:var(--accent); border-bottom:1px solid var(--border); padding-bottom:6px; }
.analysis-result h2 { font-size:16px; font-weight:700; margin-top:20px; margin-bottom:6px; }
.analysis-result h3 { font-size:14px; font-weight:600; margin-top:16px; margin-bottom:4px; }
.analysis-result p { margin-bottom:10px; }
.analysis-result ul,.analysis-result ol { margin-left:20px; margin-bottom:12px; }
.analysis-result li { margin-bottom:4px; }
.analysis-result code { background:rgba(255,255,255,0.06); padding:2px 6px; border-radius:4px; font-size:12px; color:#f38ba8; }
.analysis-result pre { background:rgba(0,0,0,0.3); padding:14px; border-radius:8px; overflow-x:auto; margin:12px 0; border:1px solid var(--border); }
.analysis-result pre code { background:none; padding:0; color:var(--fg); }
.analysis-result blockquote { border-left:3px solid var(--accent); padding:8px 14px; margin:12px 0; background:rgba(233,69,96,0.05); border-radius:0 6px 6px 0; }
.analysis-result hr { border:none; border-top:1px solid var(--border); margin:20px 0; }
.analysis-result strong { color:var(--fg); font-weight:700; }
"""

    private fun getBody(): String = """
<div class="container">
  <div class="tabs">
    <div class="tab active" data-tab="agent">Karate Agent</div>
    <div class="tab" data-tab="create">Crear Feature</div>
    <div class="tab" data-tab="analyze">Analizar Feature</div>
    <div class="tab" data-tab="mock">Mock Server</div>
    <div class="tab" data-tab="settings">Config</div>
  </div>
  <div class="panel active" id="panel-agent">
    <h2>Karate Agent</h2>
    <p class="subtitle">Preguntame sobre Karate Framework 2026.</p>
    <div class="chat-messages" id="agentMessages"></div>
    <div class="chat-input-row"><input type="text" id="agentInput" placeholder="Tu pregunta sobre Karate..." /><button id="agentSend">Enviar</button></div>
  </div>
  <div class="panel" id="panel-create">
    <h2>Crear Feature</h2>
    <p class="subtitle">Pega un curl, contrato o texto para generar un .feature completo.</p>
    <div class="card">
      <label>Tipo de entrada</label>
      <select id="createType"><option value="curl">cURL</option><option value="swagger">OpenAPI/Swagger</option><option value="postman">Postman Collection</option><option value="text">Texto descriptivo</option></select>
      <label>Entrada</label>
      <textarea id="createInput" placeholder="Pega aqui tu curl, contrato o descripcion..."></textarea>
      <label>Contexto adicional (opcional)</label>
      <p style="font-size:11px;color:var(--muted);margin-bottom:6px;">Pega un body response de ejemplo, indica validaciones especificas o reglas de negocio.</p>
      <textarea id="createContext" placeholder="Ej: El response es: {id: 1, name: 'John'}..." style="min-height:60px"></textarea>
      <div class="btn-row"><button id="createBtn">Generar Feature</button><button id="createCopyBtn" class="secondary" style="display:none">Copiar</button></div>
    </div>
    <div id="createResult" style="display:none"><h3>Feature generado</h3><div class="code-preview" id="createCode"></div></div>
  </div>
  <div class="panel" id="panel-analyze">
    <h2>Analizar Feature</h2>
    <p class="subtitle">Analiza el .feature abierto actualmente.</p>
    <div class="card"><div class="btn-row"><button id="analyzeBtn">Analizar Feature Activo</button></div></div>
    <div id="analyzeResult" style="display:none"><div class="analysis-result" id="analyzeContent"></div></div>
  </div>
  <div class="panel" id="panel-mock">
    <h2>Mock Server Local</h2>
    <p class="subtitle">Servidor HTTP local para simular APIs.</p>
    <div class="card">
      <div class="btn-row" style="align-items:center;margin-bottom:12px;"><button id="mockStartBtn" class="success">Iniciar</button><button id="mockStopBtn" class="danger" style="display:none">Detener</button><span id="mockStatus" class="status stopped">Detenido</span></div>
      <h3>Agregar ruta</h3>
      <div style="display:grid;grid-template-columns:100px 1fr;gap:8px;margin-bottom:8px;"><select id="mockMethod"><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select><input id="mockPath" placeholder="/api/users" style="margin-bottom:0" /></div>
      <div style="display:grid;grid-template-columns:80px 1fr;gap:8px;margin-bottom:8px;"><input id="mockStatusCode" type="number" value="200" style="margin-bottom:0" /><input id="mockHeaders" placeholder="Content-Type: application/json" style="margin-bottom:0" /></div>
      <textarea id="mockBody" placeholder='{"message":"mock response"}' style="min-height:60px"></textarea>
      <button id="mockAddRoute" class="secondary">Agregar ruta</button>
    </div>
    <div class="card"><h3>Rutas configuradas</h3><table class="routes-table"><thead><tr><th>Metodo</th><th>Path</th><th>Status</th><th></th></tr></thead><tbody id="mockRoutesBody"><tr><td colspan="4" style="color:var(--muted)">Sin rutas</td></tr></tbody></table></div>
    <div class="card">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;"><h3 style="margin:0">Monitoreo</h3><button id="mockRecordBtn" class="success" style="font-size:11px;padding:4px 10px">Grabar</button><button id="mockStopRecordBtn" class="danger" style="font-size:11px;padding:4px 10px;display:none">Detener</button><button id="mockGenFeatureBtn" class="secondary" style="font-size:11px;padding:4px 10px;display:none">Generar .feature</button><span id="mockRecordingBadge" style="display:none;font-size:11px;color:#f38ba8;font-weight:700">REC</span><span style="flex:1"></span><button id="mockClearLogBtn" class="secondary" style="font-size:11px;padding:4px 8px">Limpiar</button></div>
      <div id="mockLogContainer" style="max-height:250px;overflow-y:auto;border:1px solid var(--border);border-radius:6px;"><table class="routes-table" style="margin:0"><thead><tr><th>Hora</th><th>Metodo</th><th>Path</th><th>Status</th><th>Body</th></tr></thead><tbody id="mockLogBody"><tr><td colspan="5" style="color:var(--muted)">Esperando requests...</td></tr></tbody></table></div>
    </div>
  </div>
  <div class="panel" id="panel-settings">
    <h2>Configuracion de IA</h2>
    <p class="subtitle">Configura el proveedor y modelo de IA.</p>
    <div class="card">
      <label>Proveedor</label>
      <select id="cfgProvider"><option value="gemini">Google Gemini</option><option value="openai">OpenAI</option><option value="anthropic">Anthropic (Claude)</option><option value="ollama">Ollama (local)</option></select>
      <label>API Key</label>
      <input type="password" id="cfgApiKey" placeholder="Tu API Key" />
      <button id="cfgValidate" class="secondary" style="margin-bottom:8px;width:100%;">Validar API Key y obtener modelos</button>
      <p id="cfgStatus" style="margin-bottom:8px;font-size:12px;color:var(--muted)"></p>
      <label>Modelo</label>
      <select id="cfgModel"><option value="">Valida la key para ver modelos</option></select>
      <label>URL Base (opcional)</label>
      <input id="cfgBaseUrl" placeholder="Para Ollama: http://localhost:11434" />
      <label>Puerto Mock Server</label>
      <input id="cfgMockPort" type="number" value="9876" />
      <div class="btn-row" style="margin-top:8px;"><button id="cfgSave">Guardar</button></div>
    </div>
    <p style="margin-top:16px;font-size:11px;color:var(--muted);text-align:center;">Proyecto Open Source creado por Felipe Farias A. - farias3felipe@gmail.com</p>
  </div>
</div>
"""

    private fun getScript(): String = """
var vscode = window.vscode || { postMessage: function(msg) { if(window.postMessageToHost) window.postMessageToHost(JSON.stringify(msg)); } };

document.querySelectorAll('.tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active')});
    document.querySelectorAll('.panel').forEach(function(p){p.classList.remove('active')});
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  });
});

var agentMessages = document.getElementById('agentMessages');
document.getElementById('agentSend').addEventListener('click', sendAgent);
document.getElementById('agentInput').addEventListener('keydown', function(e){if(e.key==='Enter')sendAgent();});
function sendAgent(){var msg=document.getElementById('agentInput').value.trim();if(!msg)return;addMsg(msg,'user');document.getElementById('agentInput').value='';document.getElementById('agentSend').disabled=true;var s=document.createElement('div');s.className='spinner';agentMessages.appendChild(s);vscode.postMessage({type:'agentChat',payload:{message:msg}});}
function addMsg(text,role){var d=document.createElement('div');d.className='chat-msg '+role;d.innerHTML=role==='assistant'?formatMd(text):esc(text);agentMessages.appendChild(d);agentMessages.scrollTop=agentMessages.scrollHeight;}

document.getElementById('createBtn').addEventListener('click',function(){var input=document.getElementById('createInput').value.trim();var t=document.getElementById('createType').value;var ctx=document.getElementById('createContext').value.trim();if(!input)return;this.disabled=true;this.textContent='Generando...';vscode.postMessage({type:'generateFeature',payload:{input:input,inputType:t,context:ctx}});});
document.getElementById('createCopyBtn').addEventListener('click',function(){navigator.clipboard.writeText(document.getElementById('createCode').textContent);this.textContent='Copiado!';var b=this;setTimeout(function(){b.textContent='Copiar'},1500);});
document.getElementById('analyzeBtn').addEventListener('click',function(){this.disabled=true;this.textContent='Analizando...';vscode.postMessage({type:'analyzeFeature',payload:{}});});
document.getElementById('mockStartBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerStart'});});
document.getElementById('mockStopBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerStop'});});
document.getElementById('mockAddRoute').addEventListener('click',function(){var m=document.getElementById('mockMethod').value;var p=document.getElementById('mockPath').value.trim();var s=parseInt(document.getElementById('mockStatusCode').value)||200;var b=document.getElementById('mockBody').value;if(!p)return;vscode.postMessage({type:'mockServerAddRoute',payload:{method:m,path:p,status:s,body:b}});document.getElementById('mockPath').value='';document.getElementById('mockBody').value='';});
document.getElementById('mockRecordBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerStartRecording'});});
document.getElementById('mockStopRecordBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerStopRecording'});});
document.getElementById('mockGenFeatureBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerGenerateFeature',payload:{}});});
document.getElementById('mockClearLogBtn').addEventListener('click',function(){vscode.postMessage({type:'mockServerClearLog'});document.getElementById('mockLogBody').innerHTML='<tr><td colspan="5" style="color:var(--muted)">Esperando...</td></tr>';});
document.getElementById('cfgValidate').addEventListener('click',function(){document.getElementById('cfgStatus').textContent='Validando...';vscode.postMessage({type:'validateKey',payload:getCfg()});});
document.getElementById('cfgSave').addEventListener('click',function(){vscode.postMessage({type:'saveConfig',payload:getCfg()});});
function getCfg(){return{provider:document.getElementById('cfgProvider').value,apiKey:document.getElementById('cfgApiKey').value,model:document.getElementById('cfgModel').value,baseUrl:document.getElementById('cfgBaseUrl').value,mockServerPort:parseInt(document.getElementById('cfgMockPort').value)||9876};}
vscode.postMessage({type:'getConfig'});

window.addEventListener('message',function(event){
  var d=event.data;if(!d||!d.type)return;var p=d.payload||{};
  if(d.type==='config'){document.getElementById('cfgProvider').value=p.provider;document.getElementById('cfgApiKey').value=p.apiKey;document.getElementById('cfgBaseUrl').value=p.baseUrl;document.getElementById('cfgMockPort').value=p.mockServerPort;if(p.model){var sel=document.getElementById('cfgModel');var exists=false;for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===p.model)exists=true;}if(!exists){var o=document.createElement('option');o.value=p.model;o.textContent=p.model;sel.insertBefore(o,sel.firstChild);}sel.value=p.model;}}
  else if(d.type==='configSaved'){document.getElementById('cfgStatus').innerHTML='<span style="color:var(--success)">Guardado</span>';}
  else if(d.type==='validateResult'){if(p.success){var sel=document.getElementById('cfgModel');sel.innerHTML='';p.models.forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m;sel.appendChild(o);});document.getElementById('cfgStatus').innerHTML='<span style="color:var(--success)">OK - '+p.models.length+' modelos</span>';}else{document.getElementById('cfgStatus').innerHTML='<span style="color:#f38ba8">'+esc(p.error)+'</span>';}}
  else if(d.type==='agentResponse'){var sp=agentMessages.querySelector('.spinner');if(sp)sp.remove();document.getElementById('agentSend').disabled=false;addMsg(p.answer,'assistant');}
  else if(d.type==='featureGenerated'){var btn=document.getElementById('createBtn');btn.disabled=false;btn.textContent='Generar Feature';document.getElementById('createResult').style.display='block';document.getElementById('createCode').textContent=p.feature;document.getElementById('createCopyBtn').style.display='inline-block';}
  else if(d.type==='analysisResult'){var ab=document.getElementById('analyzeBtn');ab.disabled=false;ab.textContent='Analizar Feature Activo';document.getElementById('analyzeResult').style.display='block';document.getElementById('analyzeContent').innerHTML=formatMd(p.analysis);}
  else if(d.type==='mockServerStatus'){if(p.running){document.getElementById('mockStartBtn').style.display='none';document.getElementById('mockStopBtn').style.display='inline-block';document.getElementById('mockStatus').className='status running';document.getElementById('mockStatus').textContent='Puerto '+p.port;}else{document.getElementById('mockStartBtn').style.display='inline-block';document.getElementById('mockStopBtn').style.display='none';document.getElementById('mockStatus').className='status stopped';document.getElementById('mockStatus').textContent='Detenido';}}
  else if(d.type==='mockServerRoutes'){renderRoutes(p.routes);}
  else if(d.type==='mockServerNewRequest'){appendLog(p.entry);}
  else if(d.type==='mockServerRecordingStatus'){if(p.recording){document.getElementById('mockRecordBtn').style.display='none';document.getElementById('mockStopRecordBtn').style.display='inline-block';document.getElementById('mockRecordingBadge').style.display='inline';document.getElementById('mockGenFeatureBtn').style.display='none';}else{document.getElementById('mockRecordBtn').style.display='inline-block';document.getElementById('mockStopRecordBtn').style.display='none';document.getElementById('mockRecordingBadge').style.display='none';if(p.session&&p.session.length>0)document.getElementById('mockGenFeatureBtn').style.display='inline-block';}}
});

function renderRoutes(routes){var tb=document.getElementById('mockRoutesBody');if(!routes||routes.length===0){tb.innerHTML='<tr><td colspan="4" style="color:var(--muted)">Sin rutas</td></tr>';return;}var h='';routes.forEach(function(r){var port=document.getElementById('cfgMockPort').value||'9876';var curl="curl -X "+r.method+" 'http://localhost:"+port+r.path+"'";h+='<tr><td class="method">'+r.method+'</td><td>'+esc(r.path)+'</td><td>'+r.status+'</td><td><button class="danger" style="padding:3px 8px;font-size:11px" data-rid="'+r.id+'">x</button></td></tr>';h+='<tr><td colspan="4" style="padding:2px 8px 8px;border-bottom:1px solid var(--border)"><code style="font-size:11px;color:var(--muted);cursor:pointer" title="Click para copiar">'+esc(curl)+'</code></td></tr>';});tb.innerHTML=h;tb.querySelectorAll('[data-rid]').forEach(function(b){b.addEventListener('click',function(){vscode.postMessage({type:'mockServerRemoveRoute',payload:{id:b.dataset.rid}});});});}
function appendLog(e){var tb=document.getElementById('mockLogBody');if(tb.querySelector('td[colspan]'))tb.innerHTML='';var t=new Date(e.timestamp).toLocaleTimeString('es',{hour12:false});var sc=e.responseStatus<400?'var(--success)':'#f38ba8';var bp=e.body?e.body.substring(0,50):'';var r=document.createElement('tr');r.innerHTML='<td style="color:var(--muted)">'+t+'</td><td class="method">'+e.method+'</td><td>'+esc(e.path)+'</td><td style="color:'+sc+';font-weight:700">'+e.responseStatus+'</td><td style="color:var(--muted);font-size:11px">'+esc(bp)+'</td>';tb.appendChild(r);document.getElementById('mockLogContainer').scrollTop=99999;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function formatMd(text){if(!text)return'';var h=text;var blocks=[];h=h.replace(/```(\w*)\n([\s\S]*?)```/g,function(_,l,c){var i=blocks.length;blocks.push('<pre><code>'+esc(c.trim())+'</code></pre>');return'%%CB'+i+'%%';});h=esc(h);blocks.forEach(function(b,i){h=h.replace('%%CB'+i+'%%',b);});h=h.replace(/`([^`]+)`/g,'<code>$1</code>');h=h.replace(/^####\s+(.+)$/gm,'<h4>$1</h4>');h=h.replace(/^###\s+(.+)$/gm,'<h3>$1</h3>');h=h.replace(/^##\s+(.+)$/gm,'<h2>$1</h2>');h=h.replace(/^#\s+(.+)$/gm,'<h1>$1</h1>');h=h.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');h=h.replace(/\*(.+?)\*/g,'<em>$1</em>');h=h.replace(/^---$/gm,'<hr>');h=h.replace(/^>\s?(.+)$/gm,'<blockquote>$1</blockquote>');h=h.replace(/^[-*]\s+(.+)$/gm,'<li>$1</li>');h=h.replace(/^\d+\.\s+(.+)$/gm,'<li>$1</li>');h=h.replace(/((?:<li>.*?<\/li>\s*)+)/g,'<ul>$1</ul>');h=h.replace(/\n\n+/g,'</p><p>');h=h.replace(/\n/g,'<br>');h='<p>'+h+'</p>';h=h.replace(/<p>\s*<\/p>/g,'');return h;}
"""
}
