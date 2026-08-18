"""
src/firebase_config.py
Firebase Firestore integration module for managing users, uploaded report metadata,
and persistent chat sessions.
"""

import os
import json
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    FIREBASE_AVAILABLE = True
except ImportError:
    FIREBASE_AVAILABLE = False


class FirebaseManager:
    """
    Manages connections and Firestore document operations adhering to the schema:
    users/{user_id}
      └── chats/{chat_id}
            └── messages/{message_id}
    """

    def __init__(self):
        self.db = None
        self.is_initialized = False
        self._init_firebase()

    def _init_firebase(self):
        """Initialize Firebase Admin SDK using service account credentials from env or file."""
        if not FIREBASE_AVAILABLE:
            return

        if firebase_admin._apps:
            self.db = firestore.client()
            self.is_initialized = True
            return

        cred_json = os.environ.get("FIREBASE_SERVICE_ACCOUNT_KEY")
        cred_path = os.environ.get("FIREBASE_CREDENTIALS_PATH", "serviceAccountKey.json")

        try:
            if cred_json:
                cred_dict = json.loads(cred_json) if isinstance(cred_json, str) and cred_json.startswith("{") else None
                if cred_dict:
                    cred = credentials.Certificate(cred_dict)
                    firebase_admin.initialize_app(cred)
                    self.db = firestore.client()
                    self.is_initialized = True
                    return
            
            if os.path.exists(cred_path):
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
                self.db = firestore.client()
                self.is_initialized = True
                return

            # Default credential initialization (for Google Cloud Run / GCP environments)
            try:
                firebase_admin.initialize_app()
                self.db = firestore.client()
                self.is_initialized = True
            except Exception:
                # Firestore will operate in local session state fallback
                self.is_initialized = False
        except Exception as e:
            print(f"[FirebaseManager] Note: Firebase initialized in local fallback mode: {e}")
            self.is_initialized = False

    def save_chat_message(
        self,
        user_id: str,
        chat_id: str,
        report_name: str,
        question: str,
        answer: str,
        user_email: Optional[str] = None
    ) -> bool:
        """
        Store a Q&A interaction in Firestore under users/{user_id}/chats/{chat_id}/messages.
        
        Args:
            user_id: Unique identifier for the user.
            chat_id: Identifier for the current report session.
            report_name: Name of the uploaded medical report.
            question: User's question.
            answer: Grounded assistant answer.
            user_email: Optional email address.
            
        Returns:
            True if stored in Firestore, False otherwise.
        """
        if not self.is_initialized or not self.db:
            return False

        try:
            now_iso = datetime.now(timezone.utc).isoformat()
            
            # Ensure user record exists
            user_ref = self.db.collection("users").document(user_id)
            user_doc = user_ref.get()
            if not user_doc.exists:
                user_ref.set({
                    "email": user_email or f"{user_id}@anonymous.user",
                    "created_at": now_iso
                }, merge=True)

            # Ensure chat session record exists
            chat_ref = user_ref.collection("chats").document(chat_id)
            chat_doc = chat_ref.get()
            if not chat_doc.exists:
                chat_ref.set({
                    "report_name": report_name,
                    "created_at": now_iso,
                    "updated_at": now_iso
                }, merge=True)
            else:
                chat_ref.update({"updated_at": now_iso})

            # Add message document to subcollection
            chat_ref.collection("messages").add({
                "question": question,
                "answer": answer,
                "timestamp": now_iso
            })
            return True
        except Exception as e:
            print(f"[FirebaseManager] Error saving message to Firestore: {e}")
            return False

    def get_chat_messages(self, user_id: str, chat_id: str) -> List[Dict[str, Any]]:
        """Retrieve stored chat history for a given report session."""
        if not self.is_initialized or not self.db:
            return []

        try:
            messages_ref = (
                self.db.collection("users")
                .document(user_id)
                .collection("chats")
                .document(chat_id)
                .collection("messages")
                .order_by("timestamp")
            )
            docs = messages_ref.stream()
            return [doc.to_dict() for doc in docs]
        except Exception as e:
            print(f"[FirebaseManager] Error fetching messages: {e}")
            return []
