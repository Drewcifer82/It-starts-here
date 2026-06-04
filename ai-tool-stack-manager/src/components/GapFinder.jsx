import { useState } from 'react';
import { callClaude } from '../lib/claude';

export default function GapFinder({ stack, apiKey }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (stack.length === 0) return;
    setLoading(true);
    setError('');
    setResult(null);

    const toolList = stack.map(t => `- ${t.name} (${t.useCase})`).join('\n');

    const prompt = `Here is someone's current AI tool stack:

${toolList}

Based on this stack, identify the gaps — important AI tool categories they don't have covered. Consider these categories: writing, coding assistant, image generation, video generation, audio/transcription, research/search, productivity/automation, data analytics, presentation/design, conversational AI.

Return a JSON object with this exact structure:
{
  "gaps": [
    {
      "category": "category name",
      "icon": "single emoji",
      "why": "1-2 sentences on why this category is useful and what they're missing",
      "topPick": "name of 1 specific tool to try",
      "topPickCost": "e.g. Free tier available or $X/mo",
      "priority": "high|medium|low"
    }
  ],
  "wellCovered": ["category1", "category2"]
}

Only include genuine gaps — categories not covered at all or poorly covered. Prioritize "high" for gaps that most professionals would benefit from. Return 2-5 gaps max. Be specific and practical.`;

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

  const priorityColor = { high: '#ef4444', medium: '#f59e0b', low: '#6b7280' };
  const priorityLabel = { high: 'High priority', medium: 'Worth exploring', low: 'Nice to have' };

  if (stack.length === 0) {
    return (
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1>Gap Finder</h1>
            <p className="page-subtitle">Discover AI tool categories you're missing</p>
          </div>
        </div>
        <div className="empty-state">
          <div className="empty-icon">🧩</div>
          <h2>Add tools to your stack first</h2>
          <p>Gap Finder analyzes what you have to show what you're missing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Gap Finder</h1>
          <p className="page-subtitle">Discover AI tool categories you're missing</p>
        </div>
        <button className="btn-primary" onClick={analyze} disabled={loading || !apiKey}>
          {loading ? 'Analyzing...' : 'Find Gaps'}
        </button>
      </div>

      {!apiKey && (
        <div className="api-key-warning">
          <span>⚠️</span>
          <span>Add your Claude API key in Settings to use AI features.</span>
        </div>
      )}

      <div className="stack-summary-box">
        <h3>Analyzing {stack.length} tools</h3>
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
          <span>Claude is identifying gaps in your stack...</span>
        </div>
      )}

      {result && (
        <div className="analysis-results">
          {result.gaps?.length > 0 ? (
            <>
              <div className="results-header">
                <span className="overlap-count">{result.gaps.length} gap{result.gaps.length > 1 ? 's' : ''} identified</span>
                {result.wellCovered?.length > 0 && (
                  <span className="well-covered">
                    Well covered: {result.wellCovered.join(', ')}
                  </span>
                )}
              </div>
              <div className="gaps-grid">
                {result.gaps.map((gap, i) => (
                  <div key={i} className="gap-card">
                    <div className="gap-card-header">
                      <span className="gap-icon">{gap.icon}</span>
                      <div>
                        <h3 className="gap-category">{gap.category}</h3>
                        <span
                          className="priority-badge"
                          style={{ color: priorityColor[gap.priority] }}
                        >
                          {priorityLabel[gap.priority]}
                        </span>
                      </div>
                    </div>
                    <p className="gap-why">{gap.why}</p>
                    <div className="gap-top-pick">
                      <span className="top-pick-label">Try:</span>
                      <span className="top-pick-name">{gap.topPick}</span>
                      <span className="top-pick-cost">{gap.topPickCost}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="no-overlap-card">
              <div className="no-overlap-icon">🎯</div>
              <h3>Comprehensive coverage</h3>
              <p>Your stack covers the major AI tool categories well.</p>
              {result.wellCovered?.length > 0 && (
                <p className="well-covered-list">Covered: {result.wellCovered.join(', ')}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
