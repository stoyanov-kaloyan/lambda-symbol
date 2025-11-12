import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
  const lambdaDecoration = vscode.window.createTextEditorDecorationType({
    before: { contentText: "λ", color: "#ffcc00" },
    textDecoration: "none; opacity: 0;", // Hide actual text
  });

  function getConfiguredExtensions(): string[] {
    const config = vscode.workspace.getConfiguration("lambdaSymbolReplacer");
    return config.get<string[]>("extensions", [".rkt", ".scm"]);
  }

  function shouldDecorate(document: vscode.TextDocument): boolean {
    const exts = getConfiguredExtensions();
    return exts.some((ext) => document.fileName.endsWith(ext));
  }

  function updateDecorations(editor: vscode.TextEditor) {
    if (!editor || !shouldDecorate(editor.document)) {
      editor.setDecorations(lambdaDecoration, []); // clear if not applicable
      return;
    }

    const text = editor.document.getText();
    const regex = /\blambda\b/g;
    const decorations: vscode.DecorationOptions[] = [];

    let match;
    while ((match = regex.exec(text))) {
      const start = editor.document.positionAt(match.index);
      const end = editor.document.positionAt(match.index + match[0].length);
      decorations.push({ range: new vscode.Range(start, end) });
    }

    editor.setDecorations(lambdaDecoration, decorations);
  }

  function triggerUpdate(editor?: vscode.TextEditor) {
    if (editor) {
      updateDecorations(editor);
    }
  }

  vscode.workspace.onDidChangeConfiguration((event) => {
    if (event.affectsConfiguration("lambdaSymbolReplacer.extensions")) {
      triggerUpdate(vscode.window.activeTextEditor);
    }
  });

  vscode.window.onDidChangeActiveTextEditor(
    triggerUpdate,
    null,
    context.subscriptions
  );
  vscode.workspace.onDidChangeTextDocument(
    (event) => {
      if (
        vscode.window.activeTextEditor &&
        event.document === vscode.window.activeTextEditor.document
      ) {
        updateDecorations(vscode.window.activeTextEditor);
      }
    },
    null,
    context.subscriptions
  );

  if (vscode.window.activeTextEditor) {
    updateDecorations(vscode.window.activeTextEditor);
  }
}

export function deactivate() {}
