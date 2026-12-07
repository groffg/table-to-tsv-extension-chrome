# Table to TSV

Copy a web page table, or part of one, as tab-separated text that stays lined up in a spreadsheet.

## Install (unpacked)
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this folder.

## Use
| To copy | Do this |
|---|---|
| A whole table | Right-click in it, **Copy table as TSV** |
| Part of a table | Drag from one corner cell to the opposite one, right-click, **Copy table as TSV** |
| The whole table despite a selection | **Copy whole table as TSV** |
| By keyboard or toolbar | `Alt+Shift+T` or the toolbar icon; with nothing selected, click a table (Esc cancels) |

## What you get
- A partial copy is the rectangle between the first and last selected cells, even though Chrome highlights
  whole rows in between. Header rows and row-header columns are added automatically.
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
