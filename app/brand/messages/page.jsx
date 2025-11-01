'use client';
import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { fetchConversations, fetchMessages, sendMessage } from './actions';
import { Send, User } from 'lucide-react';
import { useUser } from '@/lib/hooks/useUser';

export default function MessagesPage() {
  const { user } = useUser();
  const params = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const messagesEndRef = useRef(null);

  const preselectId = params.get('to');

  // load conversation list
  useEffect(() => {
    if (user?.id) loadConversations();
  }, [user]);

  // preselect from ?to=
  useEffect(() => {
    if (preselectId && conversations.length) {
      const partner = conversations.find(c => c.id === preselectId);
      if (partner) loadMessages(partner);
      else fetchAndSelectPartner(preselectId);
    }
  }, [conversations, preselectId]);

  async function fetchAndSelectPartner(id) {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    if (data) {
      setConversations(prev => [...prev, data]);
      loadMessages(data);
    }
  }

  async function loadConversations() {
    const convos = await fetchConversations(user.id);
    setConversations(convos);
  }

  async function loadMessages(partner) {
    setSelectedUser(partner);
    const data = await fetchMessages(user.id, partner.id);
    setMessages(data);
    scrollToBottom();
    setupRealtime(partner.id);
  }

  function setupRealtime(partnerId) {
    supabase.channel('chat')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const m = payload.new;
        if (
          (m.sender_id === user.id && m.receiver_id === partnerId) ||
          (m.sender_id === partnerId && m.receiver_id === user.id)
        ) {
          setMessages(prev => [...prev, m]);
          scrollToBottom();
        }
      })
      .subscribe();
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!newMsg.trim() || !selectedUser) return;
    const msg = await sendMessage(user.id, selectedUser.id, newMsg.trim());
    setMessages(prev => [...prev, msg]);
    setNewMsg('');
    scrollToBottom();
  }

  function scrollToBottom() {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }

  return (
    <main className="flex h-[calc(100vh-80px)] bg-gray-50">
      {/* Conversation List */}
      <aside className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length > 0 ? (
            conversations.map(partner => (
              <button
                key={partner.id}
                onClick={() => loadMessages(partner)}
                className={`flex w-full items-center space-x-3 p-4 border-l-4 transition ${
                  selectedUser?.id === partner.id
                    ? 'border-gray-800 bg-gray-100'
                    : 'border-transparent hover:bg-gray-50'
                }`}
              >
                <div className="relative">
                  {partner.avatar_url ? (
                    <img src={partner.avatar_url} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-semibold truncate">{partner.full_name}</p>
                  <p className="text-xs text-gray-600 truncate">@{partner.username}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500 text-sm">
              No conversations yet
            </div>
          )}
        </div>
      </aside>

      {/* Chat Section */}
      <section className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <div className="p-4 border-b border-gray-200 flex items-center space-x-3 bg-white">
              <img
                src={selectedUser.avatar_url || 'https://via.placeholder.com/40x40.png?text=U'}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-semibold">{selectedUser.full_name}</p>
                <p className="text-xs text-green-600">Online</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender_id === user.id ? 'justify-end' : ''}`}
                >
                  {msg.sender_id !== user.id && (
                    <img
                      src={selectedUser.avatar_url || 'https://via.placeholder.com/32x32.png'}
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                  <div
                    className={`p-3 rounded-lg max-w-lg ${
                      msg.sender_id === user.id
                        ? 'bg-gray-800 text-white rounded-br-none'
                        : 'bg-white rounded-tl-none'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                  {msg.sender_id === user.id && (
                    <img
                      src={user?.avatar_url || 'https://via.placeholder.com/32x32.png'}
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                </div>
              ))}
              <div ref={messagesEndRef}></div>
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-gray-200 bg-white">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="w-full pr-12 pl-4 py-2 border-gray-200 rounded-lg focus:ring-gray-800"
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            Select a conversation to start messaging.
          </div>
        )}
      </section>
    </main>
  );
}
