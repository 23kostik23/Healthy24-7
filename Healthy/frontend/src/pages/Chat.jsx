import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Chat({ appointmentId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const loadMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/messages/${appointmentId}`);
      setMessages(response.data);
    } catch (err) {
      console.error('Помилка завантаження повідомлень:', err);
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000);//3 сек оновлення
    return () => clearInterval(interval);
  }, [appointmentId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await axios.post('http://localhost:5000/api/messages/send', {
        appointmentId,
        senderId: currentUserId,
        content: newMessage
      });
      setNewMessage('');
      loadMessages(); 
    } catch (err) {
      console.error('Помилка при відправці:', err);
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-xs mt-4 overflow-hidden">
      <div className="bg-sky-600 px-4 py-2 text-white text-xs font-bold"> Онлайн-консультація по прийому #{appointmentId}</div>
      
      <div className="h-48 overflow-y-auto p-4 bg-slate-50 space-y-2 flex flex-col">
        {messages.length === 0 ? (
          <div className="text-center text-xs text-slate-400 my-auto">Повідомлень немає. Почніть діалог першим!</div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderid === currentUserId;
            return (
              <div
                key={msg.messageid}
                className={`max-w-[75%] rounded-2xl px-3 py-1.5 text-sm ${isMe ? 'bg-sky-600 text-white self-end rounded-tr-none' : 'bg-slate-200 text-slate-800 self-start rounded-tl-none'}`}
              >
                {msg.content}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSendMessage} className="flex border-t border-slate-100">
        <input
          type="text"
          placeholder="Напишіть повідомлення лікарю..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1 px-4 py-2.5 text-sm text-slate-800 focus:outline-none placeholder-slate-400"
        />
        <button type="submit" className="bg-sky-600 text-white px-4 text-sm font-bold hover:bg-sky-700 transition-colors cursor-pointer">
          Надіслати
        </button>
      </form>
    </div>
  );
}