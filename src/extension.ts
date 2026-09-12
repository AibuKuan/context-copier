import * as vscode from 'vscode';

async function getSelectedFiles(selectedFile: vscode.Uri, allSelectedFiles: vscode.Uri[]): Promise<vscode.Uri[]> {
    if (allSelectedFiles && allSelectedFiles.length > 0) {
        return allSelectedFiles;
    }
    if (selectedFile) {
        return [selectedFile];
    }
    vscode.window.showErrorMessage('No files selected.');
    return [];
}

async function processFiles(filesToProcess: vscode.Uri[], includeErrors: boolean) {
    let combinedText = '';

    for (const fileUri of filesToProcess) {
        try {
            const relativePath = vscode.workspace.asRelativePath(fileUri);
            const fileData = await vscode.workspace.fs.readFile(fileUri);
            const content = new TextDecoder().decode(fileData);

            let errorText = '';
            if (includeErrors) {
                const diagnostics = vscode.languages.getDiagnostics(fileUri);
                const errors = diagnostics.filter(
                    diag => diag.severity === vscode.DiagnosticSeverity.Error
                );

                if (errors.length > 0) {
                    errorText = 'Errors:\n';
                    for (const err of errors) {
                        const line = err.range.start.line + 1;
                        errorText += `- Line ${line}: ${err.message}\n`;
                    }
                    errorText += '\n';
                }
            }

            combinedText += `File: ${relativePath}\n${errorText}\`\`\`\n${content}\n\`\`\`\n\n`;
        } catch (error) {
            console.error(`Failed to read file: ${fileUri.fsPath}`, error);
        }
    }

    if (combinedText) {
        await vscode.env.clipboard.writeText(combinedText.trim());
        vscode.window.showInformationMessage(`Copied context for ${filesToProcess.length} file(s) to clipboard.`);
    }
}

export function activate(context: vscode.ExtensionContext) {
    const copyContext = vscode.commands.registerCommand(
        'context-copier.copyContext',
        async (selectedFile: vscode.Uri, allSelectedFiles: vscode.Uri[]) => {
            const files = await getSelectedFiles(selectedFile, allSelectedFiles);
            if (files.length > 0) {
                await processFiles(files, false);
            }
        }
    );

    const copyContextWithErrors = vscode.commands.registerCommand(
        'context-copier.copyContextWithErrors',
        async (selectedFile: vscode.Uri, allSelectedFiles: vscode.Uri[]) => {
            const files = await getSelectedFiles(selectedFile, allSelectedFiles);
            if (files.length > 0) {
                await processFiles(files, true);
            }
        }
    );

    context.subscriptions.push(copyContext, copyContextWithErrors);
}

export function deactivate() {}