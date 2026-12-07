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
- Text that looks like a formula (`=...`) gets a leading `'`. A value starting with `"` is quoted.
- Hidden rows, cells and text are left out.

When importing into LibreOffice, choose **Tab** as the separator.

## Limits
- Only rows currently in the page are copied (paged or virtually scrolled tables load a few at a time).
- Grids drawn without table markup, and tables inside cross-origin frames, may not be readable.
- Chrome's own pages and the Web Store cannot be read by any extension.
- A "frozen header" built as a separate table is not joined to its body.

## Test
Open `tests/test.html` in Chrome; every line should say PASS.

## Privacy
No data is collected or sent anywhere. See [PRIVACY.md](PRIVACY.md).
