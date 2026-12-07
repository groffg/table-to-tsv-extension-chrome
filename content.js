// Injected on demand. Defines window.__tableToTsv once per page.
window.__tableToTsv ||= (() => {
  const TABLES = 'table, [role="table"], [role="grid"], [role="treegrid"]';
  const CELLS = 'td, th, [role="cell"], [role="gridcell"], [role="columnheader"], [role="rowheader"]';

  const isHidden = (el) => {
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse';
  };

  // ---- cell text ----

  // Present in the page but clearly not visible: fully transparent, or clipped to (almost) nothing,
  // as "visually hidden" text is. Not applied to images and form controls, which pages often make
  // transparent while showing them another way (custom checkboxes, lazy-loaded images).
  function isInvisible(el, style) {
    if (style.contentVisibility === 'hidden' || Number(style.opacity) < 0.1) return true;
    if (/^inset\((50|100)%\)$/.test(style.clipPath)) return true;
    const clip = style.clip.match(/^rect\((.*)\)$/)?.[1].split(/,\s*/).map(parseFloat);
    if (clip?.length === 4 && clip.every((n) => !Number.isNaN(n)) && ['absolute', 'fixed'].includes(style.position) &&
        (clip[2] - clip[0] <= 1 || clip[1] - clip[3] <= 1)) return true;
    if (style.display === 'inline' || style.display === 'contents') return false;
    const clipsX = style.overflowX !== 'visible';
    const clipsY = style.overflowY !== 'visible';
    if (!clipsX && !clipsY) return false;
    const box = el.getBoundingClientRect();
    return (clipsX && box.width <= 1) || (clipsY && box.height <= 1);
  }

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
        if (!parent) {
          out += node.data;
          return;
        }
        const style = getComputedStyle(parent);
        if (style.visibility !== 'hidden' && parseFloat(style.fontSize) >= 1) out += node.data;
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
      if (isInvisible(node, style)) return;
      const block = tag === 'br' || !style.display.startsWith('inline');
      if (block) out += ' ';
      node.childNodes.forEach(walk);
      if (block) out += ' ';
    };
    walk(cell);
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

  // ---- output ----

  const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  // A signed number, optionally with a currency sign, separators, exponent or percent sign.
  const NUMBER = /^[+-]?[$€£¥]?\d[\d.,]*(?:[eE][+-]?\d+)?%?$/;

  function field(value) {
    // Stop spreadsheets from running page text as a formula. Plain numbers and a lone "-" are safe.
    if (/^[=+\-@\t\r\n]/.test(value) && !NUMBER.test(value) && value !== '-') value = `'${value}`;
    // A leading quote would otherwise swallow the following tabs on import.
    return value.startsWith('"') ? `"${value.replaceAll('"', '""')}"` : value;
  }

  // area = {r0, r1}, the selected rows; omit for the whole table. All columns and any header rows are kept.
  function toTsv(table, area) {
    const map = layout(table);
    let rowIds = range(0, map.rows.length - 1);
    const colIds = range(0, map.width - 1);
    if (area) rowIds = [...new Set([...range(0, headerRowCount(map) - 1), ...range(area.r0, area.r1)])];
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

  // Every row from the first selected cell to the last, however much of each row is highlighted.
  function selectedRows(table, selection) {
    const picked = layout(table).cells.filter((cell) => isSelected(cell.el, selection));
    if (!picked.length) return null;
    return { r0: picked[0].r, r1: Math.max(...picked.map((cell) => cell.r + cell.h - 1)) };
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
      const area = selectedRows(table, current);
      if (area) results.push(toTsv(table, area));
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

  // The extension writes the clipboard from its own offscreen page, where this page cannot see or change it.
  async function write(text) {
    const reply = await chrome.runtime.sendMessage({ type: 'copy', text });
    return reply?.ok === true;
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

  async function finish(result) {
    if (!result.text.trim()) return toast('That table has no text to copy');
    let ok = false;
    try {
      ok = await api.write(result.text + '\n');
    } catch (error) {
      console.warn('Table to TSV:', error.message);
    }
    if (!ok) return toast('Could not copy to the clipboard');
    const count = result.tables > 1 ? `${result.tables} tables` : `${result.rows} rows × ${result.columns} columns`;
    toast(`Copied ${count} as TSV`);
  }

  let stopPicking;
  // Waits for the user to click a table (whole) or select cells (rows), then copies.
  function pick(mode) {
    const whole = mode === 'whole';
    const prompt = whole ? 'Click a table to copy it (Esc to cancel)'
      : 'Select cells in a table: drag across them, or click one (Esc to cancel)';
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
    const swallow = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const cancel = () => {
      stopPicking();
      toast('Cancelled');
    };
    const over = (e) => mark(e.target.closest?.(TABLES));
    const click = (e) => {
      swallow(e); // Links and buttons in the table must not fire while picking.
      if (!whole) return;
      const table = e.target.closest?.(TABLES);
      if (!table) return cancel();
      stopPicking();
      finish(toTsv(table));
    };
    const mouseup = (e) => {
      if (whole || e.button !== 0) return;
      const target = e.target;
      // Let the browser settle the selection first.
      setTimeout(() => {
        if (!stopPicking) return;
        let result = fromSelection(false);
        if (!result) {
          if (!getSelection().isCollapsed) return toast(prompt, 0);
          const cell = target.closest?.(CELLS);
          const table = cell?.closest(TABLES);
          if (!table) return cancel();
          const hit = layout(table).cells.find((c) => c.el === cell);
          if (!hit) return;
          result = toTsv(table, { r0: hit.r, r1: hit.r + hit.h - 1 });
        }
        stopPicking();
        // The click that follows this mouseup is still on its way.
        window.addEventListener('click', swallow, true);
        setTimeout(() => window.removeEventListener('click', swallow, true), 50);
        finish(result);
      });
    };
    const key = (e) => {
      if (e.key === 'Escape') cancel();
    };
    const listeners = { mouseover: over, click, mouseup, keydown: key };
    for (const [type, fn] of Object.entries(listeners)) window.addEventListener(type, fn, true);
    stopPicking = () => {
      mark(null);
      for (const [type, fn] of Object.entries(listeners)) window.removeEventListener(type, fn, true);
      stopPicking = undefined;
    };
    toast(prompt, 0);
  }

  // fromMenu: invoked by right-click, so the table under the pointer is a meaningful target.
  function run(mode, fromMenu) {
    stopPicking?.();
    const result = fromSelection(mode === 'whole');
    if (result) return finish(result);
    const hovered = fromMenu && [...document.querySelectorAll(':hover')].pop()?.closest(TABLES);
    if (hovered) return finish(toTsv(hovered));
    if (!document.querySelector(TABLES)) return toast('No table found on this page');
    pick(mode);
  }

  // write is replaceable so tests can run this file as a plain page script.
  const api = { run, toTsv, fromSelection, write };
  return api;
})();
