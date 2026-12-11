# Chrome Web Store Listing — Table to TSV: Copy Tables and Rows

> Last Updated: 2026-12-07

## Store Listing

**Extension Name** [REQUIRED]
Table to TSV: Copy Tables and Rows

**Short Description** [REQUIRED]
Copy web tables, or just the rows you select, as tab-separated text that stays lined up in spreadsheets and text files.

**Detailed Description** [REQUIRED]
Copying a table from a web page often pastes as a jumble of text. This extension copies it as tab-separated values (TSV), so headers and rows stay lined up in a text file or a spreadsheet such as Excel or LibreOffice.

Two ways to copy:
- "Copy whole table as TSV"
- "Copy header (if present) + selected rows as TSV": select any part of the rows you want, and every column of those rows is copied with the header.

How to use: click the toolbar icon (or press Alt+Shift+T), or right-click on a page, and choose one of the two items. If you use the toolbar menu with no cells selected, you are asked to click a table or select cells.

The output is plain text. Images become their alt text or a placeholder, checkboxes become [x] or [ ], merged cells keep columns aligned, and hidden content is left out. Text that looks like a formula gets a leading apostrophe.

Limits: only rows currently loaded in the page are copied, and grids built without table markup may not be readable.

PRIVACY: the extension reads a page only when you ask it to, collects no data, makes no network requests, and only puts the text on your clipboard.

Questions or feedback: see the support link on this page, or email garrett.m.groff@gmail.com.

**Category** [REQUIRED]
Workflow & Planning

**Single Purpose** [REQUIRED]
Copies web page tables, or selected rows of them, to the clipboard as tab-separated text.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | store-assets/icon128.png |
| Screenshot 1 [REQUIRED] | 1280×800 | ✅ Ready | store-assets/screenshot-1-whole-table.png |
| Screenshot 2 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-2-menu.png |
| Screenshot 3 [RECOMMENDED] | 1280×800 | ✅ Ready | store-assets/screenshot-3-selected-rows.png |
| Small Promo Tile [RECOMMENDED] | 440×280 | ✅ Ready | store-assets/promo-tile-440x280.png |

Sources (HTML) for regenerating the images are in store-assets/src/. The screenshots are illustrations with sample data, not captures of the running extension.

### Screenshot Notes
1. A web table beside the same data as TSV text.
2. The two menu items.
3. Selected rows and the output with its header.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| activeTab | permissions | Gives temporary access to the current tab only after the user invokes the extension, to read its tables and selection. |
| scripting | permissions | Injects the packaged script that converts the table to text, on demand. |
| contextMenus | permissions | Adds the two copy items to the right-click menu. |
| clipboardWrite | permissions | Places the converted text on the clipboard. |
| offscreen | permissions | Opens a hidden extension page (reason CLIPBOARD) only while writing the converted text to the clipboard, then closes it. Writing from the extension's own page keeps the web page from reading or replacing the copied text, and works on pages without HTTPS. |

No host permissions and no content scripts declared in the manifest.

**Remote code:** No, the extension uses no remote code.

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

> **Overt statement:** Page content is read only when the user invokes the extension, processed on the device, and written only to the user's clipboard. Nothing is stored or transmitted.

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | n/a | No |
| Health info | No | No | n/a | No |
| Financial info | No | No | n/a | No |
| Authentication info | No | No | n/a | No |
| Personal communications | No | No | n/a | No |
| Location | No | No | n/a | No |
| Web history | No | No | n/a | No |
| User activity | No | No | n/a | No |
| Website content | No | No | Read locally on request, copied to the clipboard | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://github.com/groffg/table-to-tsv-extension-chrome/blob/main/PRIVACY.md

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
Garrett M. Groff

**Contact Email** [REQUIRED]
garrett.m.groff@gmail.com
<!-- Shown publicly on the listing; must be monitored. -->

**Support URL / Email** [RECOMMENDED]
https://github.com/groffg/table-to-tsv-extension-chrome/

**Homepage URL** [RECOMMENDED]
https://github.com/groffg/table-to-tsv-extension-chrome/

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-12-06 | Initial release | Draft |
| Unreleased | 2026-12-07 | Security fixes: wider formula-injection escaping (`+`, `-`, `@`, tab, CR unless a plain number); clipboard written from an offscreen document (new `offscreen` permission) so pages cannot intercept or replace the copy, with an honest error message on failure; text hidden by opacity, zero font size or visually-hidden clipping is left out; popup messages checked for sender and mode. Manifest version not yet bumped. | Not submitted |

## Review Notes

### Known Issues / Limitations
See "Limits" in README.md.

### Rejection History
None yet.
