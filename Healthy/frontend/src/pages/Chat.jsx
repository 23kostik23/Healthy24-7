import React, { useState, useEffect } from 'react';
import axios from 'axios';

function RoleAvatar({ isDoctor, initial }) {
  return (
    <span
      title={isDoctor ? 'Лікар' : 'Пацієнт'}
      className={`w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center shrink-0 select-none ${
        isDoctor
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-sky-100 text-sky-700'
      }`}
    >
      {initial}
    </span>
  );
}

export default function Chat({ appointmentId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserRole = Number(currentUser.role ?? 0);
  const currentUserName = currentUser.fullName || 'Користувач';

  const loadMessages = async () => {
    try {
      const response = await axios.get(`http://10.223.194.201:5000/api/messages/${appointmentId}`);
      setMessages(response.data);
    } catch (err) {
      console.error('Помилка завантаження повідомлень:', err);
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000); // 3 сек оновлення
    return () => clearInterval(interval);
  }, [appointmentId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await axios.post('http://10.223.194.201:5000/api/messages/send', {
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

  const resolveSenderRole = (msg, isMe) => {
    const msgRole = msg.role ?? msg.senderrole ?? msg.sender_role;
    if (msgRole !== undefined && msgRole !== null) {
      return Number(msgRole);
    }
    return isMe ? currentUserRole : currentUserRole === 1 ? 0 : 1;
  };

  const resolveSenderInitial = (msg, isMe, isDoctor) => {
    const senderName =
      msg.fullname ||
      msg.full_name ||
      msg.sendername ||
      msg.sender_name ||
      (isDoctor ? msg.doctorname || msg.doctor_name : msg.patientname || msg.patient_name) ||
      (isMe ? currentUserName : '');

    const trimmed = String(senderName || '').trim();
    if (trimmed) {
      return trimmed.charAt(0).toUpperCase();
    }
    return isDoctor ? 'Д' : 'П';
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-xs mt-4 overflow-hidden">
      <div className="bg-sky-600 px-4 py-2 text-white text-xs font-bold">
        Онлайн-консультація по прийому #{appointmentId}
      </div>

      <div className="h-56 overflow-y-auto p-3 sm:p-4 bg-slate-50 space-y-3 flex flex-col">
        {messages.length === 0 ? (
          <div className="text-center text-xs text-slate-400 my-auto">
            Повідомлень немає. Почніть діалог першим!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderid === currentUserId;
            const isDoctor = resolveSenderRole(msg, isMe) === 1;
            const initial = resolveSenderInitial(msg, isMe, isDoctor);

            return (
              <div
                key={msg.messageid}
                className={`flex items-end gap-2 max-w-[85%] sm:max-w-[75%] ${
                  isMe ? 'self-end flex-row-reverse' : 'self-start'
                }`}
              >
                <RoleAvatar isDoctor={isDoctor} initial={initial} />

                <div
                  className={`rounded-2xl px-3.5 py-2 text-sm break-words ${
                    isMe
                      ? 'bg-sky-600 text-white rounded-br-none'
                      : 'bg-slate-200 text-slate-800 rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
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
          className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 text-sm text-slate-800 focus:outline-none placeholder-slate-400"
        />
        <button
          type="submit"
          className="bg-sky-600 text-white px-4 text-sm font-bold hover:bg-sky-700 transition-colors cursor-pointer shrink-0"
        >
          Надіслати
        </button>
      </form>
    </div>
  );
}