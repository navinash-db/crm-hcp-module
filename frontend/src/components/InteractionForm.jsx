import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { updateFormField, resetForm } from "../store/interactionSlice"
import { Search, Plus, Save, RotateCcw } from "lucide-react"

const INTERACTION_TYPES = ["Meeting", "Call", "Email", "Conference", "Virtual Meeting"]
const SENTIMENTS = ["Positive", "Neutral", "Negative"]
const SENTIMENT_COLORS = { Positive: "#16a34a", Neutral: "#2563eb", Negative: "#dc2626" }

export default function InteractionForm() {
  const dispatch = useDispatch()
  const { form, suggestions, savedId, chatLoading } = useSelector(s => s.crm)

  const update = (field, value) => dispatch(updateFormField({ field, value }))

  return (
    <div className="form-panel">
      <div className="form-panel-header">
        <h2>Interaction Details</h2>
        <div className="form-panel-actions">
          <button className="btn-ghost" onClick={() => dispatch(resetForm())} title="Reset form">
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {savedId && (
        <div className="saved-banner">✓ Interaction #{savedId} saved successfully!</div>
      )}

      <div className="form-body">
        {/* HCP Name */}
        <div className="form-row two-col">
          <div className="form-group">
            <label>HCP Name</label>
            <div className="input-with-icon">
              <Search size={14} className="input-icon" />
              <input
                className={`form-input ${chatLoading ? "ai-filling" : ""} ${form.hcp_name ? "filled" : ""}`}
                placeholder="Search or select HCP..."
                value={form.hcp_name}
                onChange={e => update("hcp_name", e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Interaction Type</label>
            <select className={`form-input ${form.interaction_type ? "filled" : ""}`} value={form.interaction_type} onChange={e => update("interaction_type", e.target.value)}>
              {INTERACTION_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        {/* Date & Time */}
        <div className="form-row two-col">
          <div className="form-group">
            <label>Date</label>
            <input type="date" className={`form-input ${form.date ? "filled" : ""}`} value={form.date} onChange={e => update("date", e.target.value)} />
          </div>
          <div className="form-group">
            <label>Time</label>
            <input type="time" className={`form-input ${form.time ? "filled" : ""}`} value={form.time} onChange={e => update("time", e.target.value)} />
          </div>
        </div>

        {/* Attendees */}
        <div className="form-group">
          <label>Attendees</label>
          <input className={`form-input ${form.attendees ? "filled" : ""}`} placeholder="Enter names or search..." value={form.attendees} onChange={e => update("attendees", e.target.value)} />
        </div>

        {/* Topics Discussed */}
        <div className="form-group">
          <label>Topics Discussed</label>
          <textarea className={`form-textarea ${form.topics_discussed ? "filled" : ""}`} placeholder="Enter key discussion points..." value={form.topics_discussed} onChange={e => update("topics_discussed", e.target.value)} rows={3} />
          <button className="btn-voice"><span>🎤</span> Summarize from Voice Note (Requires Consent)</button>
        </div>

        {/* Materials */}
        <div className="form-group">
          <label>Materials Shared / Samples Distributed</label>
          <div className="materials-grid">
            <div className="materials-box">
              <div className="materials-label">
                <span>Materials Shared</span>
                <button className="btn-add"><Search size={12}/> Search/Add</button>
              </div>
              <input className={`form-input ${form.materials_shared ? "filled" : ""}`} placeholder="No materials added" value={form.materials_shared} onChange={e => update("materials_shared", e.target.value)} />
            </div>
            <div className="materials-box">
              <div className="materials-label">
                <span>Samples Distributed</span>
                <button className="btn-add"><Plus size={12}/> Add Sample</button>
              </div>
              <input className={`form-input ${form.samples_distributed ? "filled" : ""}`} placeholder="No samples added" value={form.samples_distributed} onChange={e => update("samples_distributed", e.target.value)} />
            </div>
          </div>
        </div>

        {/* Sentiment */}
        <div className="form-group">
          <label>Observed/Inferred HCP Sentiment</label>
          <div className="sentiment-group">
            {SENTIMENTS.map(s => (
              <label key={s} className={`sentiment-option ${form.sentiment === s ? "selected" : ""}`} style={form.sentiment === s ? { borderColor: SENTIMENT_COLORS[s], color: SENTIMENT_COLORS[s] } : {}}>
                <input type="radio" name="sentiment" value={s} checked={form.sentiment === s} onChange={() => update("sentiment", s)} />
                <span className="sentiment-dot" style={{ background: form.sentiment === s ? SENTIMENT_COLORS[s] : "#cbd5e1" }} />
                {s}
              </label>
            ))}
          </div>
        </div>

        {/* Outcomes */}
        <div className="form-group">
          <label>Outcomes</label>
          <textarea className={`form-textarea ${form.outcomes ? "filled" : ""}`} placeholder="Key outcomes or agreements..." value={form.outcomes} onChange={e => update("outcomes", e.target.value)} rows={2} />
        </div>

        {/* Follow-up Actions */}
        <div className="form-group">
          <label>Follow-up Actions</label>
          <textarea className={`form-textarea ${form.follow_up_actions ? "filled" : ""}`} placeholder="Enter next steps or tasks..." value={form.follow_up_actions} onChange={e => update("follow_up_actions", e.target.value)} rows={2} />
        </div>

        {/* AI Suggested Follow-ups */}
        {suggestions.length > 0 && (
          <div className="ai-suggestions">
            <label>⚡ AI Suggested Follow-ups</label>
            {suggestions.map((s, i) => (
              <button key={i} className="suggestion-item" onClick={() => update("follow_up_actions", (form.follow_up_actions ? form.follow_up_actions + "\n" : "") + s)}>
                + {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
