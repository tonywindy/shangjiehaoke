const normalizeHeader = (value) => String(value ?? '')
  .replace(/^\uFEFF/, '')
  .replace(/[\s_·：:]/g, '')
  .toLowerCase();

const UNIT_ALIASES = new Set([
  '单元', '单元名称', '章节', '章节名称', '章', '模块', '一级目录', 'unit', 'unitname',
].map(normalizeHeader));

const KP_ALIASES = new Set([
  '知识点', '知识点名称', '学习内容', '课时知识点', '二级目录', '内容', 'knowledgepoint', 'name',
].map(normalizeHeader));

const looksLikeUnitHeading = (value) => {
  const text = String(value || '').trim();
  return /^(第?[一二三四五六七八九十百0-9]+(?:单元|章节|章)|unit\s*[0-9]+)(?:\s|$|[：:、.．-])/i.test(text)
    || /^[一二三四五六七八九十]+[、.．]\s*\S+/.test(text);
};

export function parseDelimitedText(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const source = String(text || '').replace(/^\uFEFF/, '');
  const delimiters = source.includes('\t') ? ['\t'] : source.includes(',') ? [','] : ['，'];
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (char === '"') {
      if (quoted && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (!quoted && delimiters.includes(char)) {
      row.push(cell);
      cell = '';
      continue;
    }
    if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      row.push(cell);
      if (row.some((value) => String(value).trim())) rows.push(row);
      row = [];
      cell = '';
      continue;
    }
    cell += char;
  }
  row.push(cell);
  if (row.some((value) => String(value).trim())) rows.push(row);
  return rows;
}

// Only the two header rows define a checklist. Never copy names or marks below them.
export function checklistHeaders(rows) {
  const index = rows.findIndex(row => normalizeHeader(row?.[0]) === '序号'
    && normalizeHeader(row?.[1]) === '姓名' && row.slice(2).some(Boolean));
  if (index < 1) return null;
  const units = rows[index - 1].map(value => String(value ?? '').trim());
  const labels = rows[index];
  const separatePractice = units.filter(value => value === '综合实践').length === 2;
  let current = '';
  let practice = 0;
  const pairs = [['单元', '知识点']];
  for (let i = 2; i < labels.length; i++) {
    if (units[i]) {
      current = units[i] === '综合实践' && separatePractice
        ? ['综合实践（一）', '综合实践（二）'][practice++] : units[i];
    }
    const name = String(labels[i] ?? '').trim().replace(/[\t\r\n]+/g, ' ');
    if (name && current) pairs.push([current, name]);
  }
  return pairs;
}

export function extractKnowledgePointRows(rows, options = {}) {
  const normalizedRows = (checklistHeaders(rows) || rows)
    .map((row) => (Array.isArray(row) ? row : [row]).map((cell) => String(cell ?? '').trim()))
    .filter((row) => row.some(Boolean));
  if (!normalizedRows.length) return [];

  const headerIndex = normalizedRows.findIndex((row) => {
    const headers = row.map(normalizeHeader);
    return headers.some((value) => UNIT_ALIASES.has(value))
      && headers.some((value) => KP_ALIASES.has(value));
  });
  const header = headerIndex >= 0 ? normalizedRows[headerIndex].map(normalizeHeader) : [];
  const unitIndex = header.findIndex((value) => UNIT_ALIASES.has(value));
  const kpIndex = header.findIndex((value) => KP_ALIASES.has(value));
  const dataRows = headerIndex >= 0 ? normalizedRows.slice(headerIndex + 1) : normalizedRows;
  const fallbackUnit = String(options.fallbackUnit || '').trim();
  const result = [];
  const seen = new Set();
  let currentUnit = fallbackUnit;

  dataRows.forEach((row) => {
    let unitName = '';
    let name = '';

    if (headerIndex >= 0) {
      const explicitUnit = String(row[unitIndex] || '').trim();
      if (explicitUnit) currentUnit = explicitUnit;
      unitName = explicitUnit || currentUnit || fallbackUnit || '未分单元';
      name = String(row[kpIndex] || '').trim();
    } else {
      const first = String(row[0] || '').trim();
      const second = String(row[1] || '').trim();
      const nonEmpty = row.filter(Boolean);

      if (second) {
        if (first) currentUnit = first;
        unitName = first || currentUnit || fallbackUnit || '未分单元';
        name = second;
      } else if (nonEmpty.length > 1) {
        currentUnit = nonEmpty[0];
        unitName = currentUnit;
        name = nonEmpty[1];
      } else if (first && looksLikeUnitHeading(first)) {
        currentUnit = first;
        return;
      } else {
        unitName = currentUnit || fallbackUnit || '未分单元';
        name = nonEmpty[0] || '';
      }
    }

    if (!name || KP_ALIASES.has(normalizeHeader(name))) return;
    const item = { unitName: unitName.trim() || '未分单元', name: name.trim() };
    const key = `${item.unitName}\u0000${item.name}`;
    if (seen.has(key)) return;
    seen.add(key);
    result.push(item);
  });

  return result;
}

// Keep the original ID when a named unit only moved to a different number.
// Never guess between repeated names or combine records from distinct topics.
export function reconcileKnowledgePoints(previous, imported, timestamp = Date.now()) {
  const key = item => JSON.stringify([item.unitName.trim(), item.name.trim()]);
  function topic(item) {
    const title = item.unitName.replace(/^第[一二三四五六七八九十0-9]+单元\s*/, '').trim();
    return title ? key({ ...item, unitName: title }) : key(item);
  }
  function uniqueByTopic(items) {
    const result = new Map();
    for (const item of items) {
      const id = topic(item);
      result.set(id, result.has(id) ? null : item);
    }
    return result;
  }
  const exact = new Map();
  for (const item of previous) {
    if (!item.archivedAt || !exact.has(key(item))) exact.set(key(item), item);
  }
  const oldTopics = uniqueByTopic(previous.filter(item => !item.archivedAt));
  const newTopics = uniqueByTopic(imported);
  const kept = new Set();
  const active = imported.map((item, sortOrder) => {
    const id = topic(item);
    const match = exact.get(key(item)) || (newTopics.get(id) && oldTopics.get(id));
    if (match) kept.add(match.id);
    return { ...item, id: match?.id ?? item.id, createdAt: match?.createdAt ?? item.createdAt, sortOrder, archivedAt: null };
  });
  const archived = previous.filter(item => !kept.has(item.id))
    .map(item => ({ ...item, archivedAt: item.archivedAt || timestamp }));
  return [...active, ...archived];
}

export function groupKnowledgePointRows(items) {
  const groups = new Map();
  items.forEach((item) => {
    if (!groups.has(item.unitName)) groups.set(item.unitName, []);
    groups.get(item.unitName).push(item);
  });
  return [...groups.entries()].map(([unitName, knowledgePoints]) => ({ unitName, knowledgePoints }));
}

export function seatRowIndexes(rows, podiumPosition = 'top') {
  const indexes = Array.from({ length: Math.max(0, Number(rows) || 0) }, (_, index) => index);
  return podiumPosition === 'bottom' ? indexes.reverse() : indexes;
}
