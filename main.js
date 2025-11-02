const vscode = require('vscode');
const cp = require('child_process');

function activate(context) {
  const disposable = vscode.languages.registerDocumentFormattingEditProvider('python', {
    provideDocumentFormattingEdits(document) {
      const yapfPath = vscode.workspace.getConfiguration('pyFormatter').get('yapf', 'yapf');
      const args = vscode.workspace.getConfiguration('pyFormatter').get('args', []);
      const text = document.getText();
      return new Promise((resolve, reject) => {
        const proc = cp.spawn(yapfPath, args, { shell: true });
        let stdout = '';
        let stderr = '';
        proc.stdin.write(text);
        proc.stdin.end();
        proc.stdout.on('data', data => stdout += data);
        proc.stderr.on('data', data => stderr += data);
        proc.on('close', code => {
          if (code === 0) {
            const fullRange = new vscode.Range(
              document.positionAt(0),
              document.positionAt(text.length)
            );
            resolve([vscode.TextEdit.replace(fullRange, stdout)]);
          } else {
            vscode.window.showErrorMessage(`YAPF failed: ${stderr}`);
            reject();
          }
        });
      });
    }
  });

  context.subscriptions.push(disposable);
}

exports.activate = activate;
