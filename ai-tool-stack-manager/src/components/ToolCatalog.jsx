import { useState } from 'react';
import { TOOL_CATALOG, CATEGORIES } from '../data/toolCatalog';

function ToolCard({ tool, inStack, onAdd }) {
  const category = CATEGORIES.find(c => c.id === tool.category);

  return (
    <div className="tool-card catalog-card">
      <div className="catalog-card-header">
        <div className="catalog-card-meta">
          <span className="tool-category-badge">{category?.icon} {category?.label}</span>
          {tool.freeTier && <span className="free-tier-badge">Free tier</span>}
        </div>
        <div className="catalog-cost">
          <span className="catalog-cost-label">{tool.costLabel}</span>
        </div>
      </div>

      <h3 className="tool-name">{tool.name}</h3>
      <p className="tool-company">{tool.company}</p>
      <p className="tool-description">{tool.description}</p>

      <div className="tool-best-for">
        <span className="best-for-label">Best for:</span> {tool.bestFor}
      </div>

      <div className="catalog-card-footer">
        {inStack ? (
          <span className="in-stack-badge">✓ In your stack</span>
        ) : (
          <button className="btn-add-to-stack" onClick={() => onAdd(tool)}>
            + Add to Stack
          </button>
        )}
      </div>
    </div>
  );
}

export default function ToolCatalog({ stack, onStackChange }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const stackIds = new Set(stack.map(t => t.name.toLowerCase()));
  const stackCatalogIds = new Set(stack.map(t => t.catalogId).filter(Boolean));

  const filtered = TOOL_CATALOG.filter(tool => {
    const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
    const matchesSearch = !search.trim() ||
      tool.name.toLowerCase().includes(search.toLowerCase()) ||
      tool.description.toLowerCase().includes(search.toLowerCase()) ||
      tool.company.toLowerCase().includes(search.toLowerCase()) ||
      tool.bestFor.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const grouped = filtered.reduce((acc, tool) => {
    const cat = tool.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(tool);
    return acc;
  }, {});

  const handleAddFromCatalog = (catalogTool) => {
    const category = CATEGORIES.find(c => c.id === catalogTool.category);
    const newTool = {
      id: Date.now().toString(),
      catalogId: catalogTool.id,
      name: catalogTool.name,
      cost: catalogTool.monthlyCost,
      useCase: category?.label || 'Other',
      notes: `Added from catalog`,
      addedAt: new Date().toISOString(),
    };
    onStackChange([...stack, newTool]);
  };

  const isInStack = (tool) => {
    return stackCatalogIds.has(tool.id) || stackIds.has(tool.name.toLowerCase());
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Tool Catalog</h1>
          <p className="page-subtitle">Browse popular AI tools organized by what problem they solve</p>
        </div>
      </div>

      <div className="catalog-controls">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search tools, use cases, companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>✕</button>
          )}
        </div>

        <div className="category-filters">
          <button
            className={`category-filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All ({TOOL_CATALOG.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = TOOL_CATALOG.filter(t => t.category === cat.id).length;
            if (count === 0) return null;
            return (
              <button
                key={cat.id}
                className={`category-filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.icon} {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h2>No tools found</h2>
          <p>Try a different search or category filter.</p>
          <button className="btn-secondary" onClick={() => { setSearch(''); setSelectedCategory('all'); }}>
            Clear filters
          </button>
        </div>
      ) : selectedCategory !== 'all' ? (
        <div className="tools-grid">
          {filtered.map(tool => (
            <ToolCard key={tool.id} tool={tool} inStack={isInStack(tool)} onAdd={handleAddFromCatalog} />
          ))}
        </div>
      ) : (
        <div className="catalog-sections">
          {CATEGORIES.map(cat => {
            const tools = grouped[cat.id];
            if (!tools?.length) return null;
            return (
              <div key={cat.id} className="catalog-section">
                <div className="catalog-section-header">
                  <h2 className="section-title">{cat.icon} {cat.label}</h2>
                  <p className="section-description">{cat.description}</p>
                </div>
                <div className="tools-grid">
                  {tools.map(tool => (
                    <ToolCard key={tool.id} tool={tool} inStack={isInStack(tool)} onAdd={handleAddFromCatalog} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
