
import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    username: "",
    full_name: "",
    password: "",
    role: "dispatcher",
    faculty_id: ""
  });

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
      setNotice("");
    } catch (error) {
      setNotice(
        error.response?.data?.detail ||
        "Foydalanuvchilarni yuklashda xatolik"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");

    try {
      await api.post("/users", {
        username: form.username,
        full_name: form.full_name,
        password: form.password,
        role: form.role,
        faculty_id: form.faculty_id
          ? Number(form.faculty_id)
          : null
      });

      setNotice("Foydalanuvchi muvaffaqiyatli yaratildi!");

      setForm({
        username: "",
        full_name: "",
        password: "",
        role: "dispatcher",
        faculty_id: ""
      });

      setShowForm(false);
      await loadUsers();
    } catch (error) {
      setNotice(
        error.response?.data?.detail ||
        "Foydalanuvchi yaratishda xatolik"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>Foydalanuvchilar boshqaruvi</h3>
          <p>Tizim foydalanuvchilarini boshqarish</p>
        </div>

        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Yopish" : "+ Yangi qo‘shish"}
        </button>
      </div>

      {notice && <p className="notice">{notice}</p>}

      {showForm && (
        <form className="form-grid" onSubmit={createUser}>
          <label>
            Login
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            F.I.Sh.
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Parol
            <input
              name="password"
              type="password"
              minLength="6"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Foydalanuvchi roli
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="admin">Administrator</option>
              <option value="dean">Dekan</option>
              <option value="dispatcher">Dispetcher</option>
              <option value="student">Talaba</option>
            </select>
          </label>

          <label>
            Fakultet ID (ixtiyoriy)
            <input
              name="faculty_id"
              type="number"
              value={form.faculty_id}
              onChange={handleChange}
              placeholder="Masalan: 1"
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Saqlanmoqda..." : "Foydalanuvchini saqlash"}
          </button>
        </form>
      )}

      {loading ? (
        <p>Yuklanmoqda...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Login</th>
                <th>F.I.Sh.</th>
                <th>Rol</th>
                <th>Holati</th>
              </tr>
            </thead>

            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.username}</td>
                  <td>{item.full_name}</td>
                  <td>{item.role}</td>
                  <td>{item.is_active ? "Faol" : "Bloklangan"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
