import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

export default function DoctorClinic({ doctorId }) {
  const [clinicId, setClinicId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: 50.4501, 
    longitude: 30.5234,
    description: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyClinic = async () => {
      try {
        const docsRes = await axios.get('http://10.223.194.201:5000/api/doctors');
        const myDocInfo = docsRes.data.find(d => d.userid === doctorId);

        if (myDocInfo && myDocInfo.clinicid) {
          setClinicId(myDocInfo.clinicid);
          const clinicRes = await axios.get(`http://10.223.194.201:5000/api/clinics/${myDocInfo.clinicid}`);
          setFormData({
            name: clinicRes.data.clinic.name,
            address: clinicRes.data.clinic.address,
            latitude: clinicRes.data.clinic.latitude || 50.4501,
            longitude: clinicRes.data.clinic.longitude || 30.5234,
            description: clinicRes.data.clinic.description || ''
          });
        }
        setLoading(false);
      } catch (err) {
        console.error('Помилка завантаження клініки:', err);
        setLoading(false);
      }
    };
    fetchMyClinic();
  }, [doctorId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    try {
      if (clinicId) {
        await axios.put(`http://10.223.194.201:5000/api/clinics/${clinicId}`, formData);
        setMessage(' Дані клініки успішно оновлено!');
      } else {
        const res = await axios.post('http://10.223.194.201:5000/api/clinics', { ...formData, doctorId });
        setClinicId(res.data.clinic.clinicid);
        setMessage(' Клініку створено та прив\'язано до вашого профілю!');
      }
    } catch (err) {
      console.error(err);
      setMessage(' Помилка при збереженні клініки.');
    }
  };

  if (loading) return <div className="text-center text-slate-500 p-6">Завантаження даних клініки...</div>;

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm mt-6 max-w-4xl mx-auto">
      <h3 className="text-lg font-bold text-slate-800 mb-4"> Моя Клініка</h3>
      
      {message && (
        <div className="mb-4 text-sm font-semibold p-3 bg-sky-50 text-sky-700 rounded-xl border border-sky-100">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Назва клініки / кабінету</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none focus:border-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Адреса</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none focus:border-sky-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Широта (Latitude)</label>
              <input type="number" step="0.000001" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Довгота (Longitude)</label>
              <input type="number" step="0.000001" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Опис</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:outline-none focus:border-sky-500"></textarea>
          </div>
          <button type="submit" className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl transition-colors cursor-pointer">
            {clinicId ? 'Оновити дані клініки' : 'Створити клініку'}
          </button>
        </form>

        <div className="h-[350px] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 relative z-0">
          <MapContainer center={[formData.latitude || 50.4501, formData.longitude || 30.5234]} zoom={13} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[formData.latitude || 50.4501, formData.longitude || 30.5234]}>
              <Popup>{formData.name || 'Ваша клініка'}<br/>{formData.address}</Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
    </div>
  );
}