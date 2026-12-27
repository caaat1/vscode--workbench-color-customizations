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

1. Open the folder or workspace whose colors you want to change.
2. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run **Edit workbench.colorCustomizations**.

## What the panel does

- **Dimmed** letters, groups and rows hold no color of yours, so the ones that do stand out even while the list is folded.
- **Hover** over a letter or a group to see what is in it without opening it.
- **Search** finds properties by name or by description.
- **Edit** a color in its hex field, or with the sliders that open below when you click into the field or on the square that shows the color. The sliders adjust red, green, blue and opacity. Choose RGB, HSL or HWB in the panel's settings to give each slider its number, and the hex value follows both. An `rgb()`, `hsl()` or `hwb()` color pasted into the field turns into hex. Typing stops once a hex color has its eight digits.
- **Opacity warning**: some colors lie over content and must let it show through. A mark beside such a color turns to the warning color above 80% opacity, and to a warning sign when it is fully opaque.
- **Set to default** gives a color VS Code's built-in value, whatever your theme says. **Remove** drops your customization, so the theme decides again.
- **Export to Clipboard** and **Import from Clipboard**, in the menu, carry a set of colors to another project. An import replaces the colors already there.

## Where colors are saved

Colors go into the workspace's settings: `.vscode/settings.json`, or the `.code-workspace` file when one is open.

- Comments and all other settings in that file stay as they are.
- Before each save, the file is copied into `.workbench-color-customization-backup` beside it. The very first copy is kept, along with the three latest.
- User settings are never changed. A color set only there is shown, and editing it creates a copy for the workspace.
- Colors set for one theme only (`"[Default Dark Modern]": { … }`) are kept, but the panel doesn't show them yet. It names those themes at the top.
- With no folder open, or in a workspace of several folders that isn't saved yet, there is no place to save colors to, so the panel opens read-only and says why.
- When you change the settings by hand while the panel is open, run the command again to see it.
- A project whose colors are written by [hwb-workbench](https://github.com/caaat1/npm--workbench-color-customizations--hwb) opens read-only, because its settings file is generated.

## Settings

| Setting                   | What it does                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Data Source**           | `live` (the default) edits your workspace's colors, `mock` a built-in sample to try, never saved                           |
| **Commit Mode**           | `immediate` (the default) saves as you type or let go of a slider, `onBlurOrEnter` when you press Enter or leave the field |
| **Immediate Debounce Ms** | How long typing must pause before `immediate` saves, in milliseconds (300 by default)                                      |
| **Representation**        | What the sliders adjust: `hex` (the default: red, green and blue without numbers), `rgb`, `hsl` or `hwb`                   |

The gear button in the panel changes **Commit Mode** and **Representation** too, and opens the rest.

## Requirements

VS Code 1.125 or later.

## License

Apache-2.0, copyright 2026 Konstantin Golov: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
