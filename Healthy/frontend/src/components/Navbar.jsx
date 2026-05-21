import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <div className="text-xl font-bold text-sky-600">
        Healthy <span className="text-slate-400 font-light">24/7</span>
      </div>
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="text-sm font-bold text-slate-600 hover:text-sky-600 transition-colors">
          {user.role === 1 ? 'Робоча панель' : 'Пошук лікарів/клінік'}
        </Link>
        {user.role === 0 && (
          <Link to="/myAppointments" className="text-sm font-bold text-slate-600 hover:text-sky-600 transition-colors">
            Мої записи
          </Link>
        )}
        <span className="text-sm text-slate-400 border-l border-slate-200 pl-6">
          {user.fullName || 'Користувач'}
        </span>
        <button onClick={handleLogout} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors cursor-pointer">
          Вийти
        </button>
      </div>
    </nav>
  );
}