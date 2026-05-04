import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import axios from "axios"

const API = "http://localhost:8000/api"

export const fetchHCPs = createAsyncThunk("crm/fetchHCPs", async () => (await axios.get(`${API}/hcps`)).data)
export const fetchInteractions = createAsyncThunk("crm/fetchInteractions", async () => (await axios.get(`${API}/interactions`)).data)
export const sendChat = createAsyncThunk("crm/sendChat", async ({ message, history }) => (await axios.post(`${API}/chat`, { message, history })).data)

const emptyForm = {
  hcp_name: "", interaction_type: "Meeting", date: new Date().toISOString().split("T")[0],
  time: new Date().toTimeString().slice(0,5), attendees: "", topics_discussed: "",
  materials_shared: "", samples_distributed: "", sentiment: "Neutral",
  outcomes: "", follow_up_actions: ""
}

const slice = createSlice({
  name: "crm",
  initialState: {
    form: { ...emptyForm },
    chatHistory: [],
    hcps: [],
    interactions: [],
    suggestions: [],
    loading: false,
    savedId: null,
    chatLoading: false,
  },
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload
      state.form[field] = value
    },
    resetForm: (state) => { state.form = { ...emptyForm }; state.suggestions = []; state.savedId = null },
    addChatMessage: (state, action) => { state.chatHistory.push(action.payload) },
    clearChat: (state) => { state.chatHistory = [] },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.fulfilled, (state, a) => { state.hcps = a.payload })
      .addCase(fetchInteractions.fulfilled, (state, a) => { state.interactions = a.payload })
      .addCase(sendChat.pending, (state) => { state.chatLoading = true })
      .addCase(sendChat.fulfilled, (state, action) => {
        state.chatLoading = false
        const res = action.payload
        // Populate form if AI extracted data
        if (res.form_updates && Object.keys(res.form_updates).length > 0) {
          Object.entries(res.form_updates).forEach(([k, v]) => {
            if (v !== null && v !== undefined && v !== "") state.form[k] = v
          })
        }
        // Update specific fields
        if (res.field_updates && Object.keys(res.field_updates).length > 0) {
          Object.entries(res.field_updates).forEach(([k, v]) => {
            if (v !== null && v !== undefined) state.form[k] = v
          })
        }
        // AI suggested followups
        if (res.suggestions && res.suggestions.length > 0) {
          state.suggestions = res.suggestions
        }
        // Saved confirmation
        if (res.saved_id) {
          state.savedId = res.saved_id
        }
        // Add AI reply to chat
        state.chatHistory.push({ role: "assistant", content: res.message })
      })
      .addCase(sendChat.rejected, (state) => { state.chatLoading = false })
  }
})

export const { updateFormField, resetForm, addChatMessage, clearChat } = slice.actions
export default slice.reducer
