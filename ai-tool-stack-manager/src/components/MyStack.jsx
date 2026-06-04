import { useState } from 'react';
import { CATEGORIES } from '../data/toolCatalog';

const USE_CASES = [
  'Writing & Content',
  'Coding',
  'Image Generation',
  'Video Generation',
  'Audio / Transcription',
  'Research',
  'Productivity / Automation',
  'Conversational AI / Chat',
  'Data & Analytics',
  'Presentations / Design',
  'Other',
];

function AddToolModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ name: '', cost: '', useCase: USE_CASES[0], notes: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Tool name is required'); return; }
    if (form.cost === '' || isNaN(parseFloat(form.cost)) || parseFloat(form.cost) < 0) {
      setError('Enter a valid monthly cost (0 for free tools)');
      return;
    }
    onAdd({ id: Date.now().toString(), name: form.name.trim(), cost: parseFloat(form.cost), useCase: form.useCase, notes: form.notes.trim(), addedAt: new Date().toISOString() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Tool to Stack</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tool Name *</label>
            <input
              type="text"
              placeholder="e.g. ChatGPT, Midjourney, Cursor..."
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Monthly Cost ($) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0 for free tools"
              value={form.cost}
              onChange={e => setForm(f => ({ ...f, cost: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Primary Use Case</label>
            <select value={form.useCase} onChange={e => setForm(f => ({ ...f, useCase: e.target.value }))}>
              {USE_CASES.map(uc => <option key={uc}>{uc}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Notes (optional)</label>
            <input
              type="text"
              placeholder="Why you use it, team size, tier, etc."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Add to Stack</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StackToolCard({ tool, onRemove, onEdit }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const category = CATEGORIES.find(c => c.label === tool.useCase);

  return (
    <div className="tool-card stack-card">
      <div className="tool-card-header">
        <div>
          <span className="tool-category-badge">{category?.icon || '🔧'} {tool.useCase}</span>
          <h3 className="tool-name">{tool.name}</h3>
          {tool.notes && <p className="tool-notes">{tool.notes}</p>}
        </div>
        <div className="tool-card-cost">
          <span className="cost-amount">${tool.cost === 0 ? 'Free' : `${tool.cost.toFixed(2)}`}</span>
          {tool.cost > 0 && <span className="cost-label">/mo</span>}
        </div>
      </div>
      <div className="tool-card-actions">
        {confirmDelete ? (
          <>
            <span className="confirm-text">Remove this tool?</span>
            <button className="btn-danger-sm" onClick={() => onRemove(tool.id)}>Yes, remove</button>
            <button className="btn-ghost-sm" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </>
        ) : (
          <button className="btn-ghost-sm" onClick={() => setConfirmDelete(true)}>Remove</button>
        )}
      </div>
    </div>
  );
}

export default function MyStack({ stack, onStackChange }) {
  const [showModal, setShowModal] = useState(false);

  const totalCost = stack.reduce((sum, t) => sum + t.cost, 0);
  const freeToolsCount = stack.filter(t => t.cost === 0).length;
  const paidToolsCount = stack.filter(t => t.cost > 0).length;

  const byCategory = stack.reduce((acc, tool) => {
    const key = tool.useCase;
    if (!acc[key]) acc[key] = [];
    acc[key].push(tool);
    return acc;
  }, {});

  const handleAdd = (tool) => {
    onStackChange([...stack, tool]);
  };

  const handleRemove = (id) => {
    onStackChange(stack.filter(t => t.id !== id));
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>My Stack</h1>
          <p className="page-subtitle">Track every AI tool you're paying for or actively using</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Tool
        </button>
      </div>

      {stack.length > 0 && (
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">${totalCost.toFixed(2)}</span>
            <span className="stat-label">Monthly spend</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">${(totalCost * 12).toFixed(0)}</span>
            <span className="stat-label">Annual spend</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stack.length}</span>
            <span className="stat-label">Total tools</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{paidToolsCount}</span>
            <span className="stat-label">Paid tools</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{Object.keys(byCategory).length}</span>
            <span className="stat-label">Categories covered</span>
          </div>
        </div>
      )}

      {stack.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h2>Your stack is empty</h2>
          <p>Add the AI tools you're currently using to get started. Track costs, spot overlaps, and find gaps.</p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>Add your first tool</button>
        </div>
      ) : (
        <div className="stack-sections">
          {Object.entries(byCategory).sort().map(([category, tools]) => (
            <div key={category} className="stack-section">
              <h2 className="section-title">{category}</h2>
              <div className="tools-grid">
                {tools.map(tool => (
                  <StackToolCard key={tool.id} tool={tool} onRemove={handleRemove} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <AddToolModal onAdd={handleAdd} onClose={() => setShowModal(false)} />}
    </div>
  );
}
