
import React from 'react';
import { Plus, Trash2, GraduationCap } from 'lucide-react';

function Departments({ data, setModal, remove }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Kafedralar ro‘yxati</h3>
          <p>Fakultetlar tarkibidagi kafedralarni boshqarish</p>
        </div>

        <button onClick={() => setModal(true)}>
          <Plus size={16} />
          Yangi kafedra
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Kafedra nomi</th>
              <th>Fakultet ID</th>
              <th>Amallar</th>
            </tr>
          </thead>

          <tbody>
            {(Array.isArray(data) ? data : []).map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>
                  <GraduationCap size={16} />
                  {item.name}
                </td>
                <td>{item.faculty_id}</td>
                <td>
                  <button
                    className="icon-btn danger"
                    onClick={() => remove('departments', item.id)}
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
            Hozircha kafedralar mavjud emas.
          </div>
        )}
      </div>
    </div>
  );
}

export default Departments;
