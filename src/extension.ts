import * as vscode from 'vscode';
import * as path from 'path';
import { GeminiCLI } from './gemini_cli';

export function activate(context: vscode.ExtensionContext) {
    console.log('Gemini Dual-Pilot is now active!');

    let disposable = vscode.commands.registerCommand('gemini-dual-pilot.openDashboard', () => {
        DualPilotPanel.createOrShow(context.extensionUri);
    });

    context.subscriptions.push(disposable);

    if (vscode.window.registerWebviewViewProvider) {
        context.subscriptions.push(
            vscode.window.registerWebviewViewProvider(
                'gemini-dual-pilot.dashboard',
                new DualPilotViewProvider(context.extensionUri)
            )
        );
    }
}

class DualPilotViewProvider implements vscode.WebviewViewProvider {
    constructor(private readonly _extensionUri: vscode.Uri) {}

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'checkAuth': {
                    const isAuthenticated = await GeminiCLI.checkAuth();
                    webviewView.webview.postMessage({ type: 'authStatus', value: isAuthenticated });
                    break;
                }
                case 'delegatePrompt': {
                    const response = await GeminiCLI.prompt(data.value);
                    webviewView.webview.postMessage({ type: 'promptResult', value: response });
                    break;
                }
            }
        });
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist-webview', 'assets', 'index.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist-webview', 'assets', 'index.css'));

        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link href="${styleUri}" rel="stylesheet">
                <title>Gemini Dual-Pilot</title>
            </head>
            <body>
                <div id="root"></div>
                <script type="module" src="${scriptUri}"></script>
            </body>
            </html>`;
    }
}

class DualPilotPanel {
    public static currentPanel: DualPilotPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];

    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
    }

    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;

        if (DualPilotPanel.currentPanel) {
            DualPilotPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'dualPilotDashboard',
            'Gemini Dual-Pilot Dashboard',
            column || vscode.ViewColumn.One,
            { enableScripts: true, localResourceRoots: [extensionUri] }
        );

        DualPilotPanel.currentPanel = new DualPilotPanel(panel, extensionUri);
    }

    public dispose() {
        DualPilotPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) { x.dispose(); }
        }
    }
}

export function deactivate() {}
