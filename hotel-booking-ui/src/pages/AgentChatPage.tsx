import { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import type { ChatMessage, AgentChunk } from '../types';
import ChatMessage_Component from '../components/chat/ChatMessage';
import ChatInput from '../components/chat/ChatInput';
import TypingIndicator from '../components/chat/TypingIndicator';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: `Hi! I'm your AI hotel booking assistant 🏨

I can help you:
• **Find hotels** in Chennai, Bangalore, or Mumbai
• **Compare** rooms and meal plans
• **Book** a hotel for you automatically

You can also **paste a travel document** (flight PNR, IPL ticket, event confirmation) and I'll read the dates and destination to suggest the right hotels.

What are you looking for today?`,
};

interface HistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export default function AgentChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [activeToolName, setActiveToolName] = useState<string | undefined>();
  const [lastCheckIn, setLastCheckIn] = useState<string | undefined>();
  const [lastCheckOut, setLastCheckOut] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const extractDates = (text: string) => {
    const datePattern = /\d{4}-\d{2}-\d{2}/g;
    const dates = text.match(datePattern);
    if (dates && dates.length >= 2) {
      setLastCheckIn(dates[0]);
      setLastCheckOut(dates[1]);
    }
  };

  const sendMessage = useCallback(async (userText: string) => {
    if (isThinking) return;

    const userMsg: ChatMessage = { id: uuid(), role: 'user', content: userText };
    setMessages(prev => [...prev, userMsg]);

    const newHistory: HistoryItem[] = [...history, { role: 'user', content: userText }];
    setHistory(newHistory);
    setIsThinking(true);
    setActiveToolName(undefined);

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const assistantId = uuid();
    let accumulatedText = '';
    let lastHotelData: unknown = null;

    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      isStreaming: true,
    }]);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history: newHistory.slice(0, -1) }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (raw === '[DONE]') break;

          let chunk: AgentChunk;
          try { chunk = JSON.parse(raw); } catch { continue; }

          if (chunk.type === 'text' && chunk.content) {
            accumulatedText += chunk.content;
            extractDates(accumulatedText);
            setMessages(prev => prev.map(m =>
              m.id === assistantId ? { ...m, content: accumulatedText } : m
            ));
            setActiveToolName(undefined);
          } else if (chunk.type === 'tool_call') {
            setActiveToolName(chunk.toolName);
          } else if (chunk.type === 'tool_result' && chunk.data) {
            const d = chunk.data as Record<string, unknown>;
            if (d?.hotels || d?.id) {
              lastHotelData = chunk.data;
            }
          }
        }
      }

      // Finalize assistant message
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: accumulatedText, hotelData: lastHotelData as ChatMessage['hotelData'], isStreaming: false }
          : m
      ));

      if (accumulatedText) {
        setHistory(h => [...h, { role: 'assistant', content: accumulatedText }]);
      }

    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const errMsg = err instanceof Error ? err.message : 'Connection error';
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: `Sorry, something went wrong: ${errMsg}`, isStreaming: false }
          : m
      ));
    } finally {
      setIsThinking(false);
      setActiveToolName(undefined);
    }
  }, [isThinking, history]);

  const suggestedPrompts = [
    'Find a 5-star hotel in Mumbai near Marine Drive for Dec 10-13',
    'Book a budget hotel in Bangalore near Whitefield for 3 nights next week',
    'I need a hotel in Chennai near the airport under ₹6000/night',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map(msg => (
            <ChatMessage_Component
              key={msg.id}
              message={msg}
              checkIn={lastCheckIn}
              checkOut={lastCheckOut}
            />
          ))}

          {isThinking && <TypingIndicator toolName={activeToolName} />}

          {/* Suggested prompts (only at start) */}
          {messages.length === 1 && !isThinking && (
            <div className="space-y-2 pt-2">
              <p className="text-xs text-gray-400 text-center">Try these:</p>
              {suggestedPrompts.map(p => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="w-full text-left text-sm bg-white border border-gray-200 rounded-xl px-4 py-2.5 hover:border-blue-300 hover:bg-blue-50 transition-colors text-gray-700"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="max-w-2xl mx-auto w-full">
        <ChatInput onSend={sendMessage} disabled={isThinking} />
      </div>
    </div>
  );
}
