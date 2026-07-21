import * as vscode from 'vscode';
import { getWebviewContent } from './html';
import { AiProviderFactory } from '../ai/AiProviderFactory';
import { handleMessage } from './messageHandler';
import { MockServer } from '../mock/MockServer';

export class KarateWebviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'karateDojo.mainView';
  private _view?: vscode.WebviewView;
  private _mockServer?: MockServer;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _context: vscode.ExtensionContext
  ) {}

  public setMockServer(server: MockServer) {
    this._mockServer = server;
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = getWebviewContent(webviewView.webview, this._extensionUri);

    webviewView.webview.onDidReceiveMessage(async (message) => {
      await handleMessage(message, webviewView.webview, this._context, this._mockServer);
    });
  }

  public sendCommand(command: string, data?: any) {
    this._view?.webview.postMessage({ type: 'command', command, data });
  }
}
