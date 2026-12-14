import React from 'react';
import { useNavigate } from 'react-router-dom';

const DEMO_DOCTORS = [
  {
    id: 1,
    fullname: 'Ковальчук Олена Петрівна',
    specialization: 'Сімейний лікар',
    clinic: 'Медцентр «Здоров’я+»',
    rating: 4.9,
    reviewsCount: 42,
    nearestSlot: 'Сьогодні, 15:30'
  },
  {
    id: 2,
    fullname: 'Ткаченко Андрій Ігорович',
    specialization: 'Невролог',
    clinic: 'Клініка «Vita»',
    rating: 4.8,
    reviewsCount: 29,
    nearestSlot: 'Завтра, 11:00'
  },
  {
    id: 3,
    fullname: 'Мельник Ірина Сергіївна',
    specialization: 'Дерматолог',
    clinic: 'Центр сучасної медицини',
    rating: 5.0,
    reviewsCount: 51,
    nearestSlot: 'Завтра, 14:15'
  }
];

export default function GuestLanding({ onTryDemo }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <section className="bg-sky-700 py-10 sm:py-12 px-5 sm:px-8 rounded-3xl text-center text-white shadow-lg">
        <p className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider bg-sky-900/60 border border-sky-400/40 px-3 py-1 rounded-full mb-4">
          Онлайн-запис без дзвінків і черг
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold mb-3">
          Запис до лікаря за 3 кроки
        </h1>
        <p className="text-sky-100 text-base sm:text-lg max-w-2xl mx-auto mb-6">
          Обирайте перевірених лікарів і клініки, переглядайте реальний розклад та керуйте візитами в одному кабінеті.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
          <button
            type="button"
            onClick={() => (onTryDemo ? onTryDemo() : navigate('/register'))}
            className="w-full sm:w-auto px-6 py-3 min-h-11 rounded-xl font-bold text-sm bg-white text-sky-800 hover:bg-sky-50 shadow-md cursor-pointer transition-colors"
          >
            Знайти лікаря
          </button>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto px-6 py-3 min-h-11 rounded-xl font-bold text-sm bg-sky-900/70 text-white border border-sky-400/40 hover:bg-sky-800 cursor-pointer transition-colors"
          >
            Увійти в кабінет
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Чому Healthy 24/7</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-bold mb-3">
              1
            </span>
            <h3 className="text-base font-bold text-slate-900 mb-1">Прозорий вибір</h3>
            <p className="text-sm text-slate-600">
              Рейтинги, відгуки реальних пацієнтів, спеціалізація та розташування клініки на карті.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold mb-3">
              2
            </span>
            <h3 className="text-base font-bold text-slate-900 mb-1">Актуальні слоти</h3>
            <p className="text-sm text-slate-600">
              Ви бачите лише вільний час із розкладу лікаря — без зайвих дзвінків до реєстратури.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-100 text-amber-900 font-bold mb-3">
              3
            </span>
            <h3 className="text-base font-bold text-slate-900 mb-1">Зв’язок із лікарем</h3>
            <p className="text-sm text-slate-600">
              Вбудований чат у межах запису та зрозумілі статуси візитів у розділі «Мої записи».
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Спеціалісти платформи (демо-перегляд)
          </h2>
          <span className="text-sm font-medium text-slate-600">
            Для запису знадобиться швидка реєстрація
          </span>
        </div>

        <div className="space-y-4">
          {DEMO_DOCTORS.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div className="flex gap-4 items-center">
                <div className="w-14 h-14 shrink-0 rounded-full bg-sky-100 flex items-center justify-center text-sky-800 font-bold text-xl border border-sky-200">
                  {doc.fullname.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">{doc.fullname}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="text-sm font-semibold text-sky-800 bg-sky-100 border border-sky-200 px-2.5 py-0.5 rounded-md">
                      {doc.specialization}
                    </span>
                    <span className="text-sm font-semibold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-md"
                    onClick={() => navigate('/register')}>
                      {doc.clinic}
                    </span>
                    <span className="text-sm font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-md"
                    onClick={() => navigate('/register')}>
                      ⭐ {doc.rating} ({doc.reviewsCount})
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-700 mt-2">
                    Найближчий вільний час:{' '}
                    <span className="font-bold text-emerald-800">{doc.nearestSlot}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/register')}
                className="w-full sm:w-auto shrink-0 px-6 py-2.5 min-h-11 rounded-xl font-semibold text-sm bg-sky-700 text-white hover:bg-sky-800 cursor-pointer transition-colors"
              >
                Записатися
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}