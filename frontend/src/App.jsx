import React, { useEffect } from "react"
import { Provider, useDispatch } from "react-redux"
import { store } from "./store"
import { fetchHCPs } from "./store/interactionSlice"
import InteractionForm from "./components/InteractionForm"
import ChatPanel from "./components/ChatPanel"
import "./styles/main.css"

function AppContent() {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchHCPs()) }, [])
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="CRM Logo">
            <rect width="28" height="28" rx="6" fill="#2563eb"/>
            <path d="M7 18 L12 11 L16 15 L20 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="20" cy="9" r="2" fill="white"/>
          </svg>
          <span className="header-title">Log HCP Interaction</span>
        </div>
        <div className="header-right">
          <span className="header-badge">AI-First CRM</span>
        </div>
      </header>
      <div className="split-screen">
        <div className="left-panel">
          <InteractionForm />
        </div>
        <div className="right-panel">
          <ChatPanel />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return <Provider store={store}><AppContent /></Provider>
}
