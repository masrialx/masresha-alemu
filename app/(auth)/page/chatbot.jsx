"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { FaRobot, FaTimes } from "react-icons/fa";

const GREETING =
  "Hi! I'm Masresha's assistant. Ask about his experience, skills, or contact info.";

/** Strip markdown asterisks if any slip through from the API */
function formatDisplayMessage(text) {
  if (!text) return text;
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/^\s*[\*\-]\s+/gm, "• ")
    .replace(/\*\*/g, "");
}

function createSessionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function clearStoredChat() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem("portfolio_chat_history_v1");
    sessionStorage.removeItem("portfolio_chat_greeted_v1");
    sessionStorage.removeItem("portfolio_chat_session_v1");
    sessionStorage.removeItem("chatHistory");
    localStorage.removeItem("chatHistory");
  } catch {
    // ignore
  }
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [newMessage, setNewMessage] = useState(false);
  const [greetingSent, setGreetingSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const sessionIdRef = useRef("");
  const chatEndRef = useRef(null);

  useEffect(() => {
    clearStoredChat();
    sessionIdRef.current = createSessionId();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatHistory, isOpen, isLoading]);

  const handleBotMessage = useCallback((message) => {
    setChatHistory((prev) => [...prev, { sender: "bot", message }]);
    setNewMessage(true);
  }, []);

  const sendGreetingIfNeeded = useCallback(() => {
    if (!greetingSent) {
      handleBotMessage(GREETING);
      setGreetingSent(true);
    }
  }, [greetingSent, handleBotMessage]);

  const handleChatToggle = () => {
    const opening = !isOpen;
    setIsOpen(opening);
    if (opening) {
      sendGreetingIfNeeded();
      setNewMessage(false);
    }
  };

  const buildApiHistory = (history) =>
    history.slice(-10).map((h) => ({
      role: h.sender === "user" ? "user" : "assistant",
      content: h.message,
    }));

  const handleSendMessage = async () => {
    const text = userMessage.trim().slice(0, 400);
    if (!text || isLoading) return;

    const userEntry = { sender: "user", message: text };
    const historyWithUser = [...chatHistory, userEntry];
    setChatHistory(historyWithUser);
    setUserMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: buildApiHistory(historyWithUser.slice(0, -1)),
          sessionId: sessionIdRef.current,
          _hp: "",
        }),
      });

      const data = await res.json();

      if (res.status === 429) {
        handleBotMessage(data?.error || "Please wait a moment before sending another message.");
        return;
      }

      if (!res.ok) {
        handleBotMessage(data?.error || "Something went wrong. Please try again.");
        return;
      }

      handleBotMessage(
        data?.message || "I can only help with questions about Masresha's professional background."
      );
    } catch {
      handleBotMessage("Connection issue. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setChatHistory([]);
    setGreetingSent(false);
    sessionIdRef.current = createSessionId();
    handleBotMessage(GREETING);
    setGreetingSent(true);
  };

  useEffect(() => {
    setNewMessage(true);
  }, []);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={handleChatToggle}
          className="btn-solid fixed bottom-4 right-4 z-30 !px-5 shadow-lg shadow-black/25 ring-1 ring-white/25 max-sm:!h-14 max-sm:!w-14 max-sm:!px-0"
          aria-label="Ask my assistant"
        >
          <FaRobot aria-hidden size={22} />
          <span className="max-sm:hidden">Ask my assistant</span>
          {newMessage && <span aria-hidden className="absolute right-1 top-0 h-3.5 w-3.5 rounded-full border-2 border-ground bg-accent" />}
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="Masresha's assistant"
          onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
          className="fixed inset-x-2 bottom-2 z-50 flex h-[min(560px,calc(100dvh-1rem))] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl sm:left-auto sm:right-4 sm:bottom-4 sm:w-[390px]"
        >
          <div className="flex items-center justify-between bg-[#14171b] py-2 pl-5 pr-2 text-[#eef0f3]">
            <span className="text-lg font-semibold">Masresha&apos;s assistant</span>
            <div className="flex items-center">
              <button type="button" onClick={clearChat} className="h-11 rounded-full px-3 text-sm font-medium hover:bg-white/10">
                Clear
              </button>
              <button type="button" onClick={handleChatToggle} aria-label="Close chat" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">
                <FaTimes aria-hidden size={17} />
              </button>
            </div>
          </div>

          <div role="log" className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-4">
            {chatHistory.map((chat, index) => (
              <div key={index} className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line break-words rounded-lg px-4 py-2.5 text-[15px] leading-relaxed ${
                    chat.sender === "user" ? "bg-btn text-btntext" : "bg-ground text-ink"
                  }`}
                >
                  {chat.sender === "bot" ? formatDisplayMessage(chat.message) : chat.message}
                </div>
              </div>
            ))}
            {isLoading && <p className="w-fit rounded-lg bg-ground px-4 py-2.5 text-[15px] text-soft">Typing…</p>}
            <div ref={chatEndRef} />
          </div>

          <div className="flex items-center gap-2 border-t border-line p-3">
            <input
              type="text"
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about experience or skills"
              aria-label="Your question"
              maxLength={400}
              autoFocus
              autoComplete="off"
              className="field min-w-0 !py-2.5"
            />
            <button type="button" onClick={handleSendMessage} disabled={isLoading || !userMessage.trim()} className="btn-solid !min-h-11 !px-5 disabled:opacity-50">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
