# Dirty Tab Cycle

Dirty Tab Cycle adds two VS Code commands that move through open unsaved editors in tab order with wraparound.

## Commands

- `Dirty Tab Cycle: Next Unsaved Editor`
- `Dirty Tab Cycle: Previous Unsaved Editor`

These commands are contributed through the Command Palette and can be bound to keyboard shortcuts.

## Suggested keybindings

```json
[
  {
    "key": "alt+]",
    "command": "dirtyTabCycle.cycleForward"
  },
  {
    "key": "alt+[",
    "command": "dirtyTabCycle.cycleBackward"
  }
]
```

## Behavior

- Scans open tabs from left to right.
- Includes all editor groups, ordered left to right.
- Skips clean tabs.
- Wraps at the ends.
- Supports standard text editors, including untitled editors.

## Development

```bash
npm install
npm test
```