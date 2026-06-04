import { useState } from 'react';
import { callClaude } from '../lib/claude';

export default function OverlapDetection({ stack, apiKey }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (stack.length < 2) return;
    setLoading(true);
    setError('');
    setResult(null);

    const toolList = stack.map(t => `- ${t.name} (${t.useCase}, $${t.cost}/mo)`).join('\n');

    const prompt = `Analyze this AI tool stack for overlaps and redundancies:

${toolList}

Return a JSON object with this exact structure:
{
  "overlaps": [
    {
      "tools": ["Tool A", "Tool B"],
      "category": "what they both do",
      "summary": "1-2 sentence explanation of the overlap",
      "recommendation": "which to keep and why (be direct)"
    }
  ],
  "noOverlaps": "brief note if the stack looks lean with no major overlaps"
}

Only identify genuine functional overlaps where both tools solve the same primary problem. Be direct and specific. If there are no overlaps, return an empty overlaps array.`;

    try {
      const text = await callClaude(prompt, apiKey);
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Could not parse response');
      setResult(JSON.parse(jsonMatch[0]));
    } catch (err) {
      setError(err.message || 'Analysis failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  if (stack.length < 2) {
    return (
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1>Overlap Detection</h1>
            <p className="page-subtitle">Identify where tools in your stack duplicate each other</p>
          </div>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🔄</div>
          <h2>Add at least 2 tools to your stack</h2>
          <p>Overlap detection works best with 3+ tools.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Overlap Detection</h1>
          <p className="page-subtitle">Identify where tools in your stack duplicate each other</p>
        </div>
        <button className="btn-primary" onClick={analyze} disabled={loading || !apiKey}>
          {loading ? 'Analyzing...' : 'Analyze Stack'}
        </button>
      </div>

      {!apiKey && (
        <div className="api-key-warning">
          <span>⚠️</span>
          <span>Add your Claude API key in Settings to use AI features.</span>
        </div>
      )}

      <div className="stack-summary-box">
        <h3>Your stack ({stack.length} tools)</h3>
        <div className="stack-chips">
          {stack.map(t => (
            <span key={t.id} className="stack-chip">{t.name}</span>
          ))}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading-box">
          <div className="spinner" />
          <span>Claude is analyzing your stack for overlaps...</span>
        </div>
      )}

      {result && (
        <div className="analysis-results">
          {result.overlaps?.length > 0 ? (
            <>
              <div className="results-header">
                <span className="overlap-count">{result.overlaps.length} overlap{result.overlaps.length > 1 ? 's' : ''} found</span>
              </div>
              {result.overlaps.map((overlap, i) => (
                <div key={i} className="overlap-card">
                  <div className="overlap-tools">
                    {overlap.tools.map(t => <span key={t} className="overlap-tool-chip">{t}</span>)}
                    <span className="overlap-connector">both handle</span>
                    <span className="overlap-category">{overlap.category}</span>
                  </div>
                  <p className="overlap-summary">{overlap.summary}</p>
                  <div className="overlap-recommendation">
                    <span className="rec-label">Recommendation:</span> {overlap.recommendation}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="no-overlap-card">
              <div className="no-overlap-icon">✓</div>
              <h3>No major overlaps found</h3>
              <p>{result.noOverlaps || 'Your stack looks lean — each tool covers distinct ground.'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
