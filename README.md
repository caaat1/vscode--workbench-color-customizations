# Workbench Color Editor

Change the colors of VS Code's own interface (title bar, side bar, tabs, status bar and the rest) in a panel, instead of typing hex values into `settings.json`.

![Searching for the title bar's color and dragging its hue: the window turns from violet to blue and pink, then the status bar turns orange](image/slider.gif)

## In short

1. Install the extension, and open the folder or workspace whose colors you want to change.
2. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run **Edit workbench.colorCustomizations**.
3. Find a color, click on its line and move a slider. The window takes the new color as soon as it is saved.

What you get:

- **Every color in one list**: about a thousand, each with its description, searchable by name and by description.
- **Sliders** for red, green, blue and opacity, or with numbers for RGB, HSL or HWB.
- **Saved as you go** into the project's `.vscode/settings.json` (or its `.code-workspace` file), with your comments and other settings left as they are. Your User settings are never changed. [More](#where-colors-are-saved)
- **A backup before every save.**
- **Always up to date**: colors you change in the settings by hand show in the open panel at once.

That is enough to start. The rest of this page is the full guide.

## Finding a color

![The folded list: the letters that hold no color of yours are dimmed](image/list.png)

The panel lists the colors VS Code lets you set through [`workbench.colorCustomizations`](https://code.visualstudio.com/docs/configure/themes#_customize-a-color-theme), sorted by letter and, below that, by group: `statusBar.background` is under **S**, in `statusBar`.

- **Dimmed or not**: a letter, group or color is at full strength when you have set something in it, and dimmed when you haven't. You can see where your colors are while the list is still folded.
- **Hover** over a letter or a group to see what is in it without opening it, and over a color's name to read its description.
- **Search** filters the list to the colors whose name or description contains every word you type, in any order: `title activeb` finds `titleBar.activeBackground`. It says how many colors it found by each. Clearing the search brings the list back as you left it.
- **Expand all** and **Collapse all** have a way back: the same button then returns to the groups you had open.
- **Letter buttons** above and below the list jump to the letters that are out of view. They are dimmed the same way.

A color marked ❓ isn't in the extension's list. It may come from another extension or a newer VS Code, or be a typing mistake.

## Changing a color

![The panel with a color being changed in HSL](image/panel.png)

Click anywhere on a color's line, and its sliders open below, with the cursor in its hex field.

- **Type** a hex color, with or without `#`. Short forms such as `#fc0` work too.
- **Paste** an `rgb()`, `hsl()` or `hwb()` color, and it turns into hex.
- **Slide** red, green, blue and opacity. With **RGB**, **HSL** or **HWB** chosen behind the gear button, each slider also gets a number you can type. Colors are saved as hex in every case.
- **Enter** saves and leaves the field. A value that isn't a color is shaken instead, and never saved.
- **Escape** brings back the color the row had when you entered it, even if a change has been saved since.

By default a color is saved shortly after you stop typing, or when you let go of a slider. If you'd rather decide yourself, choose saving **on Enter or leaving the field** behind the gear button.

### Default or remove

The two buttons beside each color do different things:

- **Set to default** (↺) uses VS Code's built-in color, whatever your theme says.
- **Remove** (✕) drops your color, so the theme decides again.

### Colors that must stay see-through

Some colors lie over text or other content, such as the highlight of a selection. If they are opaque, they hide what is under them. The panel marks these colors: the mark changes color above 80% opacity, and becomes a warning sign when the color is fully opaque. Type six digits for such a color, and the panel adds a see-through opacity for you.

## Taking colors to another project

In the menu, **Export to Clipboard** copies your colors as JSON, and **Import from Clipboard** puts them into the project you have open. An import **replaces** the colors already there. It takes only the colors themselves, not a whole `settings.json`. If anything in the clipboard isn't a valid color, nothing is imported and the panel tells you which entry is wrong.

## Where colors are saved

Colors go into `.vscode/settings.json` in your folder, or into the `.code-workspace` file when you have one open. They apply to that project only.

Your **User settings are never changed**. A color set only there is shown too, and editing it makes a copy for the project.

### Backups

Before each save, the settings file is copied into a folder named `.workbench-color-customization-backup` beside it. For `.vscode/settings.json`, that is `.vscode/.workbench-color-customization-backup`. The folder keeps the three latest copies, and the very first one, whose name starts with `genesis`. Git ignores the folder, and the copies end in `.json.backup`, so that linters leave them alone.

To go back, open a copy and paste its content over the settings file. The open panel follows as soon as you save.

You can delete the folder at any time. You lose only the copies in it, and the next save starts a new folder, with a new first copy.

### When the panel is read-only

The panel says at the top why it can't save:

- No folder is open.
- The workspace has several folders and isn't saved as a file yet.
- The project's colors are generated by [workbench-color-customizations-hwb](https://github.com/caaat1/npm--workbench-color-customizations--hwb), which would overwrite any change.

If the settings file has unsaved changes or isn't valid JSON, the panel doesn't touch it and asks you to save or fix it first.

## Settings

| Setting         | What it does                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Color Model** | What the sliders adjust: `hex` (the default: red, green and blue without numbers), `rgb`, `hsl` or `hwb`                 |
| **Commit Mode** | `immediate` (the default) saves as you type or let go of a slider, `onBlurOrEnter` when you press Enter or leave the row |
| **Data Source** | `live` (the default) edits your workspace's colors, `mock` a built-in sample to try, never saved                         |
| **Save Delay**  | How long to wait after you stop typing before `immediate` saves, in milliseconds (300 by default)                        |

The gear button in the panel changes **Color Model** and **Commit Mode** too, and opens the rest.

## Known limits

- Colors set for one theme only (`"[Default Dark Modern]": { … }`) are kept, but can't be edited yet. The panel names those themes at the top.
- The extension has been tried on Windows only. It should work on macOS and Linux as well: if it doesn't, please [open an issue](https://github.com/caaat1/vscode--workbench-color-customizations/issues).

## Requirements

VS Code 1.125 or later.

## More extensions

I also make these:

- [Mark & Pin Files](https://marketplace.visualstudio.com/items?itemName=fibber.mark-files-plus): mark files in the explorer with a push pin, a symbol or a color, and see them all in one list.
- [Empty File & Folder Highlighter](https://marketplace.visualstudio.com/items?itemName=fibber.empty-file-highlighter-plus): see in the explorer which files and folders are empty.
- [Lock/Unlock All Editor Groups](https://marketplace.visualstudio.com/items?itemName=fibber.lock-all-groups): keep files from opening in the wrong place by locking all editor groups at once, floating windows included.

See all my extensions on the [Marketplace](https://marketplace.visualstudio.com/publishers/fibber) or on [Open VSX](https://open-vsx.org/namespace/fibber).

## Building from source

With Node 24 and [pnpm](https://pnpm.io), `pnpm install` and `pnpm run package` write a `.vsix` file into `vsix/`.

## License

Apache-2.0, copyright 2026 Konstantin Golov: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
