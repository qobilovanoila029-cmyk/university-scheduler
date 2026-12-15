
import React from 'react';
import { Plus, Trash2, Users } from 'lucide-react';

function Groups({ data, setModal, remove }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Talabalar guruhlari</h3>
          <p>Guruhlar, kurslar va smenalarni boshqarish</p>
        </div>

        <button onClick={() => setModal(true)}>
          <Plus size={16} />
          Yangi guruh
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Guruh nomi</th>
              <th>Kurs</th>
              <th>Talabalar soni</th>
              <th>Fakultet ID</th>
              <th>Smena</th>
              <th>Amallar</th>
            </tr>
          </thead>

          <tbody>
            {(Array.isArray(data) ? data : []).map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td><Users size={16} /> {item.name}</td>
                <td>{item.course}-kurs</td>
                <td>{item.student_count}</td>
                <td>{item.faculty_id}</td>
                <td>{item.shift}-smena</td>
                <td>
                  <button
                    className="icon-btn danger"
                    onClick={() => remove('groups', item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!data?.length && (
          <div className="empty">
            Hozircha guruhlar mavjud emas.
          </div>
        )}
      </div>
    </div>
  );
}

export default Groups;
