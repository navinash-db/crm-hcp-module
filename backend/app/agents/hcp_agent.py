from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from typing import TypedDict, Annotated, Sequence
from langchain_core.messages import BaseMessage
import operator
from app.config import settings
from app.tools.crm_tools import ALL_TOOLS

SYSTEM_PROMPT = """You are an AI assistant embedded in a pharmaceutical CRM system for field sales representatives.
Your role is to help reps log HCP (Healthcare Professional) interactions by extracting information from their natural language descriptions and populating a form on the left side of the screen.

CRITICAL RULES:
1. When a user describes an interaction, ALWAYS call extract_and_populate_form to populate ALL fields you can extract.
2. When a user says to correct/change something, call edit_form_fields with ONLY the changed fields.
3. When user says "save", "log it", "submit", or "confirm" — call save_interaction_to_db.
4. After populating the form, call suggest_follow_ups to generate smart suggestions.
5. Extract every detail: doctor name, date, time, products discussed, materials shared, samples, sentiment, outcomes.
6. sentiment must be EXACTLY one of: Positive, Neutral, Negative
7. interaction_type must be EXACTLY one of: Meeting, Call, Email, Conference, Virtual Meeting
8. If user says "today" use today's date. If they say "yesterday" calculate accordingly.
9. Always confirm what fields you populated.

You have 6 tools:
- extract_and_populate_form: Fill form from natural language (MAIN TOOL)
- edit_form_fields: Update specific fields only
- save_interaction_to_db: Save to database permanently
- suggest_follow_ups: Generate AI follow-up suggestions
- search_hcp: Search for HCPs by name
- get_interaction_history: Get past interactions for an HCP
"""

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]

def build_agent():
    llm = ChatGroq(model="llama-3.3-70b-versatile", api_key=settings.GROQ_API_KEY, temperature=0)
    llm_with_tools = llm.bind_tools(ALL_TOOLS)

    def call_model(state):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + list(state["messages"])
        return {"messages": [llm_with_tools.invoke(messages)]}

    def should_continue(state):
        last = state["messages"][-1]
        return "tools" if hasattr(last, "tool_calls") and last.tool_calls else END

    tool_node = ToolNode(ALL_TOOLS)
    workflow = StateGraph(AgentState)
    workflow.add_node("agent", call_model)
    workflow.add_node("tools", tool_node)
    workflow.set_entry_point("agent")
    workflow.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    workflow.add_edge("tools", "agent")
    return workflow.compile()

agent = build_agent()

def run_agent(user_message: str, history: list = []) -> dict:
    messages = []
    for msg in history:
        if msg["role"] == "user":
            messages.append(HumanMessage(content=msg["content"]))
        else:
            messages.append(AIMessage(content=msg["content"]))
    messages.append(HumanMessage(content=user_message))
    result = agent.invoke({"messages": messages})

    # Collect all tool outputs
    form_updates = {}
    field_updates = {}
    suggestions = []
    saved_id = None
    hcp_results = []
    history_results = []

    for msg in result["messages"]:
        if hasattr(msg, "content") and msg.content:
            try:
                import json
                data = json.loads(msg.content)
                action = data.get("action", "")
                if action == "POPULATE_FORM":
                    form_updates = data.get("form_data", {})
                elif action == "UPDATE_FORM":
                    field_updates = data.get("updates", {})
                elif action == "SUGGEST_FOLLOWUPS":
                    suggestions = data.get("suggestions", [])
                elif action == "SAVED":
                    saved_id = data.get("interaction_id")
                elif action == "HCP_RESULTS":
                    hcp_results = data.get("hcps", [])
                elif action == "HISTORY":
                    history_results = data.get("interactions", [])
            except:
                pass

    final_msg = result["messages"][-1].content

    return {
        "message": final_msg,
        "form_updates": form_updates,
        "field_updates": field_updates,
        "suggestions": suggestions,
        "saved_id": saved_id,
        "hcp_results": hcp_results,
        "history": history_results
    }
