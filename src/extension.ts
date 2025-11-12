import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
  console.log("Lambda Replacer Activated!");

  const disposable = vscode.workspace.onDidChangeTextDocument((event) => {
    const editor = vscode.window.activeTextEditor;
    if (!editor || event.document !== editor.document) return;

    const exts = vscode.workspace
      .getConfiguration("lambdaSymbolReplacer")
      .get<string[]>("extensions", [".rkt", ".scm"]);
    const fileLower = editor.document.fileName.toLowerCase();
    if (!exts.some((ext) => fileLower.endsWith(ext.toLowerCase()))) return;

    event.contentChanges.forEach((change) => {
      const text = change.text;

      // Only trigger when a space, newline, or punctuation is typed
      if (/[\s()\[\]{};.,]/.test(text)) {
        const pos = change.range.start;
        const line = editor.document.lineAt(pos.line).text;

        // Find 'lambda' before the cursor
        const lambdaRegex = /\blambda\b/g;
        let match;
        while ((match = lambdaRegex.exec(line)) !== null) {
          const start = new vscode.Position(pos.line, match.index);
          const end = new vscode.Position(
            pos.line,
            match.index + match[0].length
          );
          editor.edit((editBuilder) => {
            editBuilder.replace(new vscode.Range(start, end), "λ");
          });
        }
      }
    });
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
