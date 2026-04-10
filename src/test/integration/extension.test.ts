import * as assert from 'assert';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';

async function createTempFile(fileName: string, contents: string): Promise<vscode.Uri> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'dirty-tab-cycle-'));
  const filePath = path.join(directory, fileName);
  await fs.writeFile(filePath, contents, 'utf8');
  return vscode.Uri.file(filePath);
}

async function openDirtyUntitled(contents: string, viewColumn?: vscode.ViewColumn): Promise<vscode.TextDocument> {
  const document = await vscode.workspace.openTextDocument({ content: contents, language: 'plaintext' });
  await vscode.window.showTextDocument(document, { preview: false, viewColumn });
  return document;
}

async function openCleanFile(fileName: string, contents: string, viewColumn?: vscode.ViewColumn): Promise<vscode.TextDocument> {
  const uri = await createTempFile(fileName, contents);
  const document = await vscode.workspace.openTextDocument(uri);
  await vscode.window.showTextDocument(document, { preview: false, viewColumn });
  return document;
}

async function openDirtyFile(fileName: string, contents: string, dirtyText: string, viewColumn?: vscode.ViewColumn): Promise<vscode.TextDocument> {
  const document = await openCleanFile(fileName, contents, viewColumn);
  const editor = await vscode.window.showTextDocument(document, { preview: false, viewColumn });
  await editor.edit((editBuilder) => {
    editBuilder.insert(document.lineAt(document.lineCount - 1).range.end, dirtyText);
  });
  return document;
}

function activeUri(): string | undefined {
  return vscode.window.activeTextEditor?.document.uri.toString();
}

async function closeAllEditorsWithoutSaving(): Promise<void> {
  for (let remaining = 0; remaining < 20; remaining += 1) {
    const activeTab = vscode.window.tabGroups.activeTabGroup.activeTab;

    if (!activeTab) {
      break;
    }

    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
  }

  await vscode.commands.executeCommand('workbench.action.closeAllEditors');
}

suite('extension integration', () => {
  teardown(async () => {
    await closeAllEditorsWithoutSaving();
    await vscode.commands.executeCommand('workbench.action.joinAllGroups');
  });

  test('cycles forward across dirty tabs and skips clean tabs', async () => {
    const firstDirty = await openDirtyUntitled('first');
    await openCleanFile('clean.txt', 'clean');
    const secondDirty = await openDirtyUntitled('second');

    await vscode.window.showTextDocument(firstDirty, { preview: false });
    await vscode.commands.executeCommand('dirtyTabCycle.cycleForward');

    assert.strictEqual(activeUri(), secondDirty.uri.toString());
  });

  test('cycles backward to the previous dirty tab', async () => {
    const firstDirty = await openDirtyUntitled('first');
    const secondDirty = await openDirtyUntitled('second');
    const thirdDirty = await openDirtyUntitled('third');

    await vscode.window.showTextDocument(thirdDirty, { preview: false });
    await vscode.commands.executeCommand('dirtyTabCycle.cycleBackward');

    assert.strictEqual(activeUri(), secondDirty.uri.toString());
    await vscode.window.showTextDocument(firstDirty, { preview: false });
  });

  test('wraps from the last dirty tab to the first dirty tab', async () => {
    const firstDirty = await openDirtyUntitled('first');
    await openCleanFile('clean.txt', 'clean');
    const lastDirty = await openDirtyUntitled('last');

    await vscode.window.showTextDocument(lastDirty, { preview: false });
    await vscode.commands.executeCommand('dirtyTabCycle.cycleForward');

    assert.strictEqual(activeUri(), firstDirty.uri.toString());
  });

  test('cycles across editor groups from left to right', async () => {
    const leftDirty = await openDirtyFile('left.txt', 'left', '\nleft dirty', vscode.ViewColumn.One);
    await vscode.commands.executeCommand('workbench.action.newGroupRight');
    const rightDirty = await openDirtyFile('right.txt', 'right', '\nright dirty', vscode.ViewColumn.Two);

    await vscode.window.showTextDocument(leftDirty, { preview: false, viewColumn: vscode.ViewColumn.One });
    await vscode.commands.executeCommand('dirtyTabCycle.cycleForward');

    assert.strictEqual(activeUri(), rightDirty.uri.toString());
  });
});