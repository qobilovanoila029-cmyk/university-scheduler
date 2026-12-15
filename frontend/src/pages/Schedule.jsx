
import React from 'react';
import {
  CalendarDays,
  Plus,
  RefreshCw,
  Trash2
} from 'lucide-react';

function Schedule({
  rows,
  days,
  times,
  auto,
  setModal,
  remove
}) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Haftalik dars jadvali</h3>
          <p>2026/2027 o‘quv yili · 1-semestr</p>
        </div>

        <div className="actions">
          <button className="outline" onClick={auto}>
            <RefreshCw size={16}/>
            Avtomatik tuzish
          </button>

          <button onClick={() => setModal(true)}>
            <Plus size={16}/>
            Dars qo‘shish
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kun / Vaqt</th>
              {times.map((t, i) => (
                <th key={i}>
                  {i + 1}-para
                  <br/>
                  <small>{t}</small>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {days.map((day, dayIndex) => (
              <tr key={dayIndex}>
                <th>{day}</th>

                {times.map((_, slot) => (
                  <td key={slot}>
                    {rows
                      .filter(r =>
                        r.day_of_week === dayIndex &&
                        r.slot === slot + 1
                      )
                      .map(r => (
                        <div className="lesson" key={r.id}>
                          <b>{r.subject}</b>
                          <span>{r.group}</span>
                          <small>{r.teacher}</small>
                          <small>Aud. {r.room}</small>

                          <button
                            className="delete-mini"
                            onClick={() => remove('schedules', r.id)}
                            title="O‘chirish"
                          >
                            <Trash2 size={13}/>
                          </button>
                        </div>
                      ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="hint">
        Dars qo‘shishda guruh, o‘qituvchi, xona va vaqt
        to‘qnashuvlari avtomatik tekshiriladi.
      </p>
    </div>
  );
}

export default Schedule;
