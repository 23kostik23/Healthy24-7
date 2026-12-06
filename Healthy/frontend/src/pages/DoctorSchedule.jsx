import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Chat from './Chat';

export default function DoctorSchedule({ doctorId }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming'); 

  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`http://10.223.194.201:5000/api/appointments/doctor/${doctorId}`);
      setAppointments(response.data);
      setLoading(false);
    } catch (err) { setLoading(false); }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, [doctorId]);

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://10.223.194.201:5000/api/doctors/schedule', {
        doctorId, dayOfWeek, startTime, endTime
      });
      alert('Робочий час успішно додано!');
    } catch (err) {
      alert('Помилка при збереженні розкладу. Перевірте, чи існує такий роут на бекенді.');
    }
  };

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Скасувати прийом?')) return;
    try {
      await axios.put(`http://10.223.194.201:5000/api/appointments/cancel/${appointmentId}`);
      fetchAppointments();
    } catch (err) { alert('Не вдалося скасувати прийом.'); }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://10.223.194.201:5000/api/appointments/reschedule/${selectedAppointment.appointmentid}`, { newDate, newTime });
      setIsModalOpen(false); fetchAppointments();
    } catch (err) { alert('Не вдалося перенести.'); }
  };

  const now = new Date();
  const upcomingAppointments = appointments.filter(app => new Date(app.appointmentdate) >= now && app.status !== 2);
  const pastAppointments = appointments.filter(app => new Date(app.appointmentdate) < now || app.status === 2);
  const currentList = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  if (loading) return <div className="text-center py-4">Завантаження розкладу...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm mt-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4"> Додати робочий час</h3>
        <form onSubmit={handleSaveSchedule} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">День тижня</label>
            <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} className="border rounded-xl px-4 py-2 outline-none">
              <option value="1">Понеділок</option><option value="2">Вівторок</option><option value="3">Середа</option>
              <option value="4">Четвер</option><option value="5">П'ятниця</option><option value="6">Субота</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Початок (Години)</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="border rounded-xl px-4 py-2 outline-none" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Кінець (Години)</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="border rounded-xl px-4 py-2 outline-none" required />
          </div>
          <button type="submit" className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold hover:bg-slate-900 cursor-pointer">
            Зберегти
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div className="flex gap-4 border-b pb-3 mb-6">
          <button onClick={() => { setActiveTab('upcoming'); setActiveChatId(null); }} className={`pb-2 text-sm font-bold ${activeTab === 'upcoming' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400'}`}>Активні прийоми ({upcomingAppointments.length})</button>
          <button onClick={() => { setActiveTab('past'); setActiveChatId(null); }} className={`pb-2 text-sm font-bold ${activeTab === 'past' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400'}`}>Історія ({pastAppointments.length})</button>
        </div>

        <div className="space-y-4">
          {currentList.map((app) => (
            <div key={app.appointmentid} className={`border rounded-xl p-5 ${app.status === 2 ? 'bg-red-50/40' : 'bg-slate-50/50'}`}>
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h4 className="font-bold text-slate-800">Пацієнт: {app.patientname}</h4>
                  <p className="text-sm font-semibold text-sky-600 mt-1">{new Date(app.appointmentdate).toLocaleString('uk-UA')}</p>
                </div>
                <div className="flex gap-2">
                  {activeTab === 'upcoming' && (
                    <>
                      <button onClick={() => { setSelectedAppointment(app); setIsModalOpen(true); }} className="px-3 py-2 border text-slate-600 text-xs font-bold rounded-xl cursor-pointer">Перенести</button>
                      <button onClick={() => handleCancel(app.appointmentid)} className="px-3 py-2 border text-red-500 text-xs font-bold rounded-xl cursor-pointer">Скасувати</button>
                    </>
                  )}
                  <button onClick={() => setActiveChatId(activeChatId === app.appointmentid ? null : app.appointmentid)} className="px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-xl cursor-pointer">Чат</button>
                </div>
              </div>
              {activeChatId === app.appointmentid && <div className="mt-4 border-t pt-4"><Chat appointmentId={app.appointmentid} currentUserId={doctorId} /></div>}
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold mb-4">Перенесення прийому</h3>
            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <input type="date" min={new Date().toISOString().split('T')[0]} value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full border rounded p-2" required />
              <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full border rounded p-2" required />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 font-bold cursor-pointer">Скасувати</button>
                <button type="submit" className="bg-sky-600 text-white px-4 py-2 rounded font-bold cursor-pointer">Зберегти</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}