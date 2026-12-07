// Injected on demand. Defines window.__tableToTsv once per page.
window.__tableToTsv ||= (() => {
  const TABLES = 'table, [role="table"], [role="grid"], [role="treegrid"]';
  const CELLS = 'td, th, [role="cell"], [role="gridcell"], [role="columnheader"], [role="rowheader"]';

  const isHidden = (el) => {
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse';
  };

  // ---- cell text ----

  const label = (el) =>
    (el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') ||
      el.querySelector(':scope > title')?.textContent || '').trim();

  function cellText(cell) {
    let out = '';
    let unlabeledDecoration = false;
    const placeholder = (el, fallback) => {
      const name = label(el);
      if (name) out += ` ${name} `;
      else if (el.getAttribute('alt') === '' || el.getAttribute('aria-hidden') === 'true') unlabeledDecoration = true;
      else out += ` ${fallback} `;
    };
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (!parent || getComputedStyle(parent).visibility !== 'hidden') out += node.data;
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.localName;
      if (['script', 'style', 'noscript', 'template'].includes(tag)) return;
      const style = getComputedStyle(node);
      if (style.display === 'none') return;
      const visible = style.visibility !== 'hidden';
      if (['img', 'svg', 'canvas', 'video', 'audio', 'iframe', 'input', 'select', 'textarea'].includes(tag) ||
          node.getAttribute('role') === 'img') {
        if (!visible) return;
        if (tag === 'input') {
          if (node.type === 'checkbox' || node.type === 'radio') out += node.checked ? ' [x] ' : ' [ ] ';
          else if (node.type === 'image') placeholder(node, '[image]');
          else if (!['hidden', 'password', 'file'].includes(node.type)) out += ` ${node.value} `;
        } else if (tag === 'select') {
          out += ` ${[...node.selectedOptions].map((o) => o.text).join(', ')} `;
        } else if (tag === 'textarea') {
          out += ` ${node.value} `;
        } else if (tag === 'video' || tag === 'audio') {
          placeholder(node, `[${tag}]`);
        } else if (tag === 'iframe') {
          placeholder(node, '[embedded content]');
        } else {
          placeholder(node, '[image]');
        }
        return;
      }
      const block = tag === 'br' || !style.display.startsWith('inline');
      if (block) out += ' ';
      node.childNodes.forEach(walk);
      if (block) out += ' ';
    };
    cell.childNodes.forEach(walk);
    const text = out.replace(/\s+/g, ' ').trim();
    // An icon-only cell should not come out blank.
    return text || (unlabeledDecoration ? '[image]' : '');
  }

  // ---- table layout ----

  function rowsOf(table) {
    if (table.localName === 'table') return [...table.rows];
    return [...table.querySelectorAll('[role="row"]')].filter((r) => r.closest(TABLES) === table);
  }

  const cellsOf = (row) =>
    row.cells ? [...row.cells] : [...row.querySelectorAll(CELLS)].filter((c) => c.closest('[role="row"]') === row);

  const span = (cell, name) =>
    Math.max(1, parseInt(cell.getAttribute(name) ?? cell.getAttribute(`aria-${name}`), 10) || 1);

  // Places every visible cell on a rows x columns grid, honoring rowspan and colspan.
  function layout(table) {
    const rows = rowsOf(table).filter((r) => !isHidden(r));
    const grid = rows.map(() => []);
    const cells = [];
    rows.forEach((row, r) => {
      let c = 0;
      for (const el of cellsOf(row)) {
        if (isHidden(el)) continue;
        while (grid[r][c]) c++;
        let height = span(el, 'rowspan');
        if (el.getAttribute('rowspan') === '0') height = rows.length;
        let h = 1;
        while (h < height && rows[r + h] && rows[r + h].parentElement === row.parentElement) h++;
        const cell = { el, r, c, h, w: Math.min(span(el, 'colspan'), 1000) };
        cells.push(cell);
        for (let y = r; y < r + cell.h; y++) {
          for (let x = c; x < c + cell.w; x++) grid[y][x] ||= cell;
        }
        c += cell.w;
      }
    });
    const width = Math.max(0, ...grid.map((r) => r.length));
    return { table, rows, grid, cells, width };
  }

  const isHeaderCell = (el) => el.localName === 'th' || ['columnheader', 'rowheader'].includes(el.getAttribute('role'));

  function headerRowCount({ rows, grid }) {
    let n = 0;
    while (n < rows.length && (rows[n].parentElement.localName === 'thead' ||
           (grid[n].length && grid[n].every((c) => !c || isHeaderCell(c.el))))) n++;
    return n;
  }

  function headerColumnCount({ rows, grid, width }, firstBodyRow) {
    const body = grid.slice(firstBodyRow, rows.length);
    let n = 0;
    while (body.length && n < width && body.every((row) => row[n] && isHeaderCell(row[n].el))) n++;
    return n;
  }

  // ---- output ----

  const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  function field(value) {
    // Stop spreadsheets from running page text as a formula.
    if (/^[=@]|^[+-](?=[A-Za-z_(=@])/.test(value)) value = `'${value}`;
    // A leading quote would otherwise swallow the following tabs on import.
    return value.startsWith('"') ? `"${value.replaceAll('"', '""')}"` : value;
  }

  // area = {r0, r1, c0, c1}; omit for the whole table. Header rows and columns are always kept.
  function toTsv(table, area) {
    const map = layout(table);
    let rowIds = range(0, map.rows.length - 1);
    let colIds = range(0, map.width - 1);
    if (area) {
      const headRows = headerRowCount(map);
      const headCols = headerColumnCount(map, headRows);
      rowIds = [...new Set([...range(0, headRows - 1), ...range(area.r0, area.r1)])];
      colIds = [...new Set([...range(0, headCols - 1), ...range(area.c0, area.c1)])];
    }
    const written = new Set();
    const lines = rowIds.map((r) => colIds.map((c) => {
      const cell = map.grid[r][c];
      // A merged cell's text appears once, in the first slot that is copied.
      if (!cell || written.has(cell)) return '';
      written.add(cell);
      return field(cellText(cell.el));
    }).join('\t'));
    return { text: lines.join('\n'), rows: rowIds.length, columns: colIds.length };
  }

  // ---- selection ----

  function isSelected(cell, selection) {
    if (!selection.intersectsNode(cell)) return false;
    const part = document.createRange();
    part.selectNodeContents(cell);
    if (selection.compareBoundaryPoints(Range.START_TO_START, part) > 0) {
      part.setStart(selection.startContainer, selection.startOffset);
    }
    if (selection.compareBoundaryPoints(Range.END_TO_END, part) < 0) {
      part.setEnd(selection.endContainer, selection.endOffset);
    }
    // A drag that merely brushes the edge of a cell does not count.
    return part.toString().trim() !== '' || !!part.cloneContents().querySelector('img, svg, input, select, textarea');
  }

  // The block between the first and last selected cells, like a spreadsheet selection.
  function selectedArea(table, selection) {
    const map = layout(table);
    const picked = map.cells.filter((c) => isSelected(c.el, selection));
    if (!picked.length) return null;
    const first = picked[0];
    const last = picked[picked.length - 1];
    const startsInside = table.contains(selection.startContainer);
    const endsInside = table.contains(selection.endContainer);
    const corners = [first, last];
    return {
      count: picked.length,
      r0: startsInside ? first.r : 0,
      r1: endsInside ? Math.max(...corners.map((c) => c.r + c.h - 1)) : map.rows.length - 1,
      c0: startsInside && endsInside ? Math.min(first.c, last.c) : 0,
      c1: startsInside && endsInside ? Math.max(...corners.map((c) => c.c + c.w - 1)) : map.width - 1,
    };
  }

  function selectedTables(selection) {
    const all = [...document.querySelectorAll(TABLES)].filter((t) => selection.intersectsNode(t));
    const root = selection.commonAncestorContainer;
    const element = root.nodeType === Node.ELEMENT_NODE ? root : root.parentElement;
    const enclosing = element?.closest(TABLES);
    if (enclosing) return [enclosing];
    // Skip tables nested inside another matched table (layout tables).
    const outer = all.filter((t) => !all.some((o) => o !== t && o.contains(t)));
    return outer;
  }

  // Returns the copy result for the current selection, or null if it touches no table.
  function fromSelection(whole) {
    const selection = getSelection();
    if (!selection.rangeCount) return null;
    const current = selection.getRangeAt(0);
    const results = [];
    for (const table of selectedTables(current)) {
      if (current.collapsed || whole) {
        if (!current.collapsed || table.contains(current.startContainer)) results.push(toTsv(table));
        continue;
      }
      const area = selectedArea(table, current);
      if (!area) continue;
      // One cell (such as the word a right-click selects on macOS) means "this table".
      results.push(toTsv(table, area.count > 1 ? area : undefined));
    }
    // A bare cursor is not a request to copy; let the caller decide.
    if (current.collapsed || !results.length) return null;
    return {
      text: results.map((r) => r.text).join('\n\n'),
      rows: results.reduce((n, r) => n + r.rows, 0),
      columns: Math.max(...results.map((r) => r.columns)),
      tables: results.length,
    };
  }

  // ---- page UI ----

  function copy(text) {
    const onCopy = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      event.clipboardData.setData('text/plain', text);
    };
    window.addEventListener('copy', onCopy, true);
    const ok = document.execCommand('copy');
    window.removeEventListener('copy', onCopy, true);
    return ok;
  }

  let toastTimer;
  let toastBox;
  function toast(message, ms = 2500) {
    clearTimeout(toastTimer);
    toastBox?.remove();
    toastBox = document.createElement('div');
    toastBox.textContent = message;
    toastBox.setAttribute('role', 'status');
    toastBox.style.cssText = 'all:initial;position:fixed;z-index:2147483647;right:16px;bottom:16px;' +
      'padding:10px 14px;border-radius:6px;background:#202124;color:#fff;font:14px system-ui,sans-serif';
    document.documentElement.append(toastBox);
    if (ms) toastTimer = setTimeout(() => toastBox.remove(), ms);
  }

  function finish(result) {
    if (!result.text.trim()) return toast('That table has no text to copy');
    if (!copy(result.text + '\n')) return toast('Could not write to the clipboard');
    const count = result.tables > 1 ? `${result.tables} tables` : `${result.rows} rows × ${result.columns} columns`;
    toast(`Copied ${count} as TSV`);
  }

  let stopPicking;
  function pick() {
    stopPicking?.();
    let current;
    let outline = '';
    const mark = (table) => {
      if (current) current.style.outline = outline;
      current = table;
      if (current) {
        outline = current.style.outline;
        current.style.outline = '3px solid #1a73e8';
      }
    };
    const over = (e) => mark(e.target.closest?.(TABLES));
    const click = (e) => {
      const table = e.target.closest?.(TABLES);
      e.preventDefault();
      e.stopImmediatePropagation();
      stopPicking();
      if (table) finish(toTsv(table));
      else toast('Cancelled');
    };
    const key = (e) => {
      if (e.key !== 'Escape') return;
      stopPicking();
      toast('Cancelled');
    };
    const listeners = { mouseover: over, click, keydown: key };
    for (const [type, fn] of Object.entries(listeners)) window.addEventListener(type, fn, true);
    stopPicking = () => {
      mark(null);
      for (const [type, fn] of Object.entries(listeners)) window.removeEventListener(type, fn, true);
      stopPicking = undefined;
    };
    toast('Click a table to copy it (Esc to cancel)', 0);
  }

  function run(mode) {
    const result = fromSelection(mode === 'whole');
    if (result) return finish(result);
    // No selection: use the table under the pointer (right-click), else let the user click one.
    const hovered = [...document.querySelectorAll(':hover')].pop()?.closest(TABLES);
    if (hovered) return finish(toTsv(hovered));
    if (!document.querySelector(TABLES)) return toast('No table found on this page');
    pick();
  }

  return { run, toTsv, fromSelection };
})();
