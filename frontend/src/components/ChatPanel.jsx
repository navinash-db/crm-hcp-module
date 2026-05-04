import React, { useState, useRef, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { sendChat, addChatMessage } from "../store/interactionSlice"
import { Send, Bot, User, Loader } from "lucide-react"

const EXAMPLES = [
  "Today I met with Dr. Sarah Mitchell and discussed CardioMax efficacy. Sentiment was positive and I shared product brochures.",
  "Sorry, the name was actually Dr. John Smith and the sentiment was negative",
  "Add follow up actions: schedule demo next week and send samples",
  "Save this interaction",
]

export default function ChatPanel() {
  const dispatch = useDispatch()
  const { chatHistory, chatLoading } = useSelector(s => s.crm)
  const [input, setInput] = useState("")
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [chatHistory, chatLoading])

  const send = async (msg) => {
    const message = msg || input.trim()
    if (!message || chatLoading) return
    setInput("")
    dispatch(addChatMessage({ role: "user", content: message }))
    dispatch(sendChat({ message, history: chatHistory.slice(-8) }))
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="ai-avatar"><Bot size={16} /></div>
          <div>
            <div className="chat-title">AI Assistant</div>
            <div className="chat-subtitle">Log interaction details via chat</div>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {chatHistory.length === 0 && (
          <div className="chat-welcome">
            <div className="welcome-bubble">
              <Bot size={20} />
              <p>Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure") or ask for help.</p>
            </div>
            <div className="example-prompts">
              {EXAMPLES.map((e, i) => (
                <button key={i} className="example-chip" onClick={() => send(e)}>{e}</button>
              ))}
            </div>
          </div>
        )}

        {chatHistory.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.role}`}>
            <div className="msg-avatar">
              {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className="msg-bubble">
              <p>{msg.content}</p>
            </div>
          </div>
        ))}

        {chatLoading && (
          <div className="chat-msg assistant">
            <div className="msg-avatar"><Bot size={14} /></div>
            <div className="msg-bubble typing">
              <Loader size={13} className="spin" />
              <span>Extracting details & populating form...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input
          className="chat-input"
          placeholder="Describe interaction..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
          disabled={chatLoading}
        />
        <button className="btn-send" onClick={() => send()} disabled={!input.trim() || chatLoading}>
          <Send size={16} />
          Log
        </button>
      </div>
    </div>
  )
}
