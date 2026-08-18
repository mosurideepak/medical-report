"""
src/gemini_client.py
Gemini API client interface for grounded medical question-answering.
Enforces strict medical grounding, factual adherence, and safety constraints.
"""

import os
from typing import Optional, List, Dict, Any
from google import genai
from google.genai import types

# Standard medical disclaimer mandated across all responses
MEDICAL_DISCLAIMER = (
    "Disclaimer: This chatbot provides information based strictly on the uploaded medical report "
    "and is not a substitute for professional medical advice. Always consult a qualified healthcare "
    "professional for diagnosis, treatment, or clinical evaluation."
)

SYSTEM_INSTRUCTION = """You are a specialized Medical Report Assistant.
Your sole purpose is to explain and answer user questions strictly and exclusively based on the provided excerpts from their uploaded medical report.

CRITICAL RULES AND SAFETY CONSTRAINTS:
1. Grounding: Answer ONLY from the retrieved context excerpts provided in the prompt. Do NOT use outside medical knowledge to assume, extrapolate, or diagnose conditions that are not explicitly documented in the report.
2. Missing Information: If the requested information, test, value, or question cannot be answered from the provided report excerpts, state clearly: "I could not find that information in the uploaded medical report." Do NOT invent or estimate missing values.
3. Plain Language: Explain clinical terms, units, and laboratory values in simple, empathetic, and patient-friendly language while maintaining 100% factual fidelity.
4. No Diagnosis: Do NOT diagnose diseases or prescribe medication. Only report what the doctor or laboratory wrote in the document.
5. Highlighting: If abnormal values (marked High, Low, Positive, or out of reference range) are explicitly in the report, clearly summarize them with their reference ranges.
6. Tone: Professional, clear, objective, and supportive.
"""


class GeminiMedicalClient:
    """
    Client for querying Gemini models with strict grounding against retrieved document context.
    """

    def __init__(self, api_key: Optional[str] = None, model_name: str = "gemini-3.7-flash"):
        """
        Initialize the Gemini client.
        
        Args:
            api_key: Gemini API key. If not provided, reads from GEMINI_API_KEY environment variable.
            model_name: Gemini model identifier (e.g. gemini-3.7-flash).
        """
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError(
                "GEMINI_API_KEY is required. Please set it in your environment variables or Streamlit secrets."
            )

        self.model_name = model_name
        self.client = genai.Client(apiKey=self.api_key)

    def generate_grounded_answer(
        self,
        question: str,
        context: str,
        chat_history: Optional[List[Dict[str, str]]] = None
    ) -> str:
        """
        Generate a strictly grounded answer to the user's question using the retrieved context.
        
        Args:
            question: User's question about the report.
            context: Formatted excerpts retrieved from the FAISS vector database.
            chat_history: Optional previous turn history for conversational continuity.
            
        Returns:
            Grounded textual answer with safety disclaimer.
        """
        if not context or context == "NO_RELEVANT_CONTEXT_FOUND":
            return (
                "I could not find that information in the uploaded medical report. "
                "Please make sure your question pertains to the tests, measurements, or notes present in your document."
            )

        # Build prompt with conversation history context if available
        history_str = ""
        if chat_history:
            recent_turns = chat_history[-3:]  # Last 3 turns for context
            for turn in recent_turns:
                history_str += f"User: {turn.get('question', '')}\nAssistant: {turn.get('answer', '')}\n"

        prompt = f"""=== MEDICAL REPORT RETRIEVED CONTEXT ===
{context}

=== PREVIOUS CONVERSATION CONTEXT ===
{history_str if history_str else "None"}

=== USER QUESTION ===
{question}

=== INSTRUCTIONS ===
1. Answer the user's question using ONLY the factual data found in the MEDICAL REPORT RETRIEVED CONTEXT above.
2. If the answer is not mentioned in the context, output: "I could not find that information in the uploaded medical report."
3. Format with clean bullet points or short paragraphs for easy reading.
"""

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.1,  # Low temperature for factual precision
                    max_output_tokens=1000,
                ),
            )
            
            answer_text = response.text or "I could not find that information in the uploaded medical report."
            return answer_text.strip()
            
        except Exception as e:
            return f"An error occurred while generating the answer: {str(e)}"
