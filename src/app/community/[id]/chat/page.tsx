'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, Shield } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

type ChatMessage = {
  id: number;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
  isMine: boolean;
};

const initialMessages: ChatMessage[] = [
  {
    id: 1,
    senderId: '1',
    senderName: '김영수',
    text: '안녕하세요! 주말 라이딩 참여하시는 분들 환영합니다~',
    createdAt: new Date('2026-09-12T18:30:00'),
    isMine: false,
  },
  {
    id: 2,
    senderId: '2',
    senderName: '박지민',
    text: '저도 참여합니다!',
    createdAt: new Date('2026-09-12T18:35:00'),
    isMine: false,
  },
];

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.id as string;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // NOTE: Socket server will be wired to the meetup chat endpoint once
    // the backend is provisioned. For now the UI runs with local state.
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || '/', {
      path: '/api/socket',
      autoConnect: false,
    });
    socketRef.current = socket;

    try {
      socket.connect();
      socket.on('connect', () => {
        setConnected(true);
        socket.emit('join-room', { roomId });
      });
      socket.on('message', (msg: ChatMessage) => {
        setMessages((prev) => [
          ...prev,
          { ...msg, createdAt: new Date(msg.createdAt) },
        ]);
      });
      socket.on('connect_error', () => setConnected(false));
    } catch {
      setConnected(false);
    }

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const newMsg: ChatMessage = {
      id: Date.now(),
      senderId: 'me',
      senderName: '나',
      text: trimmed,
      createdAt: new Date(),
      isMine: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInput('');

    socketRef.current?.emit('send-message', { roomId, text: trimmed });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold">밋업 채팅방</h1>
          <p className="text-xs text-gray-500">
            {connected ? '연결됨' : '새로고침되지 않음'}
          </p>
        </div>
      </div>

      <div className="mx-4 mt-3 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 flex items-center gap-2">
        <Shield size={14} className="text-blue-500" />
        <p className="text-xs text-blue-700">
          채팅은 밋업 참여자들끼리만 공유됩니다. 불쾌한 언행은 자동 차단됩니다.
        </p>
      </div>

      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                msg.isMine
                  ? 'bg-blue-500 text-white rounded-br-md'
                  : 'bg-white border border-gray-100 rounded-bl-md'
              }`}
            >
              {!msg.isMine && (
                <p className="text-xs font-medium text-gray-500 mb-1">
                  {msg.senderName}
                </p>
              )}
              <p className="text-sm whitespace-pre-wrap break-words">{msg.text}</p>
              <p
                className={`text-[10px] mt-1 ${
                  msg.isMine ? 'text-blue-100' : 'text-gray-400'
                }`}
              >
                {new Date(msg.createdAt).toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="bg-white border-t border-gray-200 p-3 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="메시지를 입력하세요"
          className="flex-1 px-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSend}
          className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center active:scale-95 transition-transform"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}