import * as vscode from 'vscode';
import { cycleDirtyTab } from './navigation';

async function runCycle(direction: 'forward' | 'backward'): Promise<void> {
  await cycleDirtyTab(direction);
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('dirtyTabCycle.cycleForward', async () => {
      await runCycle('forward');
    }),
    vscode.commands.registerCommand('dirtyTabCycle.cycleBackward', async () => {
      await runCycle('backward');
    })
  );
}

export function deactivate(): void {}