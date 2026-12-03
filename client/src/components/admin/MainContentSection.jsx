import { useState } from 'react';
import RichContentEditor from './RichContentEditor';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSearchRegex(findText, matchCase) {
  if (!findText) return null;
  const pattern = escapeRegex(findText).replace(/ /g, '[ \\u00a0]+');
  return new RegExp(pattern, matchCase ? 'g' : 'gi');
}

function processHtmlTextNodes(html, regex, replaceText = null) {
  if (!html || !regex) return { html: html || '', count: 0 };
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  let count = 0;
  let node;
  while ((node = walker.nextNode())) {
    const matches = node.nodeValue.match(regex);
    if (matches && matches.length > 0) {
      count += matches.length;
      if (replaceText !== null) {
        node.nodeValue = node.nodeValue.replace(regex, replaceText);
      }
    }
  }
  return { html: replaceText !== null ? doc.body.innerHTML : html, count };
}

function processPlainText(text, regex, replaceText = null) {
  if (!text || !regex) return { text: text || '', count: 0 };
  const matches = text.match(regex);
  const count = matches ? matches.length : 0;
  if (count === 0 || replaceText === null) return { text, count };
  return { text: text.replace(regex, replaceText), count };
}

export default function MainContentSection({
  form,
  onChange,
  onAutoSlug,
  onInsertContent,
}) {
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const [findValue, setFindValue] = useState('');
  const [replaceValue, setReplaceValue] = useState('');
  const [replaceScope, setReplaceScope] = useState('all'); // 'content' | 'all'
  const [matchCase, setMatchCase] = useState(false);
  const [replaceNotice, setReplaceNotice] = useState('');

  const cleanSlug = form.slug
    ? form.slug.replace(/^\/?blog\/?/i, '')
    : form.title
    ? (() => {
        let clean = form.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-');
        const eduMatch = clean.match(/^(.*?education)/i);
        return (eduMatch && eduMatch[1] ? eduMatch[1] : clean).replace(/^-|-$/g, '');
      })()
    : 'url-slug';

  const tagsList = form.tags
    ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const addSnippet = (snippet) => {
    if (onInsertContent) {
      onInsertContent(snippet);
    }
  };

  const searchRegex = buildSearchRegex(findValue, matchCase);
  const targetTextFields = ['title', 'excerpt', 'metaTitle', 'metaDescription', 'tags'];

  const matchCount = (() => {
    if (!searchRegex) return 0;
    let total = processHtmlTextNodes(form.content, searchRegex).count;
    if (replaceScope === 'all') {
      for (const field of targetTextFields) {
        total += processPlainText(form[field], searchRegex).count;
      }
    }
    return total;
  })();

  const handleReplaceAll = () => {
    if (!searchRegex || matchCount === 0 || typeof onChange !== 'function') return;

    let totalReplaced = 0;
    const contentRes = processHtmlTextNodes(form.content, searchRegex, replaceValue);
    if (contentRes.count > 0) {
      totalReplaced += contentRes.count;
      onChange({ target: { name: 'content', value: contentRes.html } });
    }

    if (replaceScope === 'all') {
      for (const field of targetTextFields) {
        const res = processPlainText(form[field], searchRegex, replaceValue);
        if (res.count > 0) {
          totalReplaced += res.count;
          onChange({ target: { name: field, value: res.text } });
        }
      }
    }

    setReplaceNotice(`Replaced ${totalReplaced} ${totalReplaced === 1 ? 'match' : 'matches'}`);
    setTimeout(() => setReplaceNotice(''), 4000);
  };

  return (
    <div style={styles.container}>
      {/* 1. Top Box: Auto Generate URL bar + Blog Title */}
      <div style={styles.card}>
        {/* URL Bar matching the sketch: "Auto generate url   edit" */}
        <div className="admin-url-bar" style={styles.urlBar}>
          <div className="admin-url-display" style={styles.urlDisplay}>
            <span style={styles.urlLabel}>🌐 Permalink:</span>
            <span style={styles.urlDomain}>https://dleducationconnect.in/blog/</span>
            {isEditingSlug ? (
              <input
                type="text"
                name="slug"
                value={form.slug}
                onChange={onChange}
                placeholder="custom-slug"
                style={styles.inlineSlugInput}
                autoFocus
              />
            ) : (
              <span style={styles.urlSlug}>{cleanSlug}</span>
            )}
          </div>

          <div className="admin-url-actions" style={styles.urlActions}>
            <button
              type="button"
              onClick={onAutoSlug}
              style={styles.urlBtn}
              title="Auto generate URL from title"
            >
              ⚡ Auto generate url
            </button>
            <button
              type="button"
              onClick={() => setIsEditingSlug(!isEditingSlug)}
              style={styles.urlEditBtn}
            >
              {isEditingSlug ? '✓ Done' : '✏️ edit'}
            </button>
          </div>
        </div>

        {/* Blog Title Input */}
        <div style={styles.titleWrap}>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="Blog title..."
            required
            style={styles.titleInput}
          />
        </div>
      </div>

      {/* 2. Middle Box: Find & Replace Bar + Blog Content Editor */}
      <div style={styles.card}>
        <div style={styles.findReplaceBar}>
          <div style={styles.findReplaceHeader}>
            <span style={styles.findReplaceTitle}>🔁 Find &amp; Replace</span>
            <div style={styles.findReplaceOptions}>
              <select
                value={replaceScope}
                onChange={(e) => setReplaceScope(e.target.value)}
                style={styles.scopeSelect}
                title="Choose where to replace"
              >
                <option value="all">All Fields (Content + Title + SEO)</option>
                <option value="content">Content Only</option>
              </select>
              <label style={styles.matchCaseLabel}>
                <input
                  type="checkbox"
                  checked={matchCase}
                  onChange={(e) => setMatchCase(e.target.checked)}
                />
                <span>Match case</span>
              </label>
              {findValue && (
                <span
                  style={{
                    ...styles.matchBadge,
                    background: matchCount > 0 ? '#dbeafe' : '#f1f5f9',
                    color: matchCount > 0 ? '#1d4ed8' : '#64748b',
                  }}
                >
                  {matchCount} {matchCount === 1 ? 'match' : 'matches'}
                </span>
              )}
              {replaceNotice && (
                <span style={styles.replaceSuccessBadge}>✓ {replaceNotice}</span>
              )}
            </div>
          </div>

          <div style={styles.findReplaceRow}>
            <input
              type="text"
              value={findValue}
              onChange={(e) => {
                setFindValue(e.target.value);
                setReplaceNotice('');
              }}
              placeholder="Find value (e.g. 5 November 2026)"
              style={styles.findReplaceInput}
            />
            <input
              type="text"
              value={replaceValue}
              onChange={(e) => setReplaceValue(e.target.value)}
              placeholder="Replace with (e.g. 30 December 2026)"
              style={styles.findReplaceInput}
            />
            <button
              type="button"
              onClick={handleReplaceAll}
              disabled={!findValue || matchCount === 0}
              style={{
                ...styles.replaceBtn,
                opacity: !findValue || matchCount === 0 ? 0.55 : 1,
                cursor: !findValue || matchCount === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              Replace All
            </button>
          </div>
        </div>

        <RichContentEditor
          value={form.content}
          onChange={onChange}
        />
      </div>

      {/* 3. Short Description / Excerpt & Tags */}
      <div style={styles.card}>
        <div style={styles.excerptWrap}>
          <label style={styles.fieldLabel}>
            Short Description / Excerpt <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <textarea
            name="excerpt"
            value={form.excerpt}
            onChange={onChange}
            placeholder="A brief beginner-friendly summary of the article..."
            rows={2}
            required
            style={styles.excerptInput}
          />
        </div>

        <div style={styles.tagsWrap}>
          <label style={styles.fieldLabel}>
            Tags <span style={{ fontSize: 11.5, color: '#64748b' }}>(comma-separated)</span>
          </label>
          <input
            type="text"
            name="tags"
            value={form.tags}
            onChange={onChange}
            placeholder="SEO, Digital Marketing, Google Ranking..."
            style={styles.tagInput}
          />
          {tagsList.length > 0 && (
            <div style={styles.tagRow}>
              {tagsList.map((tag) => (
                <span key={tag} style={styles.tagChip}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 18 },
  card: {
    background: '#ffffff',
    border: '1px solid var(--border)',
    borderRadius: 10,
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
  },
  urlBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 16px',
    background: '#f8fafc',
    borderBottom: '1px solid var(--border)',
    fontSize: 12.5,
    flexWrap: 'wrap',
    gap: 8,
  },
  urlDisplay: { display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  urlLabel: { fontWeight: 600, color: '#475569' },
  urlDomain: { color: '#64748b' },
  urlSlug: { fontWeight: 700, color: 'var(--primary)' },
  inlineSlugInput: {
    padding: '2px 8px',
    borderRadius: 4,
    border: '1.5px solid var(--primary)',
    fontSize: 12.5,
    fontFamily: 'monospace',
    outline: 'none',
  },
  urlActions: { display: 'flex', gap: 8, alignItems: 'center' },
  urlBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontWeight: 600,
    fontSize: 12,
    cursor: 'pointer',
    padding: '2px 6px',
    borderRadius: 4,
  },
  urlEditBtn: {
    background: '#e0e7ff',
    border: 'none',
    color: '#3730a3',
    fontWeight: 600,
    fontSize: 12,
    cursor: 'pointer',
    padding: '3px 10px',
    borderRadius: 4,
  },
  titleWrap: { padding: '16px' },
  titleInput: {
    width: '100%',
    padding: '10px 14px',
    border: '1.5px solid var(--border)',
    borderRadius: 8,
    fontSize: 18,
    fontWeight: 700,
    fontFamily: 'var(--font)',
    outline: 'none',
    color: 'var(--text)',
    boxSizing: 'border-box',
  },
  contentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: '#f8fafc',
    borderBottom: '1px solid var(--border)',
    flexWrap: 'wrap',
    gap: 8,
  },
  contentLabel: { fontSize: 14, fontWeight: 700, color: '#1e293b' },
  toolbar: { display: 'flex', gap: 6 },
  toolBtn: {
    padding: '4px 8px',
    borderRadius: 4,
    border: '1px solid var(--border)',
    background: '#ffffff',
    fontSize: 11.5,
    fontWeight: 600,
    cursor: 'pointer',
    color: '#475569',
  },
  contentTextarea: {
    width: '100%',
    padding: '16px',
    border: 'none',
    outline: 'none',
    fontSize: 14,
    fontFamily: 'var(--font)',
    lineHeight: 1.65,
    color: 'var(--text)',
    minHeight: 340,
    resize: 'none',
    overflowY: 'hidden',
    boxSizing: 'border-box',
    transition: 'height 0.08s ease',
  },
  excerptWrap: { padding: '16px', borderBottom: '1px solid var(--border)' },
  tagsWrap: { padding: '16px' },
  fieldLabel: { fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 6 },
  excerptInput: {
    width: '100%',
    padding: '10px 12px',
    border: '1.5px solid var(--border)',
    borderRadius: 8,
    fontSize: 13,
    fontFamily: 'var(--font)',
    outline: 'none',
    color: 'var(--text)',
    boxSizing: 'border-box',
    resize: 'vertical',
  },
  tagInput: {
    width: '100%',
    padding: '9px 12px',
    border: '1.5px solid var(--border)',
    borderRadius: 8,
    fontSize: 13,
    fontFamily: 'var(--font)',
    outline: 'none',
    color: 'var(--text)',
    boxSizing: 'border-box',
  },
  tagRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tagChip: {
    padding: '3px 10px',
    borderRadius: 20,
    background: 'var(--primary-light)',
    color: 'var(--primary)',
    fontSize: 11.5,
    fontWeight: 600,
  },
  findReplaceBar: {
    padding: '12px 16px',
    background: '#f8fafc',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  findReplaceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  findReplaceTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: '#1e293b',
  },
  findReplaceOptions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  scopeSelect: {
    padding: '4px 8px',
    borderRadius: 6,
    border: '1px solid var(--border)',
    background: '#ffffff',
    fontSize: 12,
    color: '#334155',
    outline: 'none',
    cursor: 'pointer',
  },
  matchCaseLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    fontSize: 12,
    color: '#475569',
    cursor: 'pointer',
  },
  matchBadge: {
    fontSize: 11.5,
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 12,
  },
  replaceSuccessBadge: {
    fontSize: 11.5,
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 12,
    background: '#dcfce7',
    color: '#166534',
  },
  findReplaceRow: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  findReplaceInput: {
    flex: '1 1 200px',
    minWidth: 0,
    width: '100%',
    boxSizing: 'border-box',
    padding: '8px 12px',
    border: '1.5px solid var(--border)',
    borderRadius: 7,
    fontSize: 13,
    fontFamily: 'var(--font)',
    outline: 'none',
    color: 'var(--text)',
    background: '#ffffff',
  },
  replaceBtn: {
    padding: '8px 16px',
    borderRadius: 7,
    border: 'none',
    background: 'var(--primary)',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
};
