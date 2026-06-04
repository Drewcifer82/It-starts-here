import { useState } from 'react';
import { TOOL_CATALOG } from '../data/toolCatalog';
import { callClaude } from '../lib/claude';

function ToolSelector({ label, value, onChange, allTools }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = allTools.filter(t =>
    !query || t.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="tool-selector">
      <label className="selector-label">{label}</label>
      <div className="selector-input-wrapper">
        <input
          type="text"
          className="selector-input"
          placeholder={value || 'Select or type a tool name...'}
          value={open ? query : value}
          onFocus={() => { setOpen(true); setQuery(''); }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={e => { setQuery(e.target.value); onChange(e.target.value); }}
        />
        {value && !open && (
          <button className="selector-clear" onClick={() => { onChange(''); setQuery(''); }}>✕</button>
        )}
      </div>
      {open && filtered.length > 0 && (
        <div className="selector-dropdown">
          {filtered.slice(0, 10).map(t => (
            <div
              key={t}
              className="selector-option"
              onMouseDown={() => { onChange(t); setOpen(false); }}
            >
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CompareView({ stack, apiKey }) {
  const [toolA, setToolA] = useState('');
  const [toolB, setToolB] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const catalogNames = TOOL_CATALOG.map(t => t.name);
  const stackNames = stack.map(t => t.name);
  const allTools = [...new Set([...stackNames, ...catalogNames])].sort();

  const compare = async () => {
    if (!toolA || !toolB) return;
    setLoading(true);
    setError('');
    setResult(null);

    const prompt = `Compare these two AI tools side by side:

Tool A: ${toolA}
Tool B: ${toolB}

Return a JSON object with this exact structure:
{
  "toolA": {
    "name": "${toolA}",
    "strengths": ["strength 1", "strength 2", "strength 3"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "bestFor": "who should use this",
    "pricing": "pricing summary",
    "verdict": "1 sentence summary"
  },
  "toolB": {
    "name": "${toolB}",
    "strengths": ["strength 1", "strength 2", "strength 3"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "bestFor": "who should use this",
    "pricing": "pricing summary",
    "verdict": "1 sentence summary"
  },
  "recommendation": "Direct 2-3 sentence recommendation on which to use when. Be specific about use cases.",
  "theyreActuallyDifferent": true or false (true if these tools serve different purposes)
}

Be direct and specific. If they're very different tools, note that clearly.`;

    try {
      const text = await callClaude(prompt, apiKey);
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Could not parse response');
      setResult(JSON.parse(jsonMatch[0]));
    } catch (err) {
      setError(err.message || 'Comparison failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Compare Tools</h1>
          <p className="page-subtitle">Side-by-side breakdown of any two AI tools</p>
        </div>
      </div>

      {!apiKey && (
        <div className="api-key-warning">
          <span>⚠️</span>
          <span>Add your Claude API key in Settings to use AI features.</span>
        </div>
      )}

      <div className="compare-selectors">
        <ToolSelector label="Tool A" value={toolA} onChange={setToolA} allTools={allTools} />
        <div className="compare-vs">vs</div>
        <ToolSelector label="Tool B" value={toolB} onChange={setToolB} allTools={allTools} />
        <button
          className="btn-primary compare-btn"
          onClick={compare}
          disabled={!toolA || !toolB || loading || !apiKey}
        >
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading-box">
          <div className="spinner" />
          <span>Claude is comparing {toolA} and {toolB}...</span>
        </div>
      )}

      {result && (
        <div className="compare-results">
          {result.theyreActuallyDifferent && (
            <div className="different-tools-notice">
              Note: These tools serve different primary purposes — comparison below covers their distinct strengths.
            </div>
          )}

          <div className="compare-grid">
            {[result.toolA, result.toolB].map((tool, i) => (
              <div key={i} className="compare-column">
                <h2 className="compare-tool-name">{tool?.name}</h2>
                <p className="compare-verdict">{tool?.verdict}</p>

                <div className="compare-section">
                  <h4>Strengths</h4>
                  <ul className="compare-list strengths">
                    {tool?.strengths?.map((s, j) => <li key={j}>{s}</li>)}
                  </ul>
                </div>

                <div className="compare-section">
                  <h4>Weaknesses</h4>
                  <ul className="compare-list weaknesses">
                    {tool?.weaknesses?.map((w, j) => <li key={j}>{w}</li>)}
                  </ul>
                </div>

                <div className="compare-section">
                  <h4>Best for</h4>
                  <p className="compare-best-for">{tool?.bestFor}</p>
                </div>

                <div className="compare-section">
                  <h4>Pricing</h4>
                  <p className="compare-pricing">{tool?.pricing}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="compare-recommendation">
            <h3>Bottom line</h3>
            <p>{result.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
