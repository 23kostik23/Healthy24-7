import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userName = user.fullName || 'Користувач';
  let userRole1 = user.role === 1 ? 'Лікар' : 'Пацієнт';
  if(user.role === undefined) {
    userRole1 = 'Гість';
  }
  else if(user.role === 2) {
    userRole1 = 'Адміністратор';
  }
  const userRole = userRole1;
  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    setIsMenuOpen(false);
    localStorage.clear();
    navigate('/login');
  };

  const handleGoTo = (path) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  return (
    <>
      <nav
        aria-label="Головна навігація"
        className="bg-white border-b border-slate-100 px-4 sm:px-6 py-2 flex items-center justify-between sticky top-0 z-40 shadow-sm"
      >
        <Link
          to="/dashboard"
          className="min-h-11 inline-flex items-center text-lg sm:text-xl font-bold text-sky-700 shrink-0"
        >
          Healthy <span className="text-slate-600 font-light">24/7</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-4">
          {/* «Пошук» веде до поля пошуку (#search), тому не дублює посилання логотипа */}
          <Link
            to={user.role === 1 ? '/dashboard#work' : '/dashboard#search'}
            className="min-h-11 px-2 inline-flex items-center text-sm font-bold text-slate-700 hover:text-sky-700 transition-colors"
          >
            {user.role === 1 ? 'Робоча панель' : 'Пошук'}
          </Link>

          {user.role === 0 && (
            <Link
              to="/myAppointments"
              className="min-h-11 px-2 inline-flex items-center text-sm font-bold text-slate-700 hover:text-sky-700 transition-colors"
            >
              Записи
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Відкрити меню профілю"
            aria-expanded={isMenuOpen}
            className="min-h-11 flex items-center gap-2 pl-2 sm:pl-4 border-l border-slate-200 text-slate-700 hover:text-sky-700 transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-sky-100 text-sky-800 font-bold text-sm flex items-center justify-center">
              {userInitial}
            </span>
            <svg
              className="w-5 h-5 text-slate-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/40 z-50 transition-opacity blur-sm backdrop-blur-sm"
        />
      )}

      <aside
        aria-label="Меню профілю"
        aria-hidden={!isMenuOpen}
        className={`fixed top-0 right-0 h-full w-72 max-w-[85vw] bg-white shadow-2xl z-50 flex flex-col justify-between p-6 transform transition-all duration-300 ease-in-out ${
          isMenuOpen ? 'translate-x-0 visible' : 'translate-x-full invisible'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <span className="text-sm font-bold uppercase tracking-wider text-slate-600">
            Профіль
          </span>
          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Закрити меню"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <div>
            <span
              className={`inline-block text-sm font-bold px-2.5 py-1 rounded-full ${
                user.role === 1
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-sky-50 text-sky-800'
              }`}
            >
              {userRole}
            </span>
          </div>
          <div className="text-base font-bold text-slate-800 break-words pb-3 border-b border-slate-100">
            {userName}
          </div>
          {user.role === undefined ? (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleGoTo('/register')}
                className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 transition-colors cursor-pointer"
              >
                Створити профіль
              </button>
              <button
                type="button"
                onClick={() => handleGoTo('/login')}
                className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Увійти
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 text-red-700 font-semibold text-sm hover:bg-red-100 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Вийти з профіля
            </button>
          )}
        </div>
      </aside>
    </>
  );
}