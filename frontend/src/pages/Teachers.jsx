

import React, { useState } from 'react';
import { Plus, Trash2, GraduationCap, Search, Clock, Users, Pencil } from 'lucide-react';

function Teachers({ data = [], setModal, remove }) {
  const [search, setSearch] = useState('');

  const list = Array.isArray(data) ? data : [];

  const filtered = list.filter(t =>
    (t.full_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalHours = list.reduce(
    (sum, t) => sum + Number(t.weekly_limit || 0), 0
  );

  return (
    <div className="teachers-page">

      <div className="teachers-stats">
        <div className="teacher-stat">
          <Users size={25}/>
          <div>
            <h3>{list.length}</h3>
            <p>Jami o‘qituvchilar</p>
          </div>
        </div>

        <div className="teacher-stat">
          <Clock size={25}/>
          <div>
            <h3>{totalHours}</h3>
            <p>Jami haftalik soatlar</p>
          </div>
        </div>

        <div className="teacher-stat">
          <GraduationCap size={25}/>
          <div>
            <h3>{filtered.length}</h3>
            <p>Ko‘rsatilayotgan o‘qituvchilar</p>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Professor-o‘qituvchilar</h3>
            <p>O‘qituvchilar ma’lumotlarini boshqarish</p>
          </div>

          <button onClick={() => setModal(true)}>
            <Plus size={17}/> Yangi o‘qituvchi
          </button>
        </div>

        <div className="teacher-search">
          <Search size={19}/>
          <input
            placeholder="O‘qituvchi F.I.Sh. bo‘yicha qidirish..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>F.I.Sh.</th>
                <th>Kafedra ID</th>
                <th>Haftalik soat</th>
                <th>Amallar</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>#{t.id}</td>
                  <td>
                    <div className="teacher-name">
                      <div className="teacher-avatar">
                        <GraduationCap size={18}/>
                      </div>
                      {t.full_name}
                    </div>
                  </td>
                  <td>{t.department_id}</td>
                  <td>{t.weekly_limit} soat</td>
                  <td>
                    <button
                      className="icon-btn danger"
                      onClick={() => remove('teachers', t.id)}
                    >
                      <Trash2 size={16}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="empty">
              O‘qituvchilar topilmadi.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Teachers;

