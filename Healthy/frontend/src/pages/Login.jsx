import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`http://${window.location.hostname}:5000/api/auth/login`, formData);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      console.log('Вхід успішний:', response.data);
      alert(`Вітаємо, ${response.data.user.fullName}!`);
      navigate('/dashboard');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Невірний email або пароль');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-sky-600">Healthy <span className="text-slate-400 font-light">24/7</span></h2>
          <p className="text-slate-500 mt-2">Вітаємо! Увійдіть у свій аккаунт</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Електронна пошта</label>
            <input
              type="email"
              name="email"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none transition-colors"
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
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none transition-colors"
              placeholder="••••••••"
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 py-3 font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            Увійти
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-slate-500">
          Немає аккаунту?{' '}
          <Link to="/register" className="text-sky-600 font-medium hover:underline">
            Зареєструватися
          </Link>
        </div>
      </div>
    </div>
  );
}