import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import Chat from './Chat';
import DoctorSchedule from './DoctorSchedule';
import DoctorClinic from './DoctorClinic';
import DoctorServices from './DoctorServices';
import GuestLanding from './GuestLanding';
import AdminDashboard from './AdminDashboard';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function Dashboard() {
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState('doctors');
  const [loading, setLoading] = useState(true);

  const [doctorActiveTab, setDoctorActiveTab] = useState('schedule');
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [clinicDoctors, setClinicDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [slots, setSlots] = useState([]);

  // Стейти для послуг та відгуків
  const [doctorServices, setDoctorServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [openReviewsDoctorId, setOpenReviewsDoctorId] = useState(null);
  const [reviewsCache, setReviewsCache] = useState({});

  // Повідомлення замість alert(): ok | warn | error
  const [notice, setNotice] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Пункт меню «Пошук» (/dashboard#search) переводить фокус на поле пошуку
  const location = useLocation();
  const searchInputRef = useRef(null);
  useEffect(() => {
    if (location.hash === '#search' && searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.scrollIntoView({ block: 'center' });
    }
  }, [location.hash, loading]);

  const showNotice = (text, type = 'ok') => setNotice({ text, type });

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - offset * 60 * 1000);
    return localToday.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayString());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docsRes, clinicsRes] = await Promise.all([
          axios.get('http://10.223.194.201:5000/api/doctors'),
          axios.get('http://10.223.194.201:5000/api/clinics')
        ]);
        setDoctors(docsRes.data);
        setClinics(clinicsRes.data);
      } catch (err) {
        console.error('Помилка при завантаженні даних:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchSlotsForDoctor = async (doctorId, dateParam) => {
    const dateToFetch = dateParam || selectedDate;
    try {
      const response = await axios.get(
        `http://10.223.194.201:5000/api/appointments/slots/${doctorId}?date=${dateToFetch}`
      );
      setSlots(response.data || []);
    } catch (err) {
      console.error('Помилка завантаження слотів:', err);
      setSlots([]);
    }
  };

  const handleToggleReviews = async (doctorId) => {
    if (openReviewsDoctorId === doctorId) {
      setOpenReviewsDoctorId(null);
      return;
    }

    setOpenReviewsDoctorId(doctorId);

    if (!reviewsCache[doctorId]) {
      try {
        const res = await axios.get(`http://10.223.194.201:5000/api/reviews/doctor/${doctorId}`);
        setReviewsCache((prev) => ({
          ...prev,
          [doctorId]: res.data || []
        }));
      } catch (err) {
        console.error('Помилка завантаження відгуків:', err);
        setReviewsCache((prev) => ({
          ...prev,
          [doctorId]: []
        }));
      }
    }
  };

  const handleSelectDoctor = async (doctorId) => {
    if (selectedDoctor === doctorId) {
      setSelectedDoctor(null);
      setSlots([]);
      setDoctorServices([]);
      setSelectedServiceId('');
      setActiveAppointmentId(null);
      return;
    }

    setSelectedDoctor(doctorId);
    setActiveAppointmentId(null);
    setSlots([]);
    setDoctorServices([]);
    setSelectedServiceId('');

    await fetchSlotsForDoctor(doctorId, selectedDate);

    try {
      const servicesRes = await axios.get(`http://10.223.194.201:5000/api/services/doctor/${doctorId}`);
      const services = servicesRes.data || [];
      setDoctorServices(services);

      if (services.length > 0) {
        setSelectedServiceId(services[0].serviceid);
      }
    } catch (err) {
      console.error('Помилка завантаження послуг:', err);
    }
  };

  const handleDateChange = async (doctorId, newDate) => {
    setSelectedDate(newDate);
    await fetchSlotsForDoctor(doctorId, newDate);
  };

  const handleBookSlot = async (slot) => {
    if (slot.isBooked || slot.isPast) return;

    if (!selectedServiceId) {
      showNotice('Оберіть медичну послугу перед записом.', 'warn');
      return;
    }

    try {
      const bookingData = {
        patientId: user.id,
        doctorId: selectedDoctor,
        serviceId: parseInt(selectedServiceId, 10),
        date: selectedDate,
        time: slot.time
      };

      const response = await axios.post('http://10.223.194.201:5000/api/appointments/book', bookingData);

      if (response.data.appointment) {
        setActiveAppointmentId(
          response.data.appointment.appointmentid || response.data.appointment.AppointmentID
        );
      }

      showNotice(response.data.message || 'Запис підтверджено', 'ok');
      await fetchSlotsForDoctor(selectedDoctor, selectedDate);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Не вдалося записатися на прийом.', 'error');
      await fetchSlotsForDoctor(selectedDoctor, selectedDate);
    }
  };

  const handleOpenClinicModal = async (clinicId) => {
    if (!clinicId) return;
    try {
      const response = await axios.get(`http://10.223.194.201:5000/api/clinics/${clinicId}`);
      setSelectedClinic(response.data.clinic);
      setClinicDoctors(response.data.doctors || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickBookFromClinic = (doctorId, doctorName) => {
    setSelectedClinic(null);
    setSearchMode('doctors');
    setSearchQuery(doctorName);
    if (selectedDoctor !== doctorId) {
      handleSelectDoctor(doctorId);
    }
  };

  const query = searchQuery.toLowerCase();
  const filteredDoctors = doctors.filter(
    (doc) =>
      (doc.fullname || '').toLowerCase().includes(query) ||
      (doc.specialization || '').toLowerCase().includes(query)
  );
  const filteredClinics = clinics.filter(
    (clinic) =>
      (clinic.name || '').toLowerCase().includes(query) ||
      (clinic.city || '').toLowerCase().includes(query)
  );
  if (!user?.id) {
    return <GuestLanding />;
  }

  if (user.role === 2) {
    return <AdminDashboard />;
  }
  
  if (user.role === 1) {
    return (
      <div>
        <div className="flex justify-center gap-3 sm:gap-4 mb-6 flex-wrap">
          <button
            onClick={() => setDoctorActiveTab('schedule')}
            className={`px-5 py-2 rounded-xl font-bold text-sm cursor-pointer ${
              doctorActiveTab === 'schedule'
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Розклад та зустрічі
          </button>
          <button
            onClick={() => setDoctorActiveTab('services')}
            className={`px-5 py-2 rounded-xl font-bold text-sm cursor-pointer ${
              doctorActiveTab === 'services'
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Мої послуги
          </button>
          <button
            onClick={() => setDoctorActiveTab('clinic')}
            className={`px-5 py-2 rounded-xl font-bold text-sm cursor-pointer ${
              doctorActiveTab === 'clinic'
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Управління клінікою
          </button>
        </div>

        {doctorActiveTab === 'schedule' && <DoctorSchedule doctorId={user.id} />}
        {doctorActiveTab === 'services' && <DoctorServices doctorId={user.id} />}
        {doctorActiveTab === 'clinic' && <DoctorClinic doctorId={user.id} />}
      </div>
    );
  }

  const noticeStyles = {
    ok: 'bg-emerald-700 text-white',
    warn: 'bg-amber-100 text-amber-900 border border-amber-300',
    error: 'bg-red-700 text-white'
  };

  return (
    <div>
      <section className="bg-sky-700 py-8 sm:py-10 px-4 rounded-3xl text-center text-white mb-8 shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4">Знайдіть медичну допомогу швидко</h1>
        <div className="flex justify-center items-center gap-3 mb-2">
          <button
            type="button"
            onClick={() => {
              setSearchMode('doctors');
              setSearchQuery('');
            }}
            className={`px-6 py-2 min-h-11 rounded-full font-bold text-sm cursor-pointer transition-all ${
              searchMode === 'doctors'
                ? 'bg-white text-sky-800 shadow-md'
                : 'bg-sky-900/70 text-white border border-sky-400/40 hover:bg-sky-800'
            }`}
          >
            Лікарі
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchMode('clinics');
              setSearchQuery('');
            }}
            className={`px-6 py-2 min-h-11 rounded-full font-bold text-sm cursor-pointer transition-all ${
              searchMode === 'clinics'
                ? 'bg-white text-sky-800 shadow-md'
                : 'bg-sky-900/70 text-white border border-sky-400/40 hover:bg-sky-800'
            }`}
          >
            Клініки
          </button>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-slate-900 shrink-0">
          {searchMode === 'doctors' ? 'Доступні спеціалісти' : 'Медичні центри'}
        </h2>
        <div className="w-full max-w-xl">
          <input
            id="search"
            ref={searchInputRef}
            type="text"
            aria-label={searchMode === 'doctors' ? 'Пошук лікаря за іменем або спеціалізацією' : 'Пошук клініки за назвою або містом'}
            placeholder={
              searchMode === 'doctors'
                ? "Ім'я лікаря або спеціалізацію..."
                : 'Назва клініки або місто...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 rounded-2xl border-2 border-slate-500 bg-white px-5 py-3 text-slate-900 placeholder:text-slate-500 focus:border-sky-600 focus:outline-none shadow-sm text-base"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Завантаження">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : searchMode === 'doctors' ? (
        <div className="space-y-4">
          {filteredDoctors.map((doctor) => {
            const isReviewsOpen = openReviewsDoctorId === doctor.userid;
            const currentReviews = reviewsCache[doctor.userid];

            return (
              <div
                key={doctor.userid}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex gap-4 items-center w-full">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-full bg-sky-100 flex items-center justify-center text-sky-800 font-bold text-xl border border-sky-200">
                      {(doctor.fullname || '?').charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words">
                        {doctor.fullname}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-sky-800 bg-sky-100 border border-sky-200 px-2.5 py-0.5 rounded-md">
                          {doctor.specialization || 'Загальна практика'}
                        </span>
                        {doctor.clinicname && (
                          <button
                            type="button"
                            onClick={() => handleOpenClinicModal(doctor.clinicid)}
                            className="text-sm font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 px-2.5 py-1 min-h-11 rounded-md cursor-pointer transition-colors"
                          >
                            {doctor.clinicname}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-expanded={isReviewsOpen}
                          onClick={() => handleToggleReviews(doctor.userid)}
                          className={`text-sm font-semibold px-2.5 py-1 min-h-11 rounded-md border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                            isReviewsOpen
                              ? 'bg-amber-200 border-amber-400 text-amber-950'
                              : 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
                          }`}
                        >
                          <span aria-hidden="true">⭐</span>
                          <span>{isReviewsOpen ? 'Сховати відгуки' : 'Подивитись відгуки'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectDoctor(doctor.userid)}
                    className={`w-full sm:w-auto shrink-0 px-6 py-2.5 min-h-11 rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                      selectedDoctor === doctor.userid
                        ? 'bg-slate-900 text-white'
                        : 'bg-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {selectedDoctor === doctor.userid ? 'Закрити розклад' : 'Записатися'}
                  </button>
                </div>

                {/* Випадаючий блок з відгуками всередині картки лікаря */}
                {isReviewsOpen && (
                  <div className="reviews-panel mt-4 pt-4 border-t border-amber-200 bg-amber-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-slate-900">
                        Відгуки пацієнтів ({(currentReviews || []).length})
                      </h4>
                      <button
                        type="button"
                        onClick={() => setOpenReviewsDoctorId(null)}
                        className="text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer min-h-11 px-2"
                      >
                        ✕ Закрити
                      </button>
                    </div>

                    {currentReviews === undefined ? (
                      <p className="text-sm font-medium text-slate-600">Завантаження відгуків...</p>
                    ) : currentReviews.length === 0 ? (
                      <p className="text-sm font-medium text-slate-600">
                        Про цього лікаря ще немає відгуків. Будьте першим!
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {currentReviews.map((rev) => (
                          <div
                            key={rev.reviewid}
                            className="bg-white p-3 rounded-xl border border-amber-200/80 shadow-xs"
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-sm font-bold text-slate-900">
                                {rev.patientname || 'Пацієнт'}
                              </span>
                              <span className="text-sm font-bold text-amber-900 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded">
                                ⭐ {rev.rating}/5
                              </span>
                            </div>
                            <p className="text-sm text-slate-800 italic">"{rev.comment}"</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {selectedDoctor === doctor.userid && (
                  <div className="mt-6 pt-6 border-t border-slate-200 bg-slate-50 rounded-xl p-4 space-y-4">
                    {/* Послуги лікаря */}
                    <fieldset className="border-0 p-0 m-0 min-w-0">
                      <legend className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Оберіть медичну послугу:
                      </legend>
                      {doctorServices.length === 0 ? (
                        <p className="text-sm text-amber-800 font-semibold">
                          Консультація за замовчуванням (лікар ще не заповнив прайс-лист)
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {doctorServices.map((service) => (
                            <label
                              key={service.serviceid}
                              className={`flex items-center justify-between gap-2 p-3 min-h-11 rounded-xl border bg-white cursor-pointer transition-all ${
                                String(selectedServiceId) === String(service.serviceid)
                                  ? 'border-sky-600 ring-2 ring-sky-200'
                                  : 'border-slate-500'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <input
                                  type="radio"
                                  name={`medicalService-${doctor.userid}`}
                                  value={service.serviceid}
                                  checked={String(selectedServiceId) === String(service.serviceid)}
                                  onChange={() => setSelectedServiceId(service.serviceid)}
                                  className="text-sky-700 focus:ring-sky-600 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900 break-words">
                                    {service.name}
                                  </p>
                                  <p className="text-sm font-medium text-slate-600">
                                    {service.duration} хв
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-bold text-sky-800 bg-sky-100 border border-sky-200 px-2.5 py-1 rounded-md shrink-0">
                                {service.price} ₴
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </fieldset>

                    {/* Вибір дати */}
                    <div>
                      <label
                        htmlFor={`date-${doctor.userid}`}
                        className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Оберіть дату прийому:
                      </label>
                      <input
                        id={`date-${doctor.userid}`}
                        type="date"
                        min={getTodayString()}
                        value={selectedDate}
                        onChange={(e) => handleDateChange(doctor.userid, e.target.value)}
                        className="min-h-11 rounded-xl border border-slate-500 px-4 py-2 text-base text-slate-900 bg-white"
                      />
                    </div>

                    {/* Слоти часу (всі слоти зі статусами) */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 className="text-sm font-bold text-slate-900">Розклад слотів:</h4>
                        <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                            Вільно
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                            Зайнято
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                            Минуло
                          </span>
                        </div>
                      </div>

                      {slots.length === 0 ? (
                        <p className="text-red-700 text-sm font-semibold">
                          На цей день у лікаря немає розкладу.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                          {slots.map((slot, index) => {
                            const isDisabled = slot.isBooked || slot.isPast;

                            let statusText = 'Вільно';
                            if (slot.isBooked) statusText = 'Зайнято';
                            else if (slot.isPast) statusText = 'Минуло';

                            return (
                              <button
                                key={`${slot.time}-${index}`}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => handleBookSlot(slot)}
                                className={`flex flex-col items-center justify-center py-2 px-2 min-h-11 rounded-xl border text-sm transition-all ${
                                  slot.isBooked
                                    ? 'bg-red-100 border-red-300 text-red-700 cursor-not-allowed'
                                    : slot.isPast
                                      ? 'bg-slate-200 border-slate-300 text-slate-600 cursor-not-allowed'
                                      : 'bg-white border-sky-300 text-sky-800 font-semibold hover:bg-sky-700 hover:text-white hover:border-sky-700 cursor-pointer shadow-xs'
                                }`}
                              >
                                <span className={isDisabled ? 'line-through font-medium' : ''}>
                                  {slot.time}
                                </span>
                                <span className="text-xs font-medium mt-0.5">{statusText}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {activeAppointmentId && (
                      <div className="mt-4">
                        <Chat appointmentId={activeAppointmentId} currentUserId={user.id} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClinics.map((clinic) => (
            <div
              key={clinic.clinicid}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4 shadow-xs"
            >
              <div>
                <h3 className="text-lg font-bold text-slate-900">{clinic.name}</h3>
                <p className="text-sm font-medium text-slate-700">
                  📍 м. {clinic.city}, {clinic.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenClinicModal(clinic.clinicid)}
                className="w-full sm:w-auto px-6 py-2.5 min-h-11 rounded-xl font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 cursor-pointer transition-colors"
              >
                Деталі та лікарі
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedClinic && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selectedClinic.name}</h2>
                <p className="text-base font-semibold text-slate-800">
                  📍 {selectedClinic.city}, {selectedClinic.address}
                </p>
              </div>
              <button
                type="button"
                aria-label="Закрити"
                onClick={() => setSelectedClinic(null)}
                className="min-h-11 min-w-11 text-slate-600 hover:text-red-600 font-bold text-xl cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              {selectedClinic.description && (
                <div className="bg-sky-50 border-l-4 border-sky-700 border-y border-r border-sky-200 p-4 sm:p-5 rounded-xl shadow-xs">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-700 shrink-0" />
                    <h3 className="text-sm font-extrabold text-sky-950 uppercase tracking-wider">
                      Про медичний центр
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                    {selectedClinic.description}
                  </p>
                </div>
              )}

              <div className="h-[260px] sm:h-[280px] w-full rounded-xl overflow-hidden border border-slate-200 relative z-0">
                <MapContainer
                  key={selectedClinic.clinicid}
                  center={[
                    parseFloat(selectedClinic.latitude) || 50.45,
                    parseFloat(selectedClinic.longitude) || 30.52
                  ]}
                  zoom={15}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker
                    position={[
                      parseFloat(selectedClinic.latitude) || 50.45,
                      parseFloat(selectedClinic.longitude) || 30.52
                    ]}
                  >
                    <Popup>{selectedClinic.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>

              {clinicDoctors.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {clinicDoctors.map((doc) => (
                    <div
                      key={doc.doctorid}
                      className="bg-white border border-slate-200 p-3.5 rounded-xl flex justify-between items-center gap-3 shadow-xs hover:border-emerald-400 transition-colors"
                    >
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 truncate">{doc.fullname}</h3>
                        <p className="text-sm font-semibold text-sky-800 truncate mt-0.5">
                          {doc.specialization}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickBookFromClinic(doc.doctorid, doc.fullname)}
                        className="px-4 py-2 min-h-11 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-bold rounded-lg cursor-pointer shrink-0 transition-colors shadow-xs"
                      >
                        Запис
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Повідомлення про результат дії (замість alert) */}
      {notice && (
        <div className="fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 pointer-events-none">
          <div
            role="status"
            aria-live="polite"
            className={`toast pointer-events-auto flex items-center gap-3 rounded-2xl px-5 py-3 shadow-lg text-sm font-semibold max-w-md ${noticeStyles[notice.type]}`}
          >
            {notice.type === 'ok' && (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path className="check-draw" d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            )}
            <span>{notice.text}</span>
            <button
              type="button"
              aria-label="Закрити повідомлення"
              onClick={() => setNotice(null)}
              className="min-h-11 min-w-11 -mr-3 text-lg"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}