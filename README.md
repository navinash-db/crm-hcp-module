# AI-First CRM HCP Module – Log Interaction Screen

## Overview
Split-screen CRM where the **AI chat on the right populates the form on the left** using natural language.

## Tech Stack
- **Frontend:** React 18 + Redux Toolkit + Vite + Inter font
- **Backend:** Python + FastAPI
- **AI:** LangGraph + Groq (llama-3.3-70b-versatile)
- **Database:** MySQL

## LangGraph Tools (6 total)
1. `extract_and_populate_form` – Extracts entities and populates all form fields
2. `edit_form_fields` – Updates only specified fields via AI command
3. `save_interaction_to_db` – Saves completed form to MySQL database
4. `suggest_follow_ups` – AI generates smart follow-up recommendations
5. `search_hcp` – Searches HCP database by name/specialty/hospital
6. `get_interaction_history` – Retrieves past interactions for an HCP

## Setup
### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env: add GROQ_API_KEY and MySQL DATABASE_URL
uvicorn app.main:app --reload
```
### Seed Data
```
POST http://localhost:8000/api/seed
```
### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Usage
Type in the chat panel: "Today I met Dr. Sarah Mitchell, discussed CardioMax efficacy, sentiment was positive, shared product brochures"
→ The form on the left auto-populates with all extracted details!
