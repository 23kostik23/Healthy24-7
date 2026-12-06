import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: '0', // 0 - Пацієнт, 1 - Лікар
    specialization: '',
    biography: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`http://${window.location.hostname}:5000/api/auth/register`, formData);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      console.log('Реєстрація успішна:', response.data);
      
      alert('Реєстрація успішна!');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Сталася помилка при реєстрації');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-100">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-sky-600">Реєстрація</h2>
          <p className="text-slate-500 mt-1">Створіть свій медичний профіль</p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
          <button
            type="button"
            className={`flex-1 py-2 text-center text-sm font-medium rounded-lg transition-colors cursor-pointer ${formData.role === '0' ? 'bg-white text-sky-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setFormData({ ...formData, role: '0' })}
          >
            Я пацієнт
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-center text-sm font-medium rounded-lg transition-colors cursor-pointer ${formData.role === '1' ? 'bg-white text-sky-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setFormData({ ...formData, role: '1' })}
          >
            Я лікар
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Повне ім'я (ПІБ)</label>
            <input
              type="text"
              name="fullName"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
              placeholder="Іванов Іван Іванович"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Телефон</label>
            <input
              type="text"
              name="phone"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
              placeholder="+380..."
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Електронна пошта</label>
            <input
              type="email"
              name="email"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
              placeholder="example@mail.com"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
            <input
              type="password"
              name="password"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
              placeholder="••••••••"
              onChange={handleChange}
            />
          </div>

          {formData.role === '1' && (
            <div className="space-y-4 pt-2 border-t border-slate-100 animated fadeIn">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Спеціалізація</label>
                <input
                  type="text"
                  name="specialization"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
                  placeholder="Наприклад: Стоматолог, Терапевт"
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Про себе (Біографія)</label>
                <textarea
                  name="biography"
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-sky-500 focus:outline-none"
                  placeholder="Досвід роботи, освіта..."
                  onChange={handleChange}
                ></textarea>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 py-3 font-semibold text-white hover:bg-sky-700 transition-colors mt-6 cursor-pointer"
          >
            Зареєструватися
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-slate-500">
          Вже є аккаунт?{' '}
          <Link to="/login" className="text-sky-600 font-medium hover:underline">
            Увійти
          </Link>
        </div>
      </div>
    </div>
  );
}