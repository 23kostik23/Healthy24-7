import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Chat from './Chat';

export default function DoctorSchedule({ doctorId }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChatId, setActiveChatId] = useState(null);
  
  const [activeTab, setActiveTab] = useState('upcoming'); 

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/appointments/doctor/${doctorId}`);
      setAppointments(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Помилка при завантаженні розкладу лікаря:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, [doctorId]);

  const handleCancel = async (appointmentId) => {
    if (!window.confirm('Ви впевнені, що хочете скасувати цей прийом?')) return;
    try {
      await axios.put(`http://localhost:5000/api/appointments/cancel/${appointmentId}`);
      alert('Прийом успішно скасовано.');
      fetchAppointments();
    } catch (err) {
      console.error('Помилка при скасуванні прийому:', err);
      alert('Не вдалося скасувати прийом.');
    }
  };

  const openRescheduleModal = (app) => {
    setSelectedAppointment(app);
    setIsModalOpen(true);
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!newDate || !newTime) {
      alert('Будь ласка, оберіть дату та час.');
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/appointments/reschedule/${selectedAppointment.appointmentid}`, {
        newDate: newDate,
        newTime: newTime
      });

      alert('Прийом успішно перенесено!');
      setIsModalOpen(false);
      setNewDate('');
      setNewTime('');
      fetchAppointments();
    } catch (err) {
      console.error('Помилка при перенесенні:', err);
      alert('Не вдалося перенести прийом. Можливо, цей слот уже зайнятий.');
    }
  };

  const formatDate = (dateString) => {
    const options = { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('uk-UA', options);
  };

  const now = new Date();

  const upcomingAppointments = appointments.filter(app => 
    new Date(app.appointmentdate) >= now && app.status !== 2
  );

  const pastAppointments = appointments.filter(app => 
    new Date(app.appointmentdate) < now || app.status === 2
  );

  const currentList = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  if (loading) {
    return <div className="text-center text-slate-500 py-4">Завантаження розкладу...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto mt-6 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      
      <div className="flex gap-4 border-b border-slate-100 pb-3 mb-6">
        <button
          onClick={() => { setActiveTab('upcoming'); setActiveChatId(null); }}
          className={`pb-2 text-sm font-bold transition-all cursor-pointer ${activeTab === 'upcoming' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
           Активні прийоми ({upcomingAppointments.length})
        </button>
        <button
          onClick={() => { setActiveTab('past'); setActiveChatId(null); }}
          className={`pb-2 text-sm font-bold transition-all cursor-pointer ${activeTab === 'past' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
           Історія та скасування ({pastAppointments.length})
        </button>
      </div>

      {currentList.length === 0 ? (
        <div className="text-center text-slate-400 py-8 text-sm">
          {activeTab === 'upcoming' ? 'Наразі у вас немає запланованих прийомів.' : 'Історія прийомів порожня.'}
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((app) => (
            <div 
              key={app.appointmentid} 
              className={`border rounded-xl p-5 transition-all ${
                app.status === 2 
                  ? 'bg-red-50/40 border-red-100' 
                  : activeTab === 'past' 
                    ? 'bg-slate-100/60 border-slate-200' 
                    : 'bg-slate-50/50 border-slate-100'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <h4 className="font-bold text-slate-800 text-base">Пацієнт: {app.patientname}</h4>
                  </div>
                  
                  <div className="flex flex-col gap-1 mt-2">
                    {app.status === 2 ? (
                      <p className="text-xs font-semibold px-2 py-0.5 rounded-md inline-block bg-red-100 text-red-600 w-fit">
                         СКАСОВАНО ВАМИ
                      </p>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        {app.oldappointmentdate && (
                          <span className="text-xs text-slate-400 line-through bg-slate-100/80 px-2 py-0.5 rounded-md">
                            Було: {formatDate(app.oldappointmentdate)}
                          </span>
                        )}
                        <p className={`text-xs font-semibold px-2 py-0.5 rounded-md inline-block ${activeTab === 'past' ? 'bg-slate-200 text-slate-600' : 'bg-sky-50 text-sky-600'}`}>
                           {app.oldappointmentdate ? 'Новий час: ' : activeTab === 'past' ? 'Прийом відбувся: ' : 'Час: '} {formatDate(app.appointmentdate)}
                        </p>
                        {app.oldappointmentdate && (
                          <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 border border-amber-200 rounded-sm">
                            Перенесено
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {activeTab === 'upcoming' && (
                    <>
                      <button
                        onClick={() => openRescheduleModal(app)}
                        className="px-3 py-2 border border-slate-200 hover:border-amber-500 hover:bg-amber-50 text-slate-600 hover:text-amber-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                         Перенести
                      </button>
                      <button
                        onClick={() => handleCancel(app.appointmentid)}
                        className="px-3 py-2 border border-slate-200 hover:border-red-200 hover:bg-red-50 text-red-500 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                         Скасувати
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => setActiveChatId(activeChatId === app.appointmentid ? null : app.appointmentid)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      activeChatId === app.appointmentid ? 'bg-slate-800 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'
                    }`}
                  >
                    {activeChatId === app.appointmentid ? 'Закрити чат' : 'Переглянути чат'}
                  </button>
                </div>
              </div>

              {activeChatId === app.appointmentid && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <Chat appointmentId={app.appointmentid} currentUserId={doctorId} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Перенесення прийому</h3>
            <p className="text-xs text-slate-500 mb-4">
              Оберіть новий робочий день та час для пацієнта <span className="font-bold text-slate-700">{selectedAppointment?.patientname}</span>
            </p>

            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Оберіть дату:</label>
                <input 
                  type="date" 
                  min={new Date().toISOString().split('T')[0]}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Оберіть час:</label>
                <input 
                  type="time" 
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Зберегти зміни
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}