
import React, { useState } from "react";

export default function Settings() {
  const [year, setYear] = useState("2026-2027");
  const [shifts, setShifts] = useState(2);
  const [days, setDays] = useState([
    "Dushanba",
    "Seshanba",
    "Chorshanba",
    "Payshanba",
    "Juma",
  ]);
  const [weeks, setWeeks] = useState(["Toq", "Juft"]);
  const [lessons, setLessons] = useState(6);

  const [times, setTimes] = useState([
    { start: "08:30", end: "09:50" },
    { start: "10:00", end: "11:20" },
    { start: "11:30", end: "12:50" },
    { start: "13:30", end: "14:50" },
    { start: "15:00", end: "16:20" },
    { start: "16:30", end: "17:50" },
  ]);

  function updateTime(index, field, value) {
    setTimes((old) =>
      old.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  function saveSettings() {
    localStorage.setItem(
      "universityScheduleSettings",
      JSON.stringify({ year, shifts, days, weeks, lessons, times })
    );
    alert("Sozlamalar saqlandi!");
  }

  return (
    <div style={{ padding: 25, maxWidth: 950, margin: "auto" }}>
      <h1>Dars jadvali sozlamalari</h1>
      <p>Universitet o‘quv jarayonini boshqarish</p>

      <h3>O‘quv yili</h3>
      <input
        value={year}
        onChange={(e) => setYear(e.target.value)}
      />

      <h3>Smenalar soni</h3>
      <select
        value={shifts}
        onChange={(e) => setShifts(Number(e.target.value))}
      >
        <option value={1}>1-smena</option>
        <option value={2}>2-smena</option>
      </select>

      <h3>Ish kunlari</h3>
      {["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"].map(day => (
        <label key={day} style={{ display: "block", margin: 8 }}>
          <input
            type="checkbox"
            checked={days.includes(day)}
            onChange={() =>
              setDays(old =>
                old.includes(day)
                  ? old.filter(d => d !== day)
                  : [...old, day]
              )
            }
          />
          {" "}{day}
        </label>
      ))}

      <h3>Hafta turi</h3>
      {["Toq", "Juft"].map(week => (
        <label key={week} style={{ marginRight: 20 }}>
          <input
            type="checkbox"
            checked={weeks.includes(week)}
            onChange={() =>
              setWeeks(old =>
                old.includes(week)
                  ? old.filter(w => w !== week)
                  : [...old, week]
              )
            }
          />
          {" "}{week} hafta
        </label>
      ))}

      <h3>Darslar soni</h3>
      <select
        value={lessons}
        onChange={(e) => {
          const count = Number(e.target.value);
          setLessons(count);
          setTimes(old =>
            Array.from({ length: count }, (_, i) =>
              old[i] || { start: "08:30", end: "09:50" }
            )
          );
        }}
      >
        {[4, 5, 6, 7, 8].map(n => (
          <option key={n} value={n}>{n} ta dars</option>
        ))}
      </select>

      <h3>Dars vaqtlari</h3>
      {times.map((time, index) => (
        <div key={index} style={{
          display: "flex",
          gap: 15,
          alignItems: "center",
          marginBottom: 12
        }}>
          <strong>{index + 1}-dars</strong>
          <input
            type="time"
            value={time.start}
            onChange={e => updateTime(index, "start", e.target.value)}
          />
          <span>dan</span>
          <input
            type="time"
            value={time.end}
            onChange={e => updateTime(index, "end", e.target.value)}
          />
          <span>gacha</span>
        </div>
      ))}

      <button
        onClick={saveSettings}
        style={{
          padding: "12px 25px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
          marginTop: 20
        }}
      >
        Sozlamalarni saqlash
      </button>
    </div>
  );
}
