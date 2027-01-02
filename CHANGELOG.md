# Changelog

All notable changes to Workbench Color Editor. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

An open panel closes when the extensions restart, for example after an update. It used to stay open and look alive, but the colors you changed in it were no longer saved. Open it again with the same command.

To do this, the extension starts with VS Code, once the window is ready. It used to start when you first opened the panel.

The panel takes its background from VS Code's theme. It used to follow the light or dark mode of your system, so with a light theme on a dark system the list was dark text on a nearly black page.

## [0.3.19] - 2027-01-02

The extension runs on VS Code 1.101 and later. It used to ask for 1.125, newer than it needs.

The readme says where the backup folder is, and that you can delete it at any time.

## [0.3.18] - 2026-12-30

The opacity slider shows what it does: its path fades from see-through into the color itself, and its knob has the color of the other sliders, inside a white ring. It used to be grey all over, and at full opacity it looked disabled.

The settings behind the gear button and the menu beside it close when you click anywhere else in VS Code. They used to close only on a click inside the panel.

## [0.3.16] - 2026-12-30

The extension works in Restricted Mode, in folders you haven't trusted. VS Code used to disable it there, and its command was missing from the Command Palette.

The readme says near its top which file your colors are saved in, and that your User settings are never changed.

## [0.3.15] - 2026-12-29

The readme's animation shows the word-by-word search, and the readme links to the author's extensions on Open VSX too. The extension itself is unchanged.

## [0.3.14] - 2026-12-28

The search takes your text word by word: it finds the colors whose name or description contains every word, in any order. `status background` used to find nothing, since no color contains exactly that.

A search shows the matching colors alone. The other colors of their groups used to stay in the list.

The read-only message says more clearly how to change the colors, with the whole command for the terminal.

A search no longer marks the last letter of a name by mistake.

## [0.3.12] - 2026-12-28

The setting **Immediate Debounce Ms** is now called **Save Delay**. A value set under the earlier name keeps working until you set the new one.

## [0.3.11] - 2026-12-28

A slider used with the mouse is outlined in the focus color of the theme. The outline used to be orange in every theme.

## [0.3.10] - 2026-12-28

The border of a button lights up under the pointer.

## [0.3.8] - 2026-12-28

The read-only message sets the path of the palette file apart: in narrower letters, on a background of its own.

The input boxes and drop-down lists have a border that stands out from the background. In some themes, such as Dark Modern, it was close to invisible.

## [0.3.6] - 2026-12-27

The read-only message names the palette's command by its new name, `workbench-color-customizations-hwb write`.

The letter buttons above and below the list are dimmed like the letters in it: full strength when you have set a color below that letter, dimmed when you haven't.

## [0.3.5] - 2026-12-27

The README links to the author's other extensions. Nothing else has changed.

## [0.3.4] - 2026-12-27

The backup copies of the settings file end in `.json.backup`, in place of `.json`, so that linters no longer check them. Copies from earlier versions are renamed at the next save.

The search box has a tooltip saying what its text does: it filters the list.

An open panel becomes read-only as soon as a TypeScript palette appears in the project, and editable again when the palette goes. It used to notice only at the next change of the settings.

## [0.3.3] - 2026-12-27

A click anywhere on the line of a color opens its sliders and puts the cursor into its field. A click between two sliders no longer closes them.

## [0.3.2] - 2026-12-27

The first public version.

### Fixed

- A click on something below an open color reaches it. The sliders used to close under the mouse, and the click was lost.
- The sliders of a color open and close smoothly, instead of all at once.

## [0.3.1] - 2026-12-27

Never published on the Marketplace. The name on the Marketplace, its description and its keywords now say which parts of the window the colors belong to.

## [0.3.0] - 2026-12-27

Never published on the Marketplace.

### Changed

- The open panel shows colors changed in the settings file by hand, without a new start.
- Opening a letter or a group near the bottom scrolls the list far enough to show what it holds.
- The scroll buttons slow down before they reach the end of the list, instead of stopping short at full speed.

## [0.2.0] - 2026-12-27

Never published on the Marketplace.

### Added

- A panel with every color of VS Code's interface that `workbench.colorCustomizations` can set, each with its description, grouped by name and searchable.
- A hex field for each color, with a slider for each part of the color, and number fields beside them when the panel is set to RGB, HSL or HWB.
- Colors are saved into the workspace's settings, one at a time, with every comment kept and a backup made before each save.
- A warning for colors that hide the content under them.
- Export to and import from the clipboard.

[Unreleased]: https://github.com/caaat1/vscode--workbench-color-customizations/compare/v0.3.19...HEAD
[0.2.0]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.2.0
[0.3.0]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.0
[0.3.1]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.1
[0.3.2]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.2
[0.3.3]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.3
[0.3.4]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.4
[0.3.5]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.5
[0.3.6]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.6
[0.3.8]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.8
[0.3.10]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.10
[0.3.11]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.11
[0.3.12]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.12
[0.3.14]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.14
[0.3.15]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.15
[0.3.16]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.16
[0.3.18]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.18
[0.3.19]: https://github.com/caaat1/vscode--workbench-color-customizations/releases/tag/v0.3.19
