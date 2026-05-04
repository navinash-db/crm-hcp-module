import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchHCPs, fetchInteractions, setActiveTab } from "../store/interactionSlice"
import LogInteractionForm from "../components/LogInteractionForm"
import ChatInterface from "../components/ChatInterface"
import InteractionHistory from "../components/InteractionHistory"
import { FileText, MessageSquare, History, Activity } from "lucide-react"

export default function LogInteractionPage() {
  const dispatch = useDispatch()
  const { activeTab, interactions } = useSelector(s => s.interaction)

  useEffect(() => {
    dispatch(fetchHCPs())
    dispatch(fetchInteractions())
  }, [])

  const tabs = [
    { id: "form", label: "Log via Form", Icon: FileText },
    { id: "chat", label: "AI Chat", Icon: MessageSquare },
    { id: "history", label: "History", Icon: History, count: interactions.length },
  ]

  return (
    <div className="page">
      <header className="page-header">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-label="CRM HCP Logo">
            <rect width="32" height="32" rx="8" fill="#01696f"/>
            <path d="M8 20 L14 12 L18 17 L22 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="24" cy="10" r="2" fill="white"/>
          </svg>
          <div>
            <h1>HCP CRM</h1>
            <span>Log Interaction Module</span>
          </div>
        </div>
        <div className="stat-badge">
          <Activity size={14} />
          <span>{interactions.length} Interactions logged</span>
        </div>
      </header>

      <div className="tab-bar">
        {tabs.map(({ id, label, Icon, count }) => (
          <button key={id} className={"tab-btn " + (activeTab === id ? "active" : "")} onClick={() => dispatch(setActiveTab(id))}>
            <Icon size={16} />{label}
            {count > 0 && <span className="tab-count">{count}</span>}
          </button>
        ))}
      </div>

      <main className="page-main">
        {activeTab === "form" && <LogInteractionForm />}
        {activeTab === "chat" && <ChatInterface />}
        {activeTab === "history" && <InteractionHistory />}
      </main>
    </div>
  )
}