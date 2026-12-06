import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Chat from './Chat';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [activeChatId, setActiveChatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [reviewModal, setReviewModal] = useState({ isOpen: false, doctorId: null, doctorName: '' });
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await axios.get(`http://10.223.194.201:5000/api/appointments/patient/${user.id}`);
        setAppointments(response.data);
      } catch (err) {
        console.error('Помилка при завантаженні записів:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [user.id]);

  const formatDate = (dateString) => {
    const options = { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('uk-UA', options);
  };

const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    const currentPatientId = user.id || user.userid || user.UserID;

    if (!currentPatientId || !reviewModal.doctorId) {
      alert(`Помилка даних! PatientID: ${currentPatientId}, DoctorID: ${reviewModal.doctorId}. Перевірте консоль.`);
      return;
    }

    try {
        await axios.post('http://10.223.194.201:5000/api/reviews', {
            patientId: currentPatientId,
            doctorId: reviewModal.doctorId,
            rating: parseInt(reviewData.rating),
            comment: reviewData.comment
        });
        alert('Дякуємо за ваш відгук! Його успішно збережено.');
        setReviewModal({ isOpen: false, doctorId: null, doctorName: '' });
        setReviewData({ rating: 5, comment: '' });
    } catch (err) { 
      console.error(err);
      alert('Помилка відправки відгуку.'); 
    }
  };

  const now = new Date();
  const upcomingAppointments = appointments.filter(app => new Date(app.appointmentdate) >= now && app.status !== 2);
  const pastAppointments = appointments.filter(app => new Date(app.appointmentdate) < now || app.status === 2);
  const currentList = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  if (loading) return <div className="text-center py-10 text-slate-500">Завантаження...</div>;

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Мої записи</h2>
      <div className="flex gap-4 border-b border-slate-100 pb-3 mb-6">
        <button
          onClick={() => { setActiveTab('upcoming'); setActiveChatId(null); }}
          className={`pb-2 text-sm font-bold transition-all cursor-pointer ${activeTab === 'upcoming' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Активні записи ({upcomingAppointments.length})
        </button>
        <button
          onClick={() => { setActiveTab('past'); setActiveChatId(null); }}
          className={`pb-2 text-sm font-bold transition-all cursor-pointer ${activeTab === 'past' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Історія візитів ({pastAppointments.length})
        </button>
      </div>

      {currentList.length === 0 ? (
        <div className="text-center text-slate-400 py-6 text-sm">
          {activeTab === 'upcoming' ? 'У вас немає запланованих візитів.' : 'Історія візитів порожня.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {currentList.map((app) => (
            <div key={app.appointmentid} className={`border rounded-xl p-4 ${app.status === 2 ? 'bg-red-50/40 border-red-100' : activeTab === 'past' ? 'bg-slate-100/60 border-slate-200' : 'bg-slate-50/50 border-slate-100'}`}>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h4 className="font-bold text-slate-800">{app.doctorname}</h4>
                  <p className="text-xs text-slate-500">{app.specialization}</p>
                  <div className="flex flex-col gap-1.5 mt-2">
                    {app.status === 2 && <p className="text-xs font-bold px-2 py-0.5 rounded-md inline-block bg-red-100 text-red-600 w-fit">СКАСОВАНО ЛІКАРЕМ</p>}
                    <div className="flex items-center gap-2 flex-wrap">
                      {app.oldappointmentdate && <span className="text-xs text-slate-400 line-through bg-slate-100/80 px-2 py-0.5 rounded-md">Було: {formatDate(app.oldappointmentdate)}</span>}
                      <p className={`text-xs font-semibold px-2 py-0.5 rounded-md inline-block ${app.status === 2 ? 'bg-red-50 text-red-500 line-through' : activeTab === 'past' ? 'bg-slate-200 text-slate-600' : 'bg-sky-50 text-sky-600'}`}>
                        {app.oldappointmentdate ? 'Новий час: ' : activeTab === 'past' && app.status !== 2 ? 'Прийом відбувся: ' : 'Заплановано на: '} {formatDate(app.appointmentdate)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {activeTab === 'past' && app.status !== 2 && (
                    <button 
                      onClick={() => setReviewModal({ isOpen: true, doctorId: app.doctorid, doctorName: app.doctorname })}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      ⭐ Залишити відгук
                    </button>
                  )}

                  <button onClick={() => setActiveChatId(activeChatId === app.appointmentid ? null : app.appointmentid)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeChatId === app.appointmentid ? 'bg-slate-800 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'}`}>
                    {activeChatId === app.appointmentid ? 'Закрити чат' : 'Переглянути чат'}
                  </button>
                </div>
              </div>
              {activeChatId === app.appointmentid && <div className="mt-2"><Chat appointmentId={app.appointmentid} currentUserId={user.id} /></div>}
            </div>
          ))}
        </div>
      )}

      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="font-bold text-lg text-slate-800 mb-2">Написати відгук</h3>
            <p className="text-xs text-slate-400 mb-4">Поділіться враженнями від візиту до лікаря: <span className="font-bold text-slate-600">{reviewModal.doctorName}</span></p>
            
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ваша оцінка (від 1 до 5)</label>
                <input type="number" min="1" max="5" value={reviewData.rating} onChange={e => setReviewData({...reviewData, rating: e.target.value})} className="w-full border rounded-xl p-2.5 outline-none text-sm focus:border-sky-500" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Коментар</label>
                <textarea value={reviewData.comment} onChange={e => setReviewData({...reviewData, comment: e.target.value})} rows="4" placeholder="Опишіть якість обслуговування..." className="w-full border rounded-xl p-2.5 outline-none text-sm focus:border-sky-500" required></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setReviewModal({ isOpen: false, doctorId: null, doctorName: '' })} className="text-slate-500 hover:text-slate-700 font-bold px-4 py-2 text-sm cursor-pointer">Скасувати</button>
                <button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-2 rounded-xl text-sm transition-colors cursor-pointer">Надіслати відгук</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}