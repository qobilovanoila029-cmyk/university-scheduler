
import React from 'react';
import {
  CalendarDays,
  Building2,
  Users,
  GraduationCap,
  DoorOpen
} from 'lucide-react';

function Dashboard({ stats, setPage, setModal }) {
  return (
    <>
      <div className="welcome">
        <div>
          <span className="eyebrow">ADMINISTRATOR PANELI</span>
          <h1>Xush kelibsiz!</h1>
          <p>Universitet o‘quv jarayonini yagona platformada boshqaring.</p>
        </div>
        <CalendarDays size={72}/>
      </div>

      <div className="stats">
        {[
          ['Fakultetlar', stats.faculties, Building2],
          ['Guruhlar', stats.groups, Users],
          ['O‘qituvchilar', stats.teachers, GraduationCap],
          ['Auditoriyalar', stats.rooms, DoorOpen],
          ['Darslar', stats.lessons, CalendarDays]
        ].map(([label, value, Icon]) => (
          <div className="stat" key={label}>
            <div className="stat-icon"><Icon/></div>
            <span>{label}</span>
            <b>{value ?? 0}</b>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Tezkor amallar</h3>
            <p>Jadvalni boshqarish uchun kerakli bo‘limni tanlang</p>
          </div>
        </div>

        <div className="quick">
          {[
            ['Dars jadvalini ko‘rish', 'schedule', CalendarDays],
            ['Guruh qo‘shish', 'groups', Users],
            ['O‘qituvchi qo‘shish', 'teachers', GraduationCap],
            ['Auditoriya qo‘shish', 'rooms', DoorOpen]
          ].map(([title, page, Icon]) => (
            <button
              key={page}
              onClick={() => {
                setPage(page);
                setModal(true);
              }}
            >
              <Icon/>
              <b>{title}</b>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
