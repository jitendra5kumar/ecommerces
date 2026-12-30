const EMPTY_VALUES = /^(no \w+|not applicable|n\/?a|none)$/i;
// Repeats what the page already shows elsewhere, or means nothing to a shopper.
const SKIP_LABELS = /^(name|generic name|brand|net quantity.*|combo of|sizes?)$/i;

/** Marketplace-style titles ("a || b || #tag") become a readable name. */
export function cleanName(name = '') {
  const first = String(name).split('||')[0].replace(/#\S+/g, '').replace(/\s+/g, ' ').trim();
  if (!first) return String(name);
  const text = first === first.toUpperCase() ? first.toLowerCase() : first;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Splits a supplier description into specs, size measurements and prose, without rewording it.
 * Handles "Label: value" lines and "Label / value" pairs separated by blank lines.
 */
export function parseDescription(description = '', productName = '') {
  const specs = new Map();
  const sizes = [];
  const paragraphs = [];
  const add = (label, value) => {
    const key = label.trim();
    const val = value.trim();
    if (!val || SKIP_LABELS.test(key) || EMPTY_VALUES.test(val)) return;
    if (!specs.has(key.toLowerCase())) specs.set(key.toLowerCase(), { label: key, value: val });
  };
  const isTitle = (line) => line.toLowerCase() === productName.trim().toLowerCase();

  for (const block of String(description).replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 2 && lines.every((l) => l.length <= 40 && !l.includes(':'))) {
      add(lines[0], lines[1]);
      continue;
    }
    lines.forEach((line, index) => {
      const measured = /^(.{1,20}?)\s*\((.*\d.*)\)$/.exec(line);
      const pair = /^([A-Za-z][A-Za-z ()/]{1,28}):\s*(.*)$/.exec(line);
      if (measured && /size|length|bust|chest/i.test(measured[2])) {
        sizes.push({ size: measured[1], detail: measured[2].replace(/ Size:|Size /g, (m) => (m === ' Size:' ? ':' : '')) });
      } else if (pair && pair[2].length <= 60) {
        add(pair[1], pair[2]);
      } else if (line.length > 60 && !isTitle(line) && !pair) {
        paragraphs.push(line.replace(/#\w+/g, '').replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim());
      } else if (!pair && !isTitle(line) && index > 0 && line.split(' ').length > 6) {
        paragraphs.push(line);
      }
    });
  }
  return { specs: [...specs.values()], sizes, paragraphs };
}
