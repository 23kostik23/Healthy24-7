import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function DoctorServices({ doctorId }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = { name: '', duration: 30, price: '' };
  const [form, setForm] = useState(emptyForm);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://10.223.194.201:5000/api/services/doctor/${doctorId}`);
      
      if (Array.isArray(res.data)) {
        setServices(res.data);
      } else if (res.data && Array.isArray(res.data.services)) {
        setServices(res.data.services); 
      } else {
        setServices([]);
      }
    } catch (err) {
      console.error('Помилка під час завантаження послуг:', err);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) fetchServices();
  }, [doctorId]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.duration || !form.price) {
      alert('Заполните название, длительность и цену.');
      return;
    }

    try {
      if (editingId) {
        await axios.put(`http://10.223.194.201:5000/api/services/${editingId}`, form);
      } else {
        await axios.post('http://10.223.194.201:5000/api/services', {
          doctorId,
          ...form
        });
      }
      await fetchServices();
      resetForm();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Не вдалося зберегти послугу');
    }
  };

  const handleEdit = (service) => {
    setEditingId(service.serviceid);
    setForm({
      name: service.name,
      duration: service.duration,
      price: service.price
    });
    setShowForm(true);
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Удалить эту услугу?')) return;
    try {
      await axios.delete(`http://10.223.194.201:5000/api/services/${serviceId}`);
      await fetchServices();
    } catch (err) {
      alert(err.response?.data?.message || 'Не вдалося видалити послугу');
    }
  };

  return (
    <div className="bg-white rounded-2xl border p-6 shadow-sm mb-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Мої послуги</h3>
          <p className="text-sm text-slate-500">Керуйте прайс-листом, який бачать пацієнти під час запису</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-sky-600 text-white hover:bg-sky-700 cursor-pointer transition-colors"
          >
            + Додати послугу
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 space-y-4">
          <h4 className="font-bold text-slate-700">
            {editingId ? 'Редагування послуги' : 'Нова послуга'}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Назва *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Наприклад, консультація терапевта"
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Тривалiсть (хв) *</label>
              <input
                type="number"
                min="5"
                step="5"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Цiна (₴) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="500"
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 bg-white"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-semibold text-sm bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer transition-colors"
            >
              {editingId ? 'Зберегти зміни' : 'Створити послугу'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2 rounded-xl font-semibold text-sm bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-400 font-medium">Завантаження послуг...</div>
      ) : services.length === 0 ? (
        <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
          <p className="text-slate-500 font-medium text-sm">Поки що немає доданих послуг</p>
          <p className="text-slate-400 text-xs mt-2">Додайте першу - і пацієнти зможуть обирати її під час запису</p>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <div
              key={service.serviceid || service.ServiceID} 
              className="flex justify-between items-center bg-white border border-slate-200 rounded-xl p-4 hover:border-sky-200 transition-all hover:shadow-sm"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h4 className="font-bold text-slate-800 text-lg">{service.name || service.Name}</h4>
                  <span className="text-xs font-bold text-sky-600 bg-sky-50 border border-sky-100 px-2.5 py-1 rounded-md">
                    {service.duration || service.Duration} хв
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">
                    {service.price || service.Price} ₴
                  </span>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleEdit(service)}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  Змінити
                </button>
                <button
                  onClick={() => handleDelete(service.serviceid || service.ServiceID)}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer transition-colors"
                >
                  Видалити
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}