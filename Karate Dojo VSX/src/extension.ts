import * as vscode from 'vscode';
import { KarateWebviewProvider } from './webview/KarateWebviewProvider';
import { MockServer } from './mock/MockServer';

let mockServer: MockServer | undefined;

export function activate(context: vscode.ExtensionContext) {
  const provider = new KarateWebviewProvider(context.extensionUri, context);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('karateDojo.mainView', provider)
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('karateDojo.openPanel', () => {
      vscode.commands.executeCommand('karateDojo.mainView.focus');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('karateDojo.analyzeCurrentFile', () => {
      provider.sendCommand('analyzeCurrentFile');
    })
  );

  // Start mock server instance (lazy, controlled from webview).
  mockServer = new MockServer();
  context.subscriptions.push({ dispose: () => mockServer?.stop() });
  provider.setMockServer(mockServer);
}

export function deactivate() {
  mockServer?.stop();
}
