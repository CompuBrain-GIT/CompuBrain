import { Fragment, type ReactNode } from 'react';

type Align = 'left' | 'center' | 'right';

const TABLE_SEP_RE = /^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/;
const HEADING_RE = /^(#{1,6})\s+(.+)$/;
const UL_RE = /^(\s*)(?:[-*•])\s+(.+)$/;
const OL_RE = /^(\s*)\d+[.)]\s+(.+)$/;
const HR_RE = /^\s*(?:[-*_]\s*){3,}$/;
const FENCE_RE = /^```/;

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseAlignments(sepLine: string): Align[] {
  return splitTableRow(sepLine).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokenRe =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[^\s)]+)\)|`([^`\n]+)`|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let k = 0;

  for (const m of text.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) nodes.push(text.slice(last, idx));

    if (m[1] && m[2]) {
      nodes.push(
        <a key={`${keyPrefix}-a-${k++}`} href={m[2]} target="_blank" rel="noopener noreferrer">
          {m[1]}
        </a>,
      );
    } else if (m[3]) {
      nodes.push(<code key={`${keyPrefix}-c-${k++}`}>{m[3]}</code>);
    } else if (m[4] || m[5]) {
      nodes.push(<strong key={`${keyPrefix}-b-${k++}`}>{m[4] || m[5]}</strong>);
    } else if (m[6]) {
      nodes.push(<em key={`${keyPrefix}-i-${k++}`}>{m[6]}</em>);
    } else if (m[7]) {
      let url = m[7];
      let trailing = '';
      while (/[.,;:!?)]$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      nodes.push(
        <a key={`${keyPrefix}-u-${k++}`} href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>,
      );
      if (trailing) nodes.push(trailing);
    }
    last = idx + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

interface ListItem {
  text: string;
  children: ListBlock | null;
}

interface ListBlock {
  ordered: boolean;
  items: ListItem[];
}

function parseList(lines: string[], start: number, baseIndent: number): { block: ListBlock; next: number } {
  const firstUl = lines[start].match(UL_RE);
  const firstOl = lines[start].match(OL_RE);
  const ordered = !firstUl && !!firstOl;
  const items: ListItem[] = [];
  let i = start;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      // Allow single blank line inside a list if the next non-blank line continues the same list
      if (i + 1 < lines.length && (UL_RE.test(lines[i + 1]) || OL_RE.test(lines[i + 1]))) {
        const nextIndent = (lines[i + 1].match(/^(\s*)/)?.[1] ?? '').length;
        if (nextIndent >= baseIndent) {
          i++;
          continue;
        }
      }
      break;
    }

    const ul = line.match(UL_RE);
    const ol = line.match(OL_RE);
    const match = ul || ol;
    if (!match) break;

    const indent = match[1].length;
    const isOrdered = !ul && !!ol;

    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      if (items.length === 0) break;
      const nested = parseList(lines, i, indent);
      items[items.length - 1].children = nested.block;
      i = nested.next;
      continue;
    }
    if (isOrdered !== ordered) break;

    items.push({ text: match[2], children: null });
    i++;
  }

  return { block: { ordered, items }, next: i };
}

function renderList(block: ListBlock, keyPrefix: string): ReactNode {
  const Tag = block.ordered ? 'ol' : 'ul';
  return (
    <Tag key={keyPrefix}>
      {block.items.map((item, idx) => (
        <li key={`${keyPrefix}-${idx}`}>
          {renderInline(item.text, `${keyPrefix}-${idx}`)}
          {item.children ? renderList(item.children, `${keyPrefix}-${idx}-sub`) : null}
        </li>
      ))}
    </Tag>
  );
}

/**
 * Renders chat assistant markdown (tables, nested lists, headings, blockquotes, code, links,
 * bold/italic, and paragraphs) into safe React elements without HTML injection.
 */
export function renderChatMarkdown(source: string): ReactNode {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    if (FENCE_RE.test(line.trim())) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !FENCE_RE.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre key={`pre-${blockIdx++}`}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Markdown table (header + separator row + optional body rows)
    if (line.includes('|') && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim())) {
      const headers = splitTableRow(line);
      const alignments = parseAlignments(lines[i + 1].trim());
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const key = `tbl-${blockIdx++}`;
      blocks.push(
        <div key={key} className="overlay-chat__table-wrap">
          <table className="overlay-chat__table">
            <thead>
              <tr>
                {headers.map((h, ci) => (
                  <th key={ci} style={{ textAlign: alignments[ci] ?? 'left' }}>
                    {renderInline(h, `${key}-h-${ci}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {headers.map((_, ci) => (
                    <td key={ci} style={{ textAlign: alignments[ci] ?? 'left' }}>
                      {renderInline(row[ci] ?? '', `${key}-r-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(line)) {
      blocks.push(<hr key={`hr-${blockIdx++}`} />);
      i++;
      continue;
    }

    // Heading
    const heading = line.match(HEADING_RE);
    if (heading) {
      const level = heading[1].length;
      const key = `h-${blockIdx++}`;
      const content = renderInline(heading[2], key);
      if (level <= 2) blocks.push(<h3 key={key}>{content}</h3>);
      else blocks.push(<h4 key={key}>{content}</h4>);
      i++;
      continue;
    }

    // Blockquote
    if (line.trimStart().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const key = `q-${blockIdx++}`;
      blocks.push(
        <blockquote key={key}>
          {quoteLines.map((ql, qi) => (
            <Fragment key={qi}>
              {qi > 0 && <br />}
              {renderInline(ql, `${key}-${qi}`)}
            </Fragment>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Ordered / unordered list
    const ul = line.match(UL_RE);
    const ol = line.match(OL_RE);
    if (ul || ol) {
      const indent = (ul || ol)![1].length;
      const parsed = parseList(lines, i, indent);
      blocks.push(renderList(parsed.block, `list-${blockIdx++}`));
      i = parsed.next;
      continue;
    }

    // Paragraph (stop before blank lines or block starters)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !FENCE_RE.test(lines[i].trim()) &&
      !HEADING_RE.test(lines[i]) &&
      !HR_RE.test(lines[i]) &&
      !lines[i].trimStart().startsWith('>') &&
      !UL_RE.test(lines[i]) &&
      !OL_RE.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && TABLE_SEP_RE.test(lines[i + 1].trim()))
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      const key = `p-${blockIdx++}`;
      blocks.push(
        <p key={key}>
          {paraLines.map((pl, pi) => (
            <Fragment key={pi}>
              {pi > 0 && <br />}
              {renderInline(pl, `${key}-${pi}`)}
            </Fragment>
          ))}
        </p>,
      );
    } else {
      i++;
    }
  }

  return <div className="overlay-chat__md">{blocks}</div>;
}
