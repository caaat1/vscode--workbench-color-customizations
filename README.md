# workbench-color-customizations

Edit the colors of VS Code's own interface (title bar, side bar, tabs, status bar and the rest) in a panel, instead of typing hex values into `settings.json`.

The panel lists the colors VS Code lets you set through [`workbench.colorCustomizations`](https://code.visualstudio.com/docs/configure/themes#_customize-a-color-theme), about a thousand of them, each with its description. Change one, and the window takes the new color as soon as it is saved.

## Getting started

The extension isn't on the Marketplace yet, so build it from this repo with Node 24 and [pnpm](https://pnpm.io):

```sh
pnpm install
pnpm run package
```

This writes a `.vsix` file into `vsix/`. In VS Code's Extensions view, open the **…** menu and choose **Install from VSIX…**.

Then:

1. In Settings, search for `workbench-color-customization` and set **Data Source** to `live`. Until you do, the panel edits a built-in sample and your real colors stay untouched.
2. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run **Edit workbench.colorCustomizations**.

## What the panel does

- **Search** finds a color by its name or by its description.
- **Edit** a color as text, in hex, RGB or HSL, or with sliders for red, green, blue and opacity that open when you click into its field.
- **Set to default** gives a color VS Code's built-in value, whatever your theme says. **Remove** drops your customization, so the theme decides again.
- **Export to Clipboard** and **Import from Clipboard**, in the menu, carry a set of colors to another project. An import replaces the colors already there.

## Where colors are saved

Colors go into the workspace's settings: `.vscode/settings.json`, or the `.code-workspace` file when one is open.

- Comments and all other settings in that file stay as they are.
- Before each save, the file is copied into `.workbench-color-customization-backup` beside it. The very first copy is kept, along with the three latest.
- User settings are never changed. A color set only there is shown, and editing it creates a copy for the workspace.
- A project whose colors are written by [hwb-workbench](https://github.com/caaat1/npm--workbench-color-customizations--hwb) opens read-only, because its settings file is generated.

## Settings

| Setting                   | What it does                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Data Source**           | `mock` (the default) edits the built-in sample, `live` your workspace's colors                                             |
| **Commit Mode**           | `immediate` (the default) saves as you type or let go of a slider, `onBlurOrEnter` when you press Enter or leave the field |
| **Immediate Debounce Ms** | How long typing must pause before `immediate` saves, in milliseconds (300 by default)                                      |

## Requirements

VS Code 1.125 or later.

## License

Apache-2.0, copyright 2026 Konstantin Golov: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
