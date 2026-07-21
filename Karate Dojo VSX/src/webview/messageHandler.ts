import * as vscode from 'vscode';
import { AiProviderFactory } from '../ai/AiProviderFactory';
import { KarateKnowledge } from '../knowledge/KarateKnowledge';
import { FeatureGenerator } from '../features/FeatureGenerator';
import { FeatureAnalyzer } from '../features/FeatureAnalyzer';
import { MockServer } from '../mock/MockServer';

const knowledge = new KarateKnowledge();

export async function handleMessage(
  message: any,
  webview: vscode.Webview,
  context: vscode.ExtensionContext,
  mockServer?: MockServer
) {
  const { type, payload } = message;

  switch (type) {
    case 'getConfig': {
      const config = vscode.workspace.getConfiguration('karateDojo');
      webview.postMessage({
        type: 'config',
        payload: {
          provider: config.get<string>('provider', 'gemini'),
          model: config.get<string>('model', 'gemini-2.0-flash'),
          apiKey: config.get<string>('apiKey', ''),
          baseUrl: config.get<string>('baseUrl', ''),
          mockServerPort: config.get<number>('mockServerPort', 9876),
        }
      });
      break;
    }

    case 'saveConfig': {
      const config = vscode.workspace.getConfiguration('karateDojo');
      const { provider, model, apiKey, baseUrl, mockServerPort } = payload;
      await config.update('provider', provider, vscode.ConfigurationTarget.Global);
      await config.update('model', model, vscode.ConfigurationTarget.Global);
      await config.update('apiKey', apiKey, vscode.ConfigurationTarget.Global);
      await config.update('baseUrl', baseUrl, vscode.ConfigurationTarget.Global);
      if (mockServerPort) {
        await config.update('mockServerPort', mockServerPort, vscode.ConfigurationTarget.Global);
      }
      webview.postMessage({ type: 'configSaved' });
      vscode.window.showInformationMessage('Karate Dojo: Configuración guardada.');
      break;
    }

    case 'validateKey': {
      try {
        const ai = AiProviderFactory.create(payload);
        const models = await ai.listModels();
        webview.postMessage({ type: 'validateResult', payload: { success: true, models } });
      } catch (err: any) {
        webview.postMessage({ type: 'validateResult', payload: { success: false, error: err.message } });
      }
      break;
    }

    case 'agentChat': {
      try {
        const config = vscode.workspace.getConfiguration('karateDojo');
        const ai = AiProviderFactory.fromConfig(config);
        const relevantDocs = knowledge.search(payload.message, 8);
        const contextBlock = relevantDocs.map(d => d.content).join('\n---\n');
        const systemPrompt =
          `Eres un experto en Karate Framework (versión 2026). Responde en español, ` +
          `de forma clara y con ejemplos de código cuando corresponda.\n\n` +
          `CONTEXTO DEL FRAMEWORK:\n${contextBlock}`;
        const answer = await ai.chat(systemPrompt, payload.message);
        webview.postMessage({ type: 'agentResponse', payload: { answer } });
      } catch (err: any) {
        webview.postMessage({ type: 'agentResponse', payload: { answer: `Error: ${err.message}` } });
      }
      break;
    }

    case 'generateFeature': {
      try {
        const config = vscode.workspace.getConfiguration('karateDojo');
        const ai = AiProviderFactory.fromConfig(config);
        const generator = new FeatureGenerator(ai, knowledge);
        const feature = await generator.generate(payload.input, payload.inputType, payload.context);
        webview.postMessage({ type: 'featureGenerated', payload: { feature } });
      } catch (err: any) {
        webview.postMessage({ type: 'featureGenerated', payload: { feature: `# Error: ${err.message}` } });
      }
      break;
    }

    case 'analyzeFeature': {
      try {
        const config = vscode.workspace.getConfiguration('karateDojo');
        const ai = AiProviderFactory.fromConfig(config);
        const analyzer = new FeatureAnalyzer(ai, knowledge);
        const editor = vscode.window.activeTextEditor;
        const content = editor ? editor.document.getText() : payload.content || '';
        if (!content.trim()) {
          webview.postMessage({ type: 'analysisResult', payload: { analysis: 'No hay contenido para analizar. Abre un archivo .feature.' } });
          break;
        }
        const analysis = await analyzer.analyze(content);
        webview.postMessage({ type: 'analysisResult', payload: { analysis } });
      } catch (err: any) {
        webview.postMessage({ type: 'analysisResult', payload: { analysis: `Error: ${err.message}` } });
      }
      break;
    }

    case 'mockServerStart': {
      if (mockServer) {
        const config = vscode.workspace.getConfiguration('karateDojo');
        const port = config.get<number>('mockServerPort', 9876);
        mockServer.onRequest((entry) => {
          webview.postMessage({ type: 'mockServerNewRequest', payload: { entry } });
        });
        await mockServer.start(port);
        webview.postMessage({ type: 'mockServerStatus', payload: { running: true, port } });
        vscode.window.showInformationMessage(`Mock Server iniciado en puerto ${port}`);
      }
      break;
    }

    case 'mockServerStop': {
      if (mockServer) {
        mockServer.stop();
        webview.postMessage({ type: 'mockServerStatus', payload: { running: false } });
      }
      break;
    }

    case 'mockServerAddRoute': {
      if (mockServer) {
        mockServer.addRoute(payload.method, payload.path, payload.status, payload.body, payload.headers);
        webview.postMessage({ type: 'mockServerRoutes', payload: { routes: mockServer.getRoutes() } });
      }
      break;
    }

    case 'mockServerRemoveRoute': {
      if (mockServer) {
        mockServer.removeRoute(payload.id);
        webview.postMessage({ type: 'mockServerRoutes', payload: { routes: mockServer.getRoutes() } });
      }
      break;
    }

    case 'mockServerGetRoutes': {
      if (mockServer) {
        webview.postMessage({ type: 'mockServerRoutes', payload: { routes: mockServer.getRoutes() } });
      }
      break;
    }

    case 'mockServerGetLog': {
      if (mockServer) {
        webview.postMessage({ type: 'mockServerLog', payload: { log: mockServer.getRequestLog() } });
      }
      break;
    }

    case 'mockServerClearLog': {
      if (mockServer) {
        mockServer.clearLog();
        webview.postMessage({ type: 'mockServerLog', payload: { log: [] } });
      }
      break;
    }

    case 'mockServerStartRecording': {
      if (mockServer) {
        mockServer.startRecording();
        webview.postMessage({ type: 'mockServerRecordingStatus', payload: { recording: true } });
        vscode.window.showInformationMessage('Mock Server: Grabación iniciada');
      }
      break;
    }

    case 'mockServerStopRecording': {
      if (mockServer) {
        const session = mockServer.stopRecording();
        webview.postMessage({ type: 'mockServerRecordingStatus', payload: { recording: false, session } });
      }
      break;
    }

    case 'mockServerGenerateFeature': {
      if (mockServer) {
        const feature = mockServer.generateFeatureFromSession(payload?.session);
        webview.postMessage({ type: 'mockServerFeatureGenerated', payload: { feature } });
        // Also open it in a new editor.
        const doc = await vscode.workspace.openTextDocument({ content: feature, language: 'feature' });
        await vscode.window.showTextDocument(doc, { preview: false });
      }
      break;
    }
  }
}
