import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Chat from './Chat';
import DoctorSchedule from './DoctorSchedule';

export default function Dashboard() {
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Записи пацієнта та керування вкладками
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [activePatientChatId, setActivePatientChatId] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming'); 

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayString());

  const fetchPatientAppointments = async () => {
    if (user.role === 0) {
      try {
        const response = await axios.get(`http://localhost:5000/api/appointments/patient/${user.id}`);
        setPatientAppointments(response.data);
      } catch (err) {
        console.error('Помилка при завантаженні записів пацієнта:', err);
      }
    }
  };

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/doctors');
        setDoctors(response.data);
        loading(false);
      } catch (err) {
        console.error('Помилка при завантаженні лікарів:', err);
        setLoading(false);
      }
    };

    fetchDoctors();
    fetchPatientAppointments();

    const interval = setInterval(fetchPatientAppointments, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchSlotsForDoctor = async (doctorId, dateParam) => {
    setLoadingSlots(true);
    const dateToFetch = dateParam || selectedDate;
    try {
      const response = await axios.get(`http://localhost:5000/api/appointments/slots/${doctorId}?date=${dateToFetch}`);
      setSlots(response.data);
      setLoadingSlots(false);
    } catch (err) {
      console.error('Помилка при завантаженні слотів:', err);
      setLoadingSlots(false);
    }
  };

  const handleSelectDoctor = async (doctorId) => {
    if (selectedDoctor === doctorId) {
      setSelectedDoctor(null);
      setSlots([]);
      setActiveAppointmentId(null);
      return;
    }
    setSelectedDoctor(doctorId);
    setActiveAppointmentId(null);
    setSlots([]);
    await fetchSlotsForDoctor(doctorId, selectedDate);
  };

  const handleDateChange = async (doctorId, newDate) => {
    setSelectedDate(newDate);
    await fetchSlotsForDoctor(doctorId, newDate);
  };

  const handleBookSlot = async (time) => {
    try {
      const serviceId = 1; 
      const bookingData = {
        patientId: user.id,
        doctorId: selectedDoctor,
        serviceId: serviceId,
        date: selectedDate,
        time: time
      };

      const response = await axios.post('http://localhost:5000/api/appointments/book', bookingData);
      
      if (response.data.appointment) {
        const appId = response.data.appointment.appointmentid || response.data.appointment.AppointmentID;
        setActiveAppointmentId(appId);
      }
      
      alert(`Успішно! ${response.data.message}`);
      await fetchSlotsForDoctor(selectedDoctor, selectedDate);
      fetchPatientAppointments(); 

    } catch (err) {
      console.error('Помилка при бронюванні:', err);
      alert('Не вдалося записатися на прийом.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const filteredDoctors = doctors.filter((doc) =>
    doc.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialization.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString) => {
    const options = { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('uk-UA', options);
  };

  // ================= ФІЛЬТРАЦІЯ ТА РОЗПОДІЛ ЗАПИСІВ ПАЦІЄНТА =================
  const now = new Date();
  
  const upcomingAppointments = patientAppointments.filter(app => 
    new Date(app.appointmentdate) >= now && app.status !== 2
  );

  const pastAppointments = patientAppointments.filter(app => 
    new Date(app.appointmentdate) < now || app.status === 2
  );

  const currentList = activeTab === 'upcoming' ? upcomingAppointments : pastAppointments;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-sky-600">
          Healthy <span className="text-slate-400 font-light">24/7</span>
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg font-medium">
             👋 {user.fullName || 'Користувач'}
          </span>
          <button onClick={handleLogout} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors cursor-pointer">
            Вийти
          </button>
        </div>
      </header>

      {user.role === 1 ? (
        <section className="bg-slate-800 py-10 px-6 text-white border-b border-slate-700 shadow-inner">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight">Вітаємо, лікарю!</h2>
            <p className="text-slate-400 mt-1 text-sm font-medium uppercase tracking-wider">
              Робоча панель керування медичними прийомами Healthy 24/7
            </p>
          </div>
        </section>
      ) : (
        /* БАНЕР ПОШУКУ ДЛЯ ПАЦІЄНТА */
        <section className="bg-sky-600 py-12 px-4 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">Знайдіть свого лікаря та запишіться на прийом</h2>
          <p className="text-sky-100 mb-6 text-lg">Швидкий пошук спеціалістов у вашому місті</p>
          <div className="max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Введіть ім'я лікаря або спеціалізацію..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border-none px-6 py-4 text-slate-800 placeholder-slate-400 focus:outline-none shadow-md text-lg"
            />
          </div>
        </section>
      )}

      {/* Головна секція */}
      <main className="max-w-5xl mx-auto px-4 py-10">
        {user.role === 1 ? (
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2 text-center">Особистий кабінет лікаря</h3>
            <DoctorSchedule doctorId={user.id} />
          </div>
        ) : (
          <div>
            {/* ================= БЛОК ТАБІВ ПАЦІЄНТА ================= */}
            <div className="mb-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <div className="flex gap-4 border-b border-slate-100 pb-3 mb-6">
                <button
                  onClick={() => { setActiveTab('upcoming'); setActivePatientChatId(null); }}
                  className={`pb-2 text-sm font-bold transition-all cursor-pointer ${activeTab === 'upcoming' ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-400 hover:text-slate-600'}`}
                >
                   Активні записи ({upcomingAppointments.length})
                </button>
                <button
                  onClick={() => { setActiveTab('past'); setActivePatientChatId(null); }}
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
                            {app.status === 2 && (
                              <p className="text-xs font-bold px-2 py-0.5 rounded-md inline-block bg-red-100 text-red-600 w-fit">
                                 СКАСОВАНО ЛІКАРЕМ
                              </p>
                            )}

                            <div className="flex items-center gap-2 flex-wrap">
                              {app.oldappointmentdate && (
                                <span className="text-xs text-slate-400 line-through bg-slate-100/80 px-2 py-0.5 rounded-md">
                                  Було: {formatDate(app.oldappointmentdate)}
                                </span>
                              )}
                              <p className={`text-xs font-semibold px-2 py-0.5 rounded-md inline-block ${app.status === 2 ? 'bg-red-50 text-red-500 line-through' : activeTab === 'past' ? 'bg-slate-200 text-slate-600' : 'bg-sky-50 text-sky-600'}`}>
                                ⏰ {app.oldappointmentdate ? 'Новий час: ' : activeTab === 'past' && app.status !== 2 ? 'Прийом відбувся: ' : 'Прийом було заплановано на: '} {formatDate(app.appointmentdate)}
                              </p>
                              {app.oldappointmentdate && app.status !== 2 && (
                                <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 border border-amber-200 rounded-sm">
                                  Перенесено
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => setActivePatientChatId(activePatientChatId === app.appointmentid ? null : app.appointmentid)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activePatientChatId === app.appointmentid ? 'bg-slate-800 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'}`}
                        >
                          {activePatientChatId === app.appointmentid ? 'Закрити чат' : 'Переглянути чат'}
                        </button>
                      </div>

                      {activePatientChatId === app.appointmentid && (
                        <div className="mt-2">
                          <Chat appointmentId={app.appointmentid} currentUserId={user.id} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <h3 className="text-xl font-bold text-slate-800 mb-6">Доступні спеціалісти</h3>

            {loading ? (
              <div className="text-center text-slate-500 py-10">Завантаження...</div>
            ) : filteredDoctors.length === 0 ? (
              <div className="text-center text-slate-500 py-10 bg-white rounded-2xl border border-slate-100 p-8">
                Нікого не знайдено.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doctor) => (
                  <div key={doctor.userid} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs transition-all">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex gap-4 items-center">
                        <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-bold text-xl uppercase">
                          {doctor.fullname.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-800">{doctor.fullname}</h4>
                          <p className="text-sm font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md inline-block mt-1">
                            {doctor.specialization || 'Загальна практика'}
                          </p>
                          <p className="text-sm text-slate-500 mt-2 max-w-xl">{doctor.biography}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSelectDoctor(doctor.userid)}
                        className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer text-center text-sm ${selectedDoctor === doctor.userid ? 'bg-slate-800 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'}`}
                      >
                        {selectedDoctor === doctor.userid ? 'Закрити розклад' : 'Записатися'}
                      </button>
                    </div>

                    {selectedDoctor === doctor.userid && (
                      <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50 rounded-xl p-4">
                        <div className="mb-4 max-w-xs">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                             Оберіть дату прийому:
                          </label>
                          <input
                            type="date"
                            min={getTodayString()}
                            value={selectedDate}
                            onChange={(e) => handleDateChange(doctor.userid, e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-slate-800 focus:outline-none bg-white font-medium text-sm"
                          />
                        </div>

                        <h5 className="text-sm font-bold text-slate-700 mb-3"> Доступні slots на обраний день:</h5>
                        
                        {loadingSlots ? (
                          <div className="text-xs text-slate-500">Генерація вільного часу...</div>
                        ) : slots.length === 0 ? (
                          <div className="text-sm text-red-500 font-medium">На цей день вільних слотів немає або лікар не працює.</div>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                            {slots.map((time) => (
                              <button
                                key={time}
                                onClick={() => handleBookSlot(time)}
                                className="bg-white border border-sky-100 text-sky-600 hover:bg-sky-600 hover:text-white font-semibold text-sm py-2 px-1 rounded-lg text-center transition-all shadow-2xs cursor-pointer"
                              >
                                {time}
                              </button>
                            ))}
                          </div>
                        )}

                        {activeAppointmentId && (
                          <Chat appointmentId={activeAppointmentId} currentUserId={user.id} />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}