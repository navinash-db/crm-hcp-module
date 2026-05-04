import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { logInteraction, updateInteraction, setEditingId } from "../store/interactionSlice"
import { Save, X } from "lucide-react"

const defaultForm = { hcp_id: "", interaction_type: "visit", duration_minutes: "", products_discussed: "", key_topics: "", sentiment: "neutral", notes: "", rep_name: "", next_steps: "", follow_up_date: "" }

export default function LogInteractionForm() {
  const dispatch = useDispatch()
  const { hcps, editingId, interactions, loading } = useSelector(s => s.interaction)
  const [form, setForm] = useState(defaultForm)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (editingId) { const found = interactions.find(i => i.id === editingId); if (found) setForm({ ...defaultForm, ...found }) }
    else setForm(defaultForm)
  }, [editingId])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    if (editingId) await dispatch(updateInteraction({ id: editingId, data: form }))
    else await dispatch(logInteraction(form))
    setForm(defaultForm)
    dispatch(setEditingId(null))
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>{editingId ? "Edit Interaction" : "Log New Interaction"}</h2>
        {editingId && <button className="btn-icon" onClick={() => dispatch(setEditingId(null))}><X size={18} /></button>}
      </div>
      {success && <div className="alert-success">Interaction saved successfully!</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Healthcare Professional *</label>
            <select name="hcp_id" value={form.hcp_id} onChange={handleChange} required>
              <option value="">Select HCP...</option>
              {hcps.map(h => <option key={h.id} value={h.id}>{h.name} - {h.specialty}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Interaction Type</label>
            <select name="interaction_type" value={form.interaction_type} onChange={handleChange}>
              {["visit","call","email","conference","virtual_meeting"].map(t => <option key={t} value={t}>{t.replace("_"," ").toUpperCase()}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Sales Rep Name</label>
            <input name="rep_name" value={form.rep_name} onChange={handleChange} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label>Duration (minutes)</label>
            <input type="number" name="duration_minutes" value={form.duration_minutes} onChange={handleChange} placeholder="30" />
          </div>
          <div className="form-group full-width">
            <label>Products Discussed</label>
            <input name="products_discussed" value={form.products_discussed} onChange={handleChange} placeholder="e.g., CardioMax, NeuroPlus" />
          </div>
          <div className="form-group full-width">
            <label>Key Topics</label>
            <input name="key_topics" value={form.key_topics} onChange={handleChange} placeholder="e.g., efficacy, dosage, side effects" />
          </div>
          <div className="form-group">
            <label>HCP Sentiment</label>
            <select name="sentiment" value={form.sentiment} onChange={handleChange}>
              {["positive","neutral","negative","interested","skeptical"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Follow-up Date</label>
            <input type="date" name="follow_up_date" value={form.follow_up_date} onChange={handleChange} />
          </div>
          <div className="form-group full-width">
            <label>Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Detailed notes from the interaction..." />
          </div>
          <div className="form-group full-width">
            <label>Next Steps</label>
            <textarea name="next_steps" value={form.next_steps} onChange={handleChange} rows={2} placeholder="Action items and follow-up tasks..." />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            <Save size={16} />{loading ? "Saving..." : editingId ? "Update Interaction" : "Log Interaction"}
          </button>
        </div>
      </form>
    </div>
  )
}