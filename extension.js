const vscode = require("vscode");
const path = require("path");
const { spawn } = require("child_process");
const http = require("http");

const APP_PORT = 3002;
const APP_URL = `http://127.0.0.1:${APP_PORT}`;

let serverProcess;

function waitForServer(timeoutMs = 15000) {
    const startedAt = Date.now();
    return new Promise((resolve, reject) => {
        const probe = () => {
            const request = http.get(`${APP_URL}/api/health`, response => {
                response.resume();
                if (response.statusCode && response.statusCode < 500) {
                    resolve();
                } else {
                    retry();
                }
            });
            request.on("error", retry);
            request.setTimeout(500, () => {
                request.destroy();
                retry();
            });
        };
        const retry = () => {
            if (Date.now() - startedAt >= timeoutMs) {
                reject(new Error("The IngredientAI server did not become ready."));
            } else {
                setTimeout(probe, 250);
            }
        };
        probe();
    });
}

function startApp(context) {
    if (serverProcess) return Promise.resolve();

    const projectRoot = path.resolve(__dirname, "../..");
    serverProcess = spawn(process.execPath, [path.join(projectRoot, "server.js")], {
        cwd: projectRoot,
        detached: false,
        stdio: "ignore",
        env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }
    });

    serverProcess.on("exit", () => {
        serverProcess = undefined;
    });

    context.subscriptions.push({
        dispose: () => {
            if (serverProcess && !serverProcess.killed) serverProcess.kill();
        }
    });

    return waitForServer();
}

function webviewHtml(appUrl) {
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src http://127.0.0.1:3002 http://localhost:3002; style-src 'unsafe-inline'; img-src http://127.0.0.1:3002 http://localhost:3002 data:;">
    <style>
        html, body, iframe { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; background: #0b0d0c; }
        iframe { border: 0; }
        .loading { height: 100%; display: grid; place-items: center; color: #aeb7b1; font: 13px sans-serif; background: #0b0d0c; }
    </style>
</head>
<body>
    <iframe id="app" src="${appUrl}" title="AI Ingredient Scanner"></iframe>
</body>
</html>`;
}

class ScannerViewProvider {
    constructor(context) {
        this.context = context;
    }

    resolveWebviewView(webviewView) {
        webviewView.webview.options = { enableScripts: true };
        webviewView.webview.html = this.loadingHtml();

        startApp(this.context)
            .then(() => {
                webviewView.webview.html = webviewHtml(APP_URL);
            })
            .catch(error => {
                webviewView.webview.html = this.errorHtml(error.message);
            });
    }

    loadingHtml() {
        return '<!DOCTYPE html><html><body style="background:#0b0d0c;color:#b8c2bc;font-family:sans-serif;height:100vh;margin:0;display:grid;place-items:center">Starting IngredientAI…</body></html>';
    }

    errorHtml(message) {
        return `<!DOCTYPE html><html><body style="background:#0b0d0c;color:#f1f4f2;font-family:sans-serif;padding:24px"><h3>IngredientAI could not start</h3><p>${message}</p><p>Run the app dependencies and ensure port 3002 is available.</p></body></html>`;
    }
}

function activate(context) {
    const provider = new ScannerViewProvider(context);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider("ingredientAi.open", provider)
    );

    context.subscriptions.push(
        vscode.commands.registerCommand("ingredientAi.open", async () => {
            await vscode.commands.executeCommand("workbench.view.extension.ingredient-ai");
        })
    );
}

function deactivate() {
    if (serverProcess && !serverProcess.killed) serverProcess.kill();
}

module.exports = { activate, deactivate };
