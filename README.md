# Table to TSV: Copy Tables and Rows

Copy a web page table, or part of one, as tab-separated text that stays lined up in a spreadsheet.

## Install (unpacked)
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this folder.

## Use
| To copy | Do this |
|---|---|
| A whole table | Right-click in it, **Copy whole table as TSV** |
| Some rows | Select any part of those rows, right-click, **Copy header (if present) + selected rows as TSV** |
| By toolbar or keyboard | Click the toolbar icon (or press `Alt+Shift+T`) and choose either item. With no cells selected, you are asked to click a table or select cells (Esc cancels) |

## What you get
- A partial copy has every column of each selected row, plus any header rows.
- Images become their alt text, or `[image]`. Checkboxes become `[x]` / `[ ]`.
- Merged cells put their text in the first position and leave the rest blank, so columns stay aligned.
- A value starting with `=`, `+`, `-` or `@` gets a leading `'` so a spreadsheet cannot run it as a formula, unless it is a plain number such as `-5`, `+3.5%`, `-$1,234.50` or a lone `-`. A value starting with `"` is quoted.
- Rows and cells hidden with `display: none` or `visibility: hidden` are left out. Inside a cell, text is also left out when it is hidden that way, or by `opacity: 0`, `font-size: 0`, `content-visibility: hidden`, or by clipping it to a box 1 pixel or less wide or high (the usual "visually hidden" or screen-reader-only text). Images and form controls are kept even when transparent, since pages often draw them another way.
- Text hidden by other means, such as a transparent or background-matching color or positioning it off-screen, is still copied.

When importing into LibreOffice, choose **Tab** as the separator.

## Limits
- Only rows currently in the page are copied (paged or virtually scrolled tables load a few at a time).
- Grids drawn without table markup, and tables inside cross-origin frames, may not be readable.
- Chrome's own pages and the Web Store cannot be read by any extension.
- A "frozen header" built as a separate table is not joined to its body.

## Permissions
- **activeTab** and **scripting**: read the current tab's tables after you invoke the extension.
- **contextMenus**: add the right-click menu items.
- **clipboardWrite** and **offscreen**: write the text to the clipboard from a hidden extension page, so the web page cannot see or replace it, and so copying also works on plain `http` pages.

## Test
Open `tests/test.html` in Chrome; every line should say PASS. It covers the conversion; the clipboard write needs the extension loaded.

## Privacy
No data is collected or sent anywhere. See [PRIVACY.md](PRIVACY.md).
