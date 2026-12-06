import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

export default function DoctorClinic({ doctorId }) {
  const [clinicId, setClinicId] = useState(null);
  const [allClinics, setAllClinics] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({ name: '', address: '', city: '', latitude: 50.4501, longitude: 30.5234, description: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [myClinicRes, allClinicsRes] = await Promise.all([
        axios.get(`http://10.223.194.201:5000/api/clinics/doctor/${doctorId}`),
        axios.get('http://10.223.194.201:5000/api/clinics')
      ]);
      
      if (myClinicRes.data && myClinicRes.data.clinicid) {
        setClinicId(myClinicRes.data.clinicid);
        setFormData({
          name: myClinicRes.data.name || '', 
          address: myClinicRes.data.address || '', 
          city: myClinicRes.data.city || '',
          latitude: parseFloat(myClinicRes.data.latitude) || 50.4501, 
          longitude: parseFloat(myClinicRes.data.longitude) || 30.5234,
          description: myClinicRes.data.description || '' 
        });
      }
      setAllClinics(allClinicsRes.data || []);
      setLoading(false);
    } catch (err) { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [doctorId]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setMessage('');
    try {
      if (clinicId) {
        await axios.put(`http://10.223.194.201:5000/api/clinics/${clinicId}`, formData);
        setMessage('Дані клініки успішно оновлено!');
      } else {
        const res = await axios.post('http://10.223.194.201:5000/api/clinics', { ...formData, doctorId });
        setClinicId(res.data.clinic.clinicid);
        setMessage('Клініку створено та прив\'язано до вашого профілю!');
      }
      fetchData();
    } catch (err) { setMessage('Помилка при збереженні клініки.'); }
  };

  const handleJoinClinic = async (selectedClinicId) => {
    try {
      await axios.put(`http://10.223.194.201:5000/api/doctors/${doctorId}/clinic`, { clinicId: selectedClinicId });
      setMessage('Ви успішно приєдналися до клініки!');
      fetchData();
    } catch (err) { alert('Помилка приєднання. Перевірте наявність роуту PUT /api/doctors/:id/clinic на бекенді.'); }
  };

  function LocationMarker() {
    useMapEvents({
      click(e) {
        setFormData(prev => ({
          ...prev,
          latitude: parseFloat(e.latlng.lat.toFixed(6)),
          longitude: parseFloat(e.latlng.lng.toFixed(6))
        }));
      },
    });

    return formData.latitude && formData.longitude ? (
      <Marker position={[formData.latitude, formData.longitude]}>
        <Popup>{formData.name || 'Обрана точка'}</Popup>
      </Marker>
    ) : null;
  }

  if (loading) return <div className="text-center p-6">Завантаження...</div>;

  const filteredClinics = allClinics.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="mt-6 max-w-5xl mx-auto space-y-6">
      {message && <div className="p-3 bg-sky-50 text-sky-700 rounded-xl font-bold border border-sky-100">{message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4 text-slate-800">Приєднатися до існуючої клініки</h3>
          <input type="text" placeholder="Пошук клініки за назвою..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full border rounded-xl p-3 mb-4 outline-none focus:border-sky-500" />
          
          <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
            {filteredClinics.map(clinic => (
              <div key={clinic.clinicid} className={`border p-3 rounded-xl flex justify-between items-center ${clinicId === clinic.clinicid ? 'bg-emerald-50 border-emerald-200' : ''}`}>
                <div>
                  <p className="font-bold text-sm text-slate-800">{clinic.name}</p>
                  <p className="text-xs text-slate-500">м. {clinic.city}</p>
                </div>
                {clinicId !== clinic.clinicid && (
                  <button onClick={() => handleJoinClinic(clinic.clinicid)} className="bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer hover:bg-slate-900">
                    Приєднатися
                  </button>
                )}
                {clinicId === clinic.clinicid && <span className="text-emerald-600 text-xs font-bold">✓ Ваша клініка</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4 text-slate-800">{clinicId ? 'Редагувати вашу клініку' : '+ Створити нову клініку'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Назва клініки" required className="w-full rounded-xl border px-4 py-2 outline-none focus:border-sky-500" />
            <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Місто" required className="w-full rounded-xl border px-4 py-2 outline-none focus:border-sky-500" />
            <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Адреса" required className="w-full rounded-xl border px-4 py-2 outline-none focus:border-sky-500" />
            
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Опис клініки (необов'язково)" rows={4} className="w-full rounded-xl border px-4 py-2 outline-none focus:border-sky-500 resize-none" />

            <div>
              <p className="text-xs font-bold text-sky-600 uppercase mb-1">Координати (Клікніть на карту нижче)</p>
              <div className="flex gap-2">
                <input type="number" name="latitude" value={formData.latitude} readOnly className="w-full rounded-xl border px-4 py-2 bg-slate-50 text-slate-500 cursor-not-allowed" title="Оберіть точку на карті" />
                <input type="number" name="longitude" value={formData.longitude} readOnly className="w-full rounded-xl border px-4 py-2 bg-slate-50 text-slate-500 cursor-not-allowed" title="Оберіть точку на карті" />
              </div>
            </div>

            <button type="submit" className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl cursor-pointer transition-colors">
              {clinicId ? 'Оновити дані' : 'Створити клініку'}
            </button>
          </form>

          <div className="h-[250px] mt-4 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 relative z-0 cursor-crosshair">
            <MapContainer 
              key={clinicId ? clinicId : 'new'} 
              center={[formData.latitude, formData.longitude]} 
              zoom={13} 
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationMarker />
            </MapContainer>
          </div>
        </div>

      </div>
    </div>
  );
}