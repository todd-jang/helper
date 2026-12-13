'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, Shield, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

type ChatMessage = {
  id: number;
  senderId: number;
  senderName: string;
  content: string;
  timestamp: string;
};

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.id as string;

  const [roomName, setRoomName] = useState('밋업 채팅방');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/${roomId}/messages`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.roomName) setRoomName(data.roomName);
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error(err);
    }
  }, [roomId]);

  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 3000);
    return () => clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setError('');
    setSending(true);
    try {
      const res = await fetch(`/api/chat/${roomId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          setError('채팅을 보내려면 로그인이 필요합니다.');
        } else {
          setError(data.error ?? '메시지 전송에 실패했습니다.');
        }
        return;
      }

      setInput('');
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      } else {
        await loadMessages();
      }
    } catch {
      setError('메시지 전송 중 오류가 발생했습니다.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold">{roomName}</h1>
          <p className="text-xs text-green-600">실시간 DB 동기화 중</p>
        </div>
      </div>

      <div className="mx-4 mt-3 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 flex items-center gap-2">
        <Shield size={14} className="text-blue-500 flex-shrink-0" />
        <p className="text-xs text-blue-700">
          채팅은 밋업 참여자들끼리만 공유됩니다. 불량/폭력 언행 3회 누적 시 자동 영구 차단됩니다.
        </p>
      </div>

      {error && (
        <div className="mx-4 mt-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-2 text-xs text-red-700">
          <AlertTriangle size={14} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-24">
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col items-start">
            <span className="text-xs text-gray-500 mb-1 ml-1">{msg.senderName}</span>
            <div className="flex items-end gap-2 max-w-[85%]">
              <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 shadow-sm">
                <p className="text-sm text-gray-800 whitespace-pre-wrap">{msg.content}</p>
              </div>
              <span className="text-[10px] text-gray-400 flex-shrink-0">
                {format(new Date(msg.timestamp), 'HH:mm')}
              </span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2.5 flex items-center gap-2 max-w-lg mx-auto"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메시지를 입력하세요"
          className="flex-1 px-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
