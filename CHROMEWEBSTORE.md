# Chrome Web Store Listing — Table to TSV

> Last Updated: 2026-12-06

## Store Listing

**Extension Name** [REQUIRED]
Table to TSV

**Short Description** [REQUIRED]
Copy web page tables, or part of one, as clean tab-separated text that lines up in Excel, LibreOffice or any text editor.

**Detailed Description** [REQUIRED]
Copying a table from a web page often pastes as a jumble. Table to TSV copies it as tab-separated text, so headers and rows stay lined up.

Right-click a table and choose "Copy whole table as TSV". To copy only some rows, select any part of them and choose "Copy header (if present) + selected rows as TSV". The toolbar icon (or Alt+Shift+T) offers the same two choices.

Images become their alt text or a placeholder, merged cells keep columns aligned, and hidden content is left out.

Everything happens on your device. No data is collected or sent anywhere.

**Category** [REQUIRED]
Workflow & Planning

**Single Purpose** [REQUIRED]
Copies web page tables to the clipboard as tab-separated text.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | icon128.png |
| Screenshot 1 [REQUIRED] | 1280×800 | ❌ Needed | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ❌ Needed | |

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| activeTab | permissions | Reads the tables on the current tab only after the user invokes the extension. |
| scripting | permissions | Injects the packaged script that converts the table to text, on demand. |
| contextMenus | permissions | Adds "Copy whole table as TSV" and "Copy header (if present) + selected rows as TSV" to the right-click menu. |
| clipboardWrite | permissions | Places the converted text on the clipboard. |

No host permissions. No remote code.

## Privacy & Data Use

**Does the extension collect user data?** No. Page content is processed locally, only on request, and goes only to the user's clipboard.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
Not yet published (source: PRIVACY.md; needs a public repo).

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
Garrett M. Groff

**Contact Email** [REQUIRED]
Enter in the dashboard.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-12-06 | Initial release | Draft |

## Review Notes

### Known Issues / Limitations
See "Limits" in README.md.

### Rejection History
None yet.
