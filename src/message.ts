function writeMatchCount(count: number): string {
  if (count === 1) {
    return '1 match'
  }
  return `${String(count)} matches`
}

function writeFound(total: number, byName: number): string {
  const count = writeMatchCount(total)
  if (total === byName) {
    return count
  }
  const byDescription = String(total - byName)
  return `${count} (${String(byName)} by name, ${byDescription} by description)`
}

const paletteCommand = 'pnpm exec workbench-color-customizations-hwb write'

const message = {
  about: {
    description: (text: string): string => ` — ${text}`,
    registry: (lastVerified: string, version: string): string =>
      `\nColor registry last verified: ${lastVerified} (VS Code ${version})`,
    title: (name: string, version: string): string => `${name} v${version}`,
    versionUnknown: '?',
  },
  branchHint: {
    walkThrough:
      'Distinct from "walkthrough" (all lowercase) — that one is the ' +
      "walkthrough step UI's own heading color. This camelCase branch is " +
      "the Interactive Playground's embedded editor background. Both real " +
      'VS Code color IDs, not a typo.',
    walkthrough:
      'Distinct from "walkThrough" (camelCase) — that one is the ' +
      "Interactive Playground's embedded editor background. This " +
      "all-lowercase branch is the walkthrough step UI's own heading " +
      'color. Both real VS Code color IDs, not a typo.',
  },
  error: {
    folderMissing:
      'No folder is open, so there is no place to save colors to. ' +
      'Open a folder first.',
    importFailed: (reason: string): string =>
      `Failed to import from clipboard: ${reason}`,
    importNoColor: (key: string, value: string): string =>
      `Invalid value for "${key}": expected "default" or a hex color ` +
      `like "#ff0000" or "#ff0000ff", got "${value}".`,
    importNoJson: (reason: string): string =>
      `Clipboard content is not valid JSON: ${reason}`,
    importNoObject:
      'Clipboard content must be a JSON object of colorId → value pairs.',
    importNoText: (key: string, type: string): string =>
      `Invalid value for "${key}": expected a string, got ${type}.`,
    importPath: (theme: string, key: string): string => `${theme} > ${key}`,
    loadFailed: (reason: string): string =>
      `Failed to load color branches: ${reason}`,
    paletteSource: (palette: string): string =>
      `This workspace's colors are written from ${palette}. ` +
      'Edit that file, then run "workbench-color-customizations-hwb write".',
    removeFailed: (reason: string): string =>
      `Failed to remove color: ${reason}`,
    saveFailed: (reason: string): string => `Failed to save color: ${reason}`,
    settingFailed: (reason: string): string =>
      `Failed to save the setting: ${reason}`,
    settingsInvalid: (file: string): string =>
      `${file} is not valid JSON. Fix it, then change the color again.`,
    settingsNoObject: 'The settings are not a valid JSON object.',
    settingsPathNoObject: (path: string): string => `${path} is no object.`,
    settingsUnsaved: (file: string): string =>
      `${file} has unsaved changes. Save it, then change the color again.`,
    workspaceUntitled:
      'This workspace is not saved yet, and VS Code would not show colors ' +
      'saved for it. Save it first, with File > Save Workspace As….',
  },
  information: {
    exported: 'Copied workbench.colorCustomizations to the clipboard.',
    fromUser: (key: string): string =>
      `"${key}" comes from your User settings, so the panel shows that color ` +
      'again. To be rid of it, remove it there.',
    imported: 'Imported workbench.colorCustomizations from the clipboard.',
  },
  page: {
    colorModel: {
      choice: { hex: 'hex', hsl: 'HSL', hwb: 'HWB', rgb: 'RGB' },
      label: 'Adjust colors with',
    },
    commitMode: {
      choice: {
        immediate: 'as you type',
        onBlurOrEnter: 'on Enter or leaving the field',
      },
      label: 'Save',
    },
    coverage: {
      known: (count: number, version: string): string =>
        `, ${String(count)} properties covered (VS Code ${version})`,
      nonStandard: (count: number): string =>
        ` (${String(count)} non-standard)`,
      shown: (branch: number, leaf: number): string =>
        `${String(branch)} branches + ${String(leaf)} base properties`,
      title: (lastVerified: string): string =>
        `List of properties last checked against VS Code on ${lastVerified}`,
    },
    empty: {
      after: ' found in the current configuration.',
      before: 'No ',
    },
    heading: 'workbench.colorCustomizations',
    headingTitle:
      "Colors are saved in this workspace's settings, for this project only",
    letter: {
      jump: (letter: string): string => `Jump to ${letter}`,
      probe: 'A',
    },
    menu: {
      about: 'About',
      exporting: 'Export to Clipboard',
      exportingTitle:
        'Copy the current workbench.colorCustomizations as JSON to the ' +
        'clipboard',
      help: 'Help',
      importing: 'Import from Clipboard',
      importingTitle:
        'Replace workbench.colorCustomizations with JSON from the clipboard ' +
        '— paste only that object itself, not a whole settings.json',
      label: 'More options',
      title: 'Menu',
    },
    problem: {
      elementMissing: (selector: string): string =>
        `The page has no ${selector}.`,
    },
    row: {
      channel: {
        alpha: { letter: 'A', name: 'Opacity' },
        blackness: { letter: 'B', name: 'Blackness' },
        blue: { letter: 'B', name: 'Blue' },
        green: { letter: 'G', name: 'Green' },
        hue: { letter: 'H', name: 'Hue' },
        lightness: { letter: 'L', name: 'Lightness' },
        red: { letter: 'R', name: 'Red' },
        saturation: { letter: 'S', name: 'Saturation' },
        whiteness: { letter: 'W', name: 'Whiteness' },
      },
      defaultTitle: 'Set to default',
      fieldHint: 'Hex, its # optional; RGB, HSL and HWB are turned into hex',
      label: (action: string, fullKey: string): string =>
        `${action}: ${fullKey}`,
      nonStandardHint:
        "Not in this tool's known color registry — could be from an " +
        'installed extension, a newer VS Code version, or a typo',
      opacity: {
        fine: 'This color must be transparent or it will obscure content',
        full: 'Fully opaque: this hides the content under it',
        near: 'Nearly opaque: this may hide the content under it',
      },
      openTitle: 'Show the sliders',
      placeholder: 'rrggbbaa',
      removeTitle: 'Remove this customization',
      swatch: {
        default: "VS Code's built-in color, whatever the theme says",
        invalid: 'Not a valid color',
        transparent: (percent: number): string =>
          `${String(percent)}% opaque: what is under it shows through`,
        unset: 'No color set: the theme decides',
      },
    },
    scroll: {
      bottom: 'Scroll to bottom',
      label: 'Quick scroll',
      pageDown: 'Scroll down a page',
      pageUp: 'Scroll up a page',
      top: 'Scroll to top',
    },
    search: {
      clear: 'Clear search',
      found: writeFound,
      label: 'Search properties by name or description',
      placeholder: 'Search properties by name or description…',
      title:
        'Filters the list to properties whose name or description ' +
        'contains every word, in any order',
    },
    setting: {
      all: 'All settings…',
      allTitle: "Open this extension's settings in VS Code",
      kept: {
        user: 'Kept in your User settings, for every project in this profile',
        workspace: "Kept in this workspace's settings, for this project only",
      },
      title: 'Settings',
    },
    tree: {
      collapseAll: 'Collapse all',
      collapseToPrevious: 'Collapse to previous state',
      expandAll: 'Expand all',
      expandToPrevious: 'Expand to previous state',
      more: (count: number): string => `…and ${String(count)} more`,
      previousTitle: 'Back to the groups you had open',
    },
  },
  panel: {
    title: {
      live: 'workbench.colorCustomizations',
      mock: 'workbench.colorCustomizations (sample)',
    },
  },
  warning: {
    paletteReadOnly: (palette: string): string =>
      `Read-only: this workspace's colors are written from ${palette}.\n` +
      'To change them, edit that file, then run this in the terminal: ' +
      `${paletteCommand} (or the same with your package manager).`,
    themeOnly: (theme: readonly string[]): string =>
      `Some colors are set for one theme only (${theme.join(', ')}). They ` +
      'are kept but not shown here, and they win over the colors below ' +
      'while that theme is on.',
    unsavable: (reason: string): string =>
      `Read-only: ${reason} Then open this panel again.`,
    userOnly:
      'workbench.colorCustomizations is currently only set in your User ' +
      'settings. Editing here creates a new Workspace-scope override on top ' +
      'of it rather than changing the original.',
  },
}

export { message, paletteCommand }
