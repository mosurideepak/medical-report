import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Loader2, Info } from "lucide-react";
import { ChatMessage } from "../types";

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (question: string) => void;
  isLoading: boolean;
}

const SUGGESTED_QUESTIONS = [
  "What are the important findings?",
  "Explain this report in simple language.",
  "Are there any abnormal values?",
  "What does this result mean?",
  "Summarize my report.",
];

export function ChatInterface({ messages, onSendMessage, isLoading }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput("");
    }
  };

  const handlePillClick = (question: string) => {
    if (!isLoading) {
      onSendMessage(question);
    }
  };

  return (
    <div id="chat-interface-container" className="flex flex-col gap-4">
      {/* Suggested Questions Section */}
      <div id="suggested-questions-box" className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-600" />
          <span>Suggested Questions (Based on Medical Report)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              id={`suggested-q-${idx}`}
              onClick={() => handlePillClick(q)}
              disabled={isLoading}
              className="text-xs px-3.5 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100/80 text-sky-800 border border-sky-200/80 transition-colors cursor-pointer text-left disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Message Stream */}
      <div
        id="messages-scroll-area"
        className="bg-white/60 backdrop-blur border border-slate-200/80 rounded-2xl p-4 sm:p-6 min-h-[380px] max-h-[560px] overflow-y-auto flex flex-col gap-4 shadow-xs"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-slate-400">
            <Bot className="w-10 h-10 mb-2 stroke-[1.5] text-sky-500/70" />
            <p className="text-sm font-medium text-slate-600">No questions asked yet.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Click a suggested question above or type any specific test name or inquiry below.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              id={`chat-msg-${msg.id}`}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-xs ${
                  msg.role === "user"
                    ? "bg-sky-600 text-white rounded-tr-xs"
                    : "bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs"
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  {msg.role === "user" ? (
                    <>
                      <span className="text-xs font-semibold text-sky-100">You</span>
                      <User className="w-3.5 h-3.5 text-sky-200 ml-auto" />
                    </>
                  ) : (
                    <>
                      <div className="w-5 h-5 rounded-md bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-sky-700">Medical Assistant</span>
                      {msg.retrievedChunks !== undefined && (
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 ml-auto flex items-center gap-1">
                          <Info className="w-2.5 h-2.5" /> FAISS: {msg.retrievedChunks} chunks
                        </span>
                      )}
                    </>
                  )}
                </div>

                <div className="whitespace-pre-wrap text-[13.5px] sm:text-sm">
                  {msg.content}
                </div>

                <div
                  className={`text-[10px] mt-2 ${
                    msg.role === "user" ? "text-sky-200 text-right" : "text-slate-400 text-left"
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="bg-white border border-slate-200/90 rounded-2xl rounded-tl-xs p-4 text-sm text-slate-600 flex items-center gap-3 shadow-xs">
              <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />
              <span>Searching FAISS vector index & generating grounded medical response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Bar */}
      <form
        id="chat-input-form"
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/90 rounded-2xl p-2 sm:p-2.5 shadow-xs flex items-center gap-2"
      >
        <input
          id="chat-input-field"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask any question about your medical report (e.g. 'What is my fasting glucose?')..."
          disabled={isLoading}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          id="send-message-btn"
          disabled={!input.trim() || isLoading}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl font-medium text-sm transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
