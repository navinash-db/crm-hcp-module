import React, { useState, useRef, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { chatWithAgent, addChatMessage, clearChat } from "../store/interactionSlice"
import { Send, Bot, User, Trash2, Loader } from "lucide-react"

export default function ChatInterface() {
  const dispatch = useDispatch()
  const { chatHistory } = useSelector(s => s.interaction)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [chatHistory])

  const sendMessage = async e => {
    e.preventDefault()
    if (!input.trim() || sending) return
    const userMsg = input.trim()
    setInput("")
    setSending(true)
    dispatch(addChatMessage({ role: "user", content: userMsg }))
    const history = chatHistory.slice(-10)
    const result = await dispatch(chatWithAgent({ message: userMsg, history }))
    if (result.payload) dispatch(addChatMessage({ role: "assistant", content: result.payload }))
    setSending(false)
  }

  const suggestions = [
    "Log a visit with Dr. Sarah Mitchell about CardioMax for 30 minutes",
    "Show interaction history for HCP 1",
    "Schedule a follow-up with interaction 1 for 2026-05-15",
    "Search for cardiologists",
  ]

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="chat-header-info"><Bot size={20} /><span>AI CRM Assistant</span></div>
        <button className="btn-icon" onClick={() => dispatch(clearChat())}><Trash2 size={16} /></button>
      </div>
      <div className="chat-messages">
        {chatHistory.length === 0 && (
          <div className="chat-empty">
            <Bot size={40} />
            <h3>Hi! I am your CRM AI Assistant</h3>
            <p>I can help you log interactions, search HCPs, schedule follow-ups, and more.</p>
            <div className="suggestions">
              {suggestions.map((s, i) => (
                <button key={i} className="suggestion-chip" onClick={() => setInput(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {chatHistory.map((msg, i) => (
          <div key={i} className={"message " + msg.role}>
            <div className="message-icon">{msg.role === "user" ? <User size={16} /> : <Bot size={16} />}</div>
            <div className="message-bubble"><p>{msg.content}</p></div>
          </div>
        ))}
        {sending && (
          <div className="message assistant">
            <div className="message-icon"><Bot size={16} /></div>
            <div className="message-bubble typing"><Loader size={14} className="spin" /><span>Thinking...</span></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <form className="chat-input-area" onSubmit={sendMessage}>
        <input value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask me to log an interaction, search HCPs..." disabled={sending} />
        <button type="submit" disabled={!input.trim() || sending} className="btn-send"><Send size={18} /></button>
      </form>
    </div>
  )
}