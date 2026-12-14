import React, { useState } from 'react';

const MOCK_VERIFICATIONS = [
  { id: 1, doctor: 'Бондаренко Сергій Олегович', spec: 'Кардіолог', clinic: 'Клініка «Здоров’я+»', status: 'pending' },
  { id: 2, doctor: 'Кравченко Денис Вікторович', spec: 'Отоларинголог', clinic: 'Приватна практика', status: 'clarify' },
  { id: 3, doctor: 'Савченко Марія Андріївна', spec: 'Педіатр', clinic: 'Медцентр «Vita»', status: 'approved' }
];

const MOCK_REVIEWS = [
  { id: 101, author: 'Олександр М.', doctor: 'Ковальчук О.П.', rating: 5, text: 'Дуже уважний лікар, все пояснила доступно.', status: 'pending' },
  { id: 102, author: 'Тетяна В.', doctor: 'Ткаченко А.І.', rating: 2, text: 'Довго чекала на початок прийому.', status: 'pending' }
];

const MOCK_TICKETS = [
  { id: 201, user: 'Ірина Л. (Пацієнт)', topic: 'Не прийшло підтвердження запису', priority: 'high' },
  { id: 202, user: 'Др. Мельник І.С. (Лікар)', topic: 'Додати нову адресу клініки', priority: 'normal' }
];

const MOCK_USERS = [
  { id: 1, name: 'Ковальчук Олена', email: 'kovalchuk@healthy.ua', role: 'Лікар', active: true },
  { id: 2, name: 'Петренко Максим', email: 'petrenko@gmail.com', role: 'Пацієнт', active: true },
  { id: 3, name: 'Сидоренко Анна', email: 'sydorenko@gmail.com', role: 'Пацієнт', active: false }
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('verifications');

  const tabs = [
    { id: 'verifications', label: 'Лікарі на верифікацію (2)' },
    { id: 'reviews', label: 'Відгуки на модерацію (2)' },
    { id: 'tickets', label: 'Звернення (2)' },
    { id: 'users', label: 'Користувачі' }
  ];

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Панель адміністратора</h1>
          <p className="text-sm text-slate-600">
            Огляд платформи Healthy 24/7, верифікація спеціалістів та підтримка користувачів
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-700" />
          UI-прототип (без бекенду)
        </span>
      </div>

      {/* KPI-картки */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-600">Лікарі на верифікації</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">2</p>
          <p className="text-xs font-semibold text-amber-900 mt-2">Очікують перевірки</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-600">Відгуки на модерації</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">2</p>
          <p className="text-xs font-semibold text-sky-800 mt-2">Нові за сьогодні</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-600">Відкриті звернення</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">2</p>
          <p className="text-xs font-semibold text-red-700 mt-2">1 високий пріоритет</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-600">Активних клінік</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">12</p>
          <p className="text-xs font-semibold text-emerald-800 mt-2">Усі працюють стабільно</p>
        </div>
      </div>

      {/* Навігація по чергах (у стилі вкладок лікаря) */}
      <div className="flex gap-2 sm:gap-3 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 min-h-11 rounded-xl font-bold text-sm cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-800 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Контент активної вкладки */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        {activeTab === 'verifications' && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Заявки лікарів</h2>
            {MOCK_VERIFICATIONS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50"
              >
                <div>
                  <h3 className="font-bold text-slate-900">{item.doctor}</h3>
                  <p className="text-sm text-slate-600">
                    {item.spec} · {item.clinic}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {item.status === 'pending' && (
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      ⏳ На перевірці
                    </span>
                  )}
                  {item.status === 'clarify' && (
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-red-100 text-red-800 border border-red-300">
                      ❗ Потребує уточнення
                    </span>
                  )}
                  {item.status === 'approved' && (
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                      ✓ Підтверджено
                    </span>
                  )}
                  <button
                    type="button"
                    className="px-4 py-2 min-h-11 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Переглянути
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Відгуки на модерацію</h2>
            {MOCK_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {rev.author} → {rev.doctor}{' '}
                    <span className="ml-1 text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                      ⭐ {rev.rating}/5
                    </span>
                  </p>
                  <p className="text-sm text-slate-700 mt-1 italic">«{rev.text}»</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    className="px-4 py-2 min-h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Схвалити
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 min-h-11 rounded-xl bg-white border border-red-300 text-red-700 hover:bg-red-50 text-sm font-semibold cursor-pointer"
                  >
                    Приховати
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Звернення до підтримки</h2>
            {MOCK_TICKETS.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-slate-900">{t.topic}</p>
                  <p className="text-sm text-slate-600">{t.user}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                      t.priority === 'high'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : 'bg-sky-100 text-sky-900 border-sky-200'
                    }`}
                  >
                    {t.priority === 'high' ? '❗ Терміново' : 'Звичайний'}
                  </span>
                  <button
                    type="button"
                    className="px-4 py-2 min-h-11 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                  >
                    Відкрити
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Користувачі платформи</h2>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 pr-4">Ім’я</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Роль</th>
                  <th className="py-2.5">Статус</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_USERS.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-3 pr-4">{u.role}</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          u.active
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {u.active ? '✓ Активний' : 'Заблоковано'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}