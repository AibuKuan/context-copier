import * as vscode from 'vscode';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    const disposable = vscode.commands.registerCommand(
        'context-copier.copyContext', 
        async (selectedFile: vscode.Uri, allSelectedFiles: vscode.Uri[]) => {
            
            let filesToProcess: vscode.Uri[] = [];

            if (allSelectedFiles && allSelectedFiles.length > 0) {
                filesToProcess = allSelectedFiles;
            } else if (selectedFile) {
                filesToProcess = [selectedFile];
            } else {
                vscode.window.showErrorMessage('No files selected.');
                return;
            }

            let combinedText = '';

            for (const fileUri of filesToProcess) {
                try {
                    const relativePath = vscode.workspace.asRelativePath(fileUri);
                    const fileData = await vscode.workspace.fs.readFile(fileUri);
                    const content = new TextDecoder().decode(fileData);

                    combinedText += `File: ${relativePath}\n\`\`\`\n${content}\n\`\`\`\n\n`;
                } catch (error) {
                    console.error(`Failed to read file: ${fileUri.fsPath}`, error);
                }
            }

            if (combinedText) {
                await vscode.env.clipboard.writeText(combinedText.trim());
                vscode.window.showInformationMessage(`Copied context for ${filesToProcess.length} file(s) to clipboard.`);
            }
        }
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}