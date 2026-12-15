
import React from 'react';
import { Plus, Trash2, Building2 } from 'lucide-react';

function Faculties({ data, setModal, remove }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Fakultetlar ro‘yxati</h3>
          <p>Universitet fakultetlarini boshqarish</p>
        </div>

        <button onClick={() => setModal(true)}>
          <Plus size={16} />
          Yangi fakultet
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Fakultet nomi</th>
              <th>Amallar</th>
            </tr>
          </thead>

          <tbody>
            {(Array.isArray(data) ? data : []).map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>
                  <Building2 size={16} />
                  {item.name}
                </td>
                <td>
                  <button
                    className="icon-btn danger"
                    onClick={() => remove('faculties', item.id)}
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
            Hozircha fakultetlar mavjud emas.
          </div>
        )}
      </div>
    </div>
  );
}

export default Faculties;
