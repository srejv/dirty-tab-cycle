import * as vscode from 'vscode';
import { Direction, findTargetIndex } from './selection';

interface OrderedTab {
  group: vscode.TabGroup;
  tab: vscode.Tab;
}

function getGroupSortValue(group: vscode.TabGroup): number {
  return typeof group.viewColumn === 'number' ? group.viewColumn : Number.MAX_SAFE_INTEGER;
}

export function getOrderedTabs(tabGroups: readonly vscode.TabGroup[]): OrderedTab[] {
  return [...tabGroups]
    .sort((left, right) => getGroupSortValue(left) - getGroupSortValue(right))
    .flatMap((group) => group.tabs.map((tab) => ({ group, tab })));
}

export function getActiveTabIndex(orderedTabs: readonly OrderedTab[]): number {
  return orderedTabs.findIndex(({ group, tab }) => group.isActive && tab.isActive);
}

export function isSupportedDirtyTab(tab: vscode.Tab): tab is vscode.Tab & { input: vscode.TabInputText } {
  return tab.isDirty && tab.input instanceof vscode.TabInputText;
}

export function findTargetTab(
  orderedTabs: readonly OrderedTab[],
  activeIndex: number,
  direction: Direction
): OrderedTab | undefined {
  const targetIndex = findTargetIndex(
    orderedTabs.map(({ tab }) => ({ isDirty: isSupportedDirtyTab(tab) })),
    activeIndex,
    direction
  );

  return targetIndex >= 0 ? orderedTabs[targetIndex] : undefined;
}

export async function cycleDirtyTab(direction: Direction): Promise<boolean> {
  const orderedTabs = getOrderedTabs(vscode.window.tabGroups.all);
  const activeIndex = getActiveTabIndex(orderedTabs);
  const target = findTargetTab(orderedTabs, activeIndex, direction);

  if (!target) {
    return false;
  }

  if (!(target.tab.input instanceof vscode.TabInputText)) {
    return false;
  }

  const document = await vscode.workspace.openTextDocument(target.tab.input.uri);
  await vscode.window.showTextDocument(document, {
    viewColumn: target.group.viewColumn,
    preview: false,
    preserveFocus: false
  });

  return true;
}