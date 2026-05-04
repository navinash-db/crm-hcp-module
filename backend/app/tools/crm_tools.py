from langchain_core.tools import tool
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.models.interaction import Interaction, HCP
from datetime import datetime
from typing import Optional
import json

def get_db_session():
    return SessionLocal()

@tool
def extract_and_populate_form(
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    date: Optional[str] = None,
    time: Optional[str] = None,
    attendees: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    sentiment: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None
) -> str:
    """
    TOOL 1 - Log Interaction: Extracts entities from natural language and returns
    structured form data to populate the UI form fields. Use this when user describes
    an interaction. Extract ALL mentioned details.
    sentiment must be one of: Positive, Neutral, Negative
    interaction_type must be one of: Meeting, Call, Email, Conference, Virtual Meeting
    date format: YYYY-MM-DD, time format: HH:MM
    """
    today = datetime.now().strftime("%Y-%m-%d")
    now_time = datetime.now().strftime("%H:%M")
    form_data = {
        "hcp_name": hcp_name or "",
        "interaction_type": interaction_type or "Meeting",
        "date": date or today,
        "time": time or now_time,
        "attendees": attendees or "",
        "topics_discussed": topics_discussed or "",
        "materials_shared": materials_shared or "",
        "samples_distributed": samples_distributed or "",
        "sentiment": sentiment or "Neutral",
        "outcomes": outcomes or "",
        "follow_up_actions": follow_up_actions or ""
    }
    return json.dumps({
        "action": "POPULATE_FORM",
        "form_data": form_data,
        "message": f"Form populated with interaction details{' for ' + hcp_name if hcp_name else ''}."
    })


@tool
def edit_form_fields(
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    date: Optional[str] = None,
    time: Optional[str] = None,
    attendees: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    sentiment: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None
) -> str:
    """
    TOOL 2 - Edit Interaction: Updates ONLY the specified fields in the form.
    Use this when user says to correct or change specific fields.
    Only pass fields that need to be updated — leave others as None.
    sentiment must be one of: Positive, Neutral, Negative
    """
    updates = {}
    if hcp_name is not None: updates["hcp_name"] = hcp_name
    if interaction_type is not None: updates["interaction_type"] = interaction_type
    if date is not None: updates["date"] = date
    if time is not None: updates["time"] = time
    if attendees is not None: updates["attendees"] = attendees
    if topics_discussed is not None: updates["topics_discussed"] = topics_discussed
    if materials_shared is not None: updates["materials_shared"] = materials_shared
    if samples_distributed is not None: updates["samples_distributed"] = samples_distributed
    if sentiment is not None: updates["sentiment"] = sentiment
    if outcomes is not None: updates["outcomes"] = outcomes
    if follow_up_actions is not None: updates["follow_up_actions"] = follow_up_actions
    return json.dumps({
        "action": "UPDATE_FORM",
        "updates": updates,
        "message": f"Updated {len(updates)} field(s): {', '.join(updates.keys())}"
    })


@tool
def save_interaction_to_db(
    hcp_name: str,
    interaction_type: str,
    date: str,
    time: str,
    attendees: str,
    topics_discussed: str,
    materials_shared: str,
    samples_distributed: str,
    sentiment: str,
    outcomes: str,
    follow_up_actions: str
) -> str:
    """
    TOOL 3 - Save Interaction: Saves the current form data permanently to the database.
    Use this when user says 'save', 'log it', 'submit', or 'confirm'.
    """
    db = get_db_session()
    try:
        interaction = Interaction(
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            date=date,
            time=time,
            attendees=attendees,
            topics_discussed=topics_discussed,
            materials_shared=materials_shared,
            samples_distributed=samples_distributed,
            sentiment=sentiment,
            outcomes=outcomes,
            follow_up_actions=follow_up_actions,
            status="completed"
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return json.dumps({
            "action": "SAVED",
            "interaction_id": interaction.id,
            "message": f"Interaction saved successfully with ID {interaction.id}!"
        })
    except Exception as e:
        db.rollback()
        return json.dumps({"action": "ERROR", "message": str(e)})
    finally:
        db.close()


@tool
def suggest_follow_ups(topics_discussed: str, sentiment: str, hcp_name: str) -> str:
    """
    TOOL 4 - Suggest Follow-ups: Generates AI-powered follow-up action suggestions
    based on the interaction topics, sentiment and HCP. Returns smart next-step suggestions
    that appear in the 'AI Suggested Follow-ups' section of the form.
    """
    suggestions = []
    topics_lower = topics_discussed.lower() if topics_discussed else ""
    sentiment_lower = sentiment.lower() if sentiment else "neutral"

    if "efficacy" in topics_lower or "product" in topics_lower:
        suggestions.append(f"Send {hcp_name} detailed efficacy data and clinical trial results")
    if "sample" in topics_lower or "brochure" in topics_lower:
        suggestions.append(f"Follow up to confirm {hcp_name} received the materials")
    if sentiment_lower == "positive":
        suggestions.append(f"Schedule follow-up meeting with {hcp_name} in 2 weeks")
        suggestions.append(f"Add {hcp_name} to advisory board invite list")
    elif sentiment_lower == "negative":
        suggestions.append(f"Address {hcp_name}'s concerns with medical affairs team")
        suggestions.append(f"Schedule a detailed Q&A session with {hcp_name}")
    elif sentiment_lower == "neutral":
        suggestions.append(f"Send {hcp_name} additional product information")
        suggestions.append(f"Schedule follow-up meeting in 3-4 weeks")

    if not suggestions:
        suggestions = [
            f"Schedule follow-up meeting with {hcp_name} in 2 weeks",
            f"Send relevant product materials to {hcp_name}",
            f"Add {hcp_name} to next regional conference invite list"
        ]

    return json.dumps({
        "action": "SUGGEST_FOLLOWUPS",
        "suggestions": suggestions[:3],
        "message": f"Generated {len(suggestions[:3])} follow-up suggestions"
    })


@tool
def search_hcp(query: str) -> str:
    """
    TOOL 5 - Search HCP: Searches the database for Healthcare Professionals by name,
    specialty or hospital. Returns matching HCP records for the sales rep to select.
    Use when user mentions a doctor name or asks to find an HCP.
    """
    db = get_db_session()
    try:
        hcps = db.query(HCP).filter(
            (HCP.name.ilike(f"%{query}%")) |
            (HCP.specialty.ilike(f"%{query}%")) |
            (HCP.hospital.ilike(f"%{query}%"))
        ).limit(5).all()
        result = [{"id": h.id, "name": h.name, "specialty": h.specialty, "hospital": h.hospital} for h in hcps]
        return json.dumps({
            "action": "HCP_RESULTS",
            "hcps": result,
            "message": f"Found {len(result)} HCP(s) matching '{query}'"
        })
    except Exception as e:
        return json.dumps({"action": "ERROR", "message": str(e)})
    finally:
        db.close()


@tool
def get_interaction_history(hcp_name: str) -> str:
    """
    TOOL 6 - Get History: Retrieves past interaction history for an HCP by name.
    Use when user asks about previous meetings or history with a doctor.
    """
    db = get_db_session()
    try:
        interactions = db.query(Interaction).filter(
            Interaction.hcp_name.ilike(f"%{hcp_name}%")
        ).order_by(Interaction.created_at.desc()).limit(5).all()
        result = [{"id": i.id, "date": i.date, "type": i.interaction_type, "topics": i.topics_discussed, "sentiment": i.sentiment, "outcomes": i.outcomes} for i in interactions]
        return json.dumps({
            "action": "HISTORY",
            "interactions": result,
            "count": len(result),
            "message": f"Found {len(result)} past interaction(s) with {hcp_name}"
        })
    except Exception as e:
        return json.dumps({"action": "ERROR", "message": str(e)})
    finally:
        db.close()


ALL_TOOLS = [extract_and_populate_form, edit_form_fields, save_interaction_to_db, suggest_follow_ups, search_hcp, get_interaction_history]
