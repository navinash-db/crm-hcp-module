import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { deleteInteraction, setEditingId, setActiveTab } from "../store/interactionSlice"
import { Edit2, Trash2, Calendar, Clock, User } from "lucide-react"

const sentimentColor = { positive: "#437a22", neutral: "#01696f", negative: "#a12c7b", interested: "#006494", skeptical: "#da7101" }

export default function InteractionHistory() {
  const dispatch = useDispatch()
  const { interactions, hcps } = useSelector(s => s.interaction)
  const getHCPName = id => { const h = hcps.find(h => h.id === id); return h ? h.name : "Unknown HCP" }

  const handleEdit = id => {
    dispatch(setEditingId(id))
    dispatch(setActiveTab("form"))
  }

  if (interactions.length === 0) {
    return (
      <div className="empty-state">
        <Calendar size={48} />
        <h3>No interactions yet</h3>
        <p>Start by logging your first HCP interaction using the form or chat.</p>
      </div>
    )
  }

  return (
    <div className="history-container">
      <h2>Interaction History ({interactions.length})</h2>
      <div className="interaction-list">
        {interactions.map(interaction => (
          <div key={interaction.id} className="interaction-card">
            <div className="card-header">
              <div className="card-title">
                <User size={16} />
                <strong>{getHCPName(interaction.hcp_id)}</strong>
                <span className="badge">{interaction.interaction_type}</span>
              </div>
              <div className="card-actions">
                <button className="btn-icon" onClick={() => handleEdit(interaction.id)}><Edit2 size={15} /></button>
                <button className="btn-icon danger" onClick={() => dispatch(deleteInteraction(interaction.id))}><Trash2 size={15} /></button>
              </div>
            </div>
            <div className="card-meta">
              <span><Calendar size={12} />{new Date(interaction.date).toLocaleDateString()}</span>
              {interaction.duration_minutes && <span><Clock size={12} />{interaction.duration_minutes} min</span>}
              {interaction.sentiment && <span className="sentiment-badge" style={{ color: sentimentColor[interaction.sentiment] || "#333" }}>{interaction.sentiment}</span>}
              <span className={"status-badge status-" + interaction.status}>{interaction.status}</span>
            </div>
            {interaction.products_discussed && <p className="card-detail"><strong>Products:</strong> {interaction.products_discussed}</p>}
            {interaction.key_topics && <p className="card-detail"><strong>Topics:</strong> {interaction.key_topics}</p>}
            {interaction.summary && <p className="card-detail card-summary"><strong>AI Summary:</strong> {interaction.summary}</p>}
            {interaction.next_steps && <p className="card-detail"><strong>Next Steps:</strong> {interaction.next_steps}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}