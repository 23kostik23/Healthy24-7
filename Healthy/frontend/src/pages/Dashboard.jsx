import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Chat from './Chat';
import DoctorSchedule from './DoctorSchedule';
import DoctorClinic from './DoctorClinic';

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

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayString());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docsRes, clinicsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/doctors'),
          axios.get('http://localhost:5000/api/clinics')
        ]);
        setDoctors(docsRes.data);
        setClinics(clinicsRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Помилка:', err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchSlotsForDoctor = async (doctorId, dateParam) => {
    const dateToFetch = dateParam || selectedDate;
    try {
      const response = await axios.get(`http://localhost:5000/api/appointments/slots/${doctorId}?date=${dateToFetch}`);
      setSlots(response.data);
    } catch (err) { console.error(err); }
  };

  const handleSelectDoctor = async (doctorId) => {
    if (selectedDoctor === doctorId) {
      setSelectedDoctor(null); setSlots([]); setActiveAppointmentId(null); return;
    }
    setSelectedDoctor(doctorId); setActiveAppointmentId(null); setSlots([]);
    await fetchSlotsForDoctor(doctorId, selectedDate);
  };

  const handleDateChange = async (doctorId, newDate) => {
    setSelectedDate(newDate);
    await fetchSlotsForDoctor(doctorId, newDate);
  };

  const handleBookSlot = async (time) => {
    try {
      const bookingData = { patientId: user.id, doctorId: selectedDoctor, serviceId: 1, date: selectedDate, time: time };
      const response = await axios.post('http://localhost:5000/api/appointments/book', bookingData);
      
      if (response.data.appointment) {
        setActiveAppointmentId(response.data.appointment.appointmentid || response.data.appointment.AppointmentID);
      }
      alert(`Успішно! ${response.data.message}`);
      await fetchSlotsForDoctor(selectedDoctor, selectedDate);
    } catch (err) { alert('Не вдалося записатися на прийом.'); }
  };

  const handleOpenClinicModal = async (clinicId) => {
    if (!clinicId) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/clinics/${clinicId}`);
      setSelectedClinic(response.data.clinic);
      setClinicDoctors(response.data.doctors || []);
    } catch (err) { console.error(err); }
  };

  const handleQuickBookFromClinic = (doctorId, doctorName) => {
    setSelectedClinic(null); setSearchMode('doctors'); setSearchQuery(doctorName); handleSelectDoctor(doctorId);
  };

  const filteredDoctors = doctors.filter((doc) => doc.fullname.toLowerCase().includes(searchQuery.toLowerCase()) || doc.specialization.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredClinics = clinics.filter((clinic) => clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) || clinic.city.toLowerCase().includes(searchQuery.toLowerCase()));

  if (user.role === 1) {
    return (
      <div>
        <div className="flex justify-center gap-4 mb-6">
          <button onClick={() => setDoctorActiveTab('schedule')} className={`px-6 py-2 rounded-xl font-bold text-sm ${doctorActiveTab === 'schedule' ? 'bg-slate-800 text-white' : 'bg-white border text-slate-500'}`}>🗓️ Розклад та прийоми</button>
          <button onClick={() => setDoctorActiveTab('clinic')} className={`px-6 py-2 rounded-xl font-bold text-sm ${doctorActiveTab === 'clinic' ? 'bg-slate-800 text-white' : 'bg-white border text-slate-500'}`}> Управління клінікою</button>
        </div>
        {doctorActiveTab === 'schedule' ? <DoctorSchedule doctorId={user.id} /> : <DoctorClinic doctorId={user.id} />}
      </div>
    );
  }

  return (
    <div>
      <section className="bg-sky-600 py-12 px-4 rounded-3xl text-center text-white mb-10 shadow-lg">
        <h2 className="text-3xl font-bold mb-6">Знайдіть медичну допомогу швидко</h2>
        <div className="flex justify-center gap-3 mb-6">
          <button onClick={() => { setSearchMode('doctors'); setSearchQuery(''); }} className={`px-6 py-2 rounded-full font-bold text-sm ${searchMode === 'doctors' ? 'bg-white text-sky-600 shadow-md' : 'bg-sky-700/50 text-sky-100 hover:bg-sky-600'}`}>Лікарі</button>
          <button onClick={() => { setSearchMode('clinics'); setSearchQuery(''); }} className={`px-6 py-2 rounded-full font-bold text-sm ${searchMode === 'clinics' ? 'bg-white text-sky-600 shadow-md' : 'bg-sky-700/50 text-sky-100 hover:bg-sky-600'}`}>Клініки</button>
        </div>
        <div className="max-w-2xl mx-auto">
          <input type="text" placeholder={searchMode === 'doctors' ? "Ім'я лікаря або спеціалізація..." : "Назва клініки або місто..."} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-2xl border-none px-6 py-4 text-slate-800 focus:outline-none shadow-xl text-lg" />
        </div>
      </section>

      <h3 className="text-xl font-bold text-slate-800 mb-6">{searchMode === 'doctors' ? 'Доступні спеціалісти' : 'Медичні центри'}</h3>

      {loading ? <div className="text-center py-10">Завантаження...</div> : searchMode === 'doctors' ? (
        <div className="space-y-4">
          {filteredDoctors.map((doctor) => (
            <div key={doctor.userid} className="bg-white rounded-2xl border p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-4 items-center w-full">
                  <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-bold text-xl">{doctor.fullname.charAt(0)}</div>
                  <div>
                    <h4 className="text-lg font-bold">{doctor.fullname}</h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-sm font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">{doctor.specialization || 'Загальна практика'}</span>
                      {doctor.clinicname && <button onClick={() => handleOpenClinicModal(doctor.clinicid)} className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md cursor-pointer">{doctor.clinicname}</button>}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleSelectDoctor(doctor.userid)} className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-sm cursor-pointer ${selectedDoctor === doctor.userid ? 'bg-slate-800 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'}`}>
                  {selectedDoctor === doctor.userid ? 'Закрити розклад' : 'Записатися'}
                </button>
              </div>

              {selectedDoctor === doctor.userid && (
                <div className="mt-6 pt-6 border-t bg-slate-50 rounded-xl p-4">
                  <input type="date" min={getTodayString()} value={selectedDate} onChange={(e) => handleDateChange(doctor.userid, e.target.value)} className="mb-4 rounded-xl border px-4 py-2 text-sm" />
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {slots.length === 0 ? <p className="text-red-500 text-sm col-span-4">Немає вільних слотів</p> : slots.map((time) => (
                      <button key={time} onClick={() => handleBookSlot(time)} className="bg-white border border-sky-100 text-sky-600 py-2 rounded-lg font-semibold hover:bg-sky-600 hover:text-white cursor-pointer">{time}</button>
                    ))}
                  </div>
                  {activeAppointmentId && <div className="mt-4"><Chat appointmentId={activeAppointmentId} currentUserId={user.id} /></div>}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClinics.map((clinic) => (
            <div key={clinic.clinicid} className="bg-white rounded-2xl border p-6 flex justify-between items-center">
              <div>
                <h4 className="text-lg font-bold">{clinic.name}</h4>
                <p className="text-sm text-slate-500">📍 м. {clinic.city}, {clinic.address}</p>
              </div>
              <button onClick={() => handleOpenClinicModal(clinic.clinicid)} className="px-6 py-2.5 rounded-xl font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer">Деталі та лікарі</button>
            </div>
          ))}
        </div>
      )}

      {selectedClinic && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative">
            <div className="p-5 border-b flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-xl font-bold">{selectedClinic.name}</h3>
                <p className="text-sm text-slate-500">📍 {selectedClinic.city}, {selectedClinic.address}</p>
              </div>
              <button onClick={() => setSelectedClinic(null)} className="text-slate-400 hover:text-red-500 font-bold text-xl cursor-pointer">✕</button>
            </div>
            <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              <div className="h-[280px] w-full rounded-xl overflow-hidden border relative z-0">
                <MapContainer center={[parseFloat(selectedClinic.latitude) || 50.45, parseFloat(selectedClinic.longitude) || 30.52]} zoom={15} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[parseFloat(selectedClinic.latitude) || 50.45, parseFloat(selectedClinic.longitude) || 30.52]}><Popup>{selectedClinic.name}</Popup></Marker>
                </MapContainer>
              </div>
              {clinicDoctors.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {clinicDoctors.map((doc) => (
                    <div key={doc.doctorid} className="bg-white border p-3 rounded-xl flex justify-between items-center">
                      <div><h5 className="font-bold text-sm">{doc.fullname}</h5><p className="text-xs text-sky-600">{doc.specialization}</p></div>
                      <button onClick={() => handleQuickBookFromClinic(doc.doctorid, doc.fullname)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer">Запис</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}