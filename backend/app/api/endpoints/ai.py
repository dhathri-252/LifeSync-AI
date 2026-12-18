import json
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.ai.assistant import get_assistant_reply
from app.api.deps import get_optional_user
from app.core.database import get_db
from app.models.feedback import AIChatMessage
from app.models.user import User
from app.schemas.ai import AIChatHistoryItem, AIChatRequest, AIChatResponse, SuggestedAction

router = APIRouter()

SUGGESTED_PROMPTS = [
    "How do I tell if a bank SMS is a phishing scam?",
    "Give me a 50/30/20 personal budgeting overview",
    "What should I do for a minor burn?",
    "How do I report a broken streetlight in my neighborhood?",
    "Tips for better sleep and less daily stress",
]


@router.get("/prompts")
def list_suggested_prompts():
    """Return starter prompts for the AI everyday assistant."""
    return {"prompts": SUGGESTED_PROMPTS}


@router.post("/chat", response_model=AIChatResponse)
async def chat_with_assistant(
    payload: AIChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Send a message to the AI everyday assistant and persist conversation turns when permitted."""
    response = await get_assistant_reply(payload.message, session_id=payload.session_id)

    save_history = True
    if current_user and current_user.profile:
        save_history = current_user.profile.privacy_save_history

    if save_history:
        user_msg = AIChatMessage(
            user_id=current_user.id if current_user else None,
            session_id=payload.session_id,
            role="user",
            content=payload.message.strip(),
            intent=response.intent,
            source=response.source,
            suggested_actions_json="[]",
        )
        assistant_msg = AIChatMessage(
            user_id=current_user.id if current_user else None,
            session_id=payload.session_id,
            role="assistant",
            content=response.reply,
            intent=response.intent,
            source=response.source,
            suggested_actions_json=json.dumps([a.model_dump() for a in response.suggested_actions]),
        )
        db.add(user_msg)
        db.add(assistant_msg)
        db.commit()

    return response


@router.get("/history", response_model=List[AIChatHistoryItem])
def get_chat_history(
    session_id: str = Query(default="default"),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Fetch stored AI conversation history for the user/session."""
    query = db.query(AIChatMessage).filter(AIChatMessage.session_id == session_id)
    if current_user:
        query = query.filter(AIChatMessage.user_id == current_user.id)
    else:
        query = query.filter(AIChatMessage.user_id.is_(None))

    messages = query.order_by(AIChatMessage.created_at.asc()).limit(50).all()
    items: List[AIChatHistoryItem] = []
    for msg in messages:
        actions_raw = json.loads(msg.suggested_actions_json or "[]")
        items.append(
            AIChatHistoryItem(
                id=msg.id,
                role=msg.role,
                content=msg.content,
                intent=msg.intent,
                source=msg.source,
                suggested_actions=[SuggestedAction(**a) for a in actions_raw],
                created_at=msg.created_at,
            )
        )
    return items


@router.delete("/history")
def clear_chat_history(
    session_id: str = Query(default="default"),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Clear stored AI messages for the specified session."""
    query = db.query(AIChatMessage).filter(AIChatMessage.session_id == session_id)
    if current_user:
        query = query.filter(AIChatMessage.user_id == current_user.id)
    else:
        query = query.filter(AIChatMessage.user_id.is_(None))
    deleted = query.delete()
    db.commit()
    return {"cleared": deleted}
