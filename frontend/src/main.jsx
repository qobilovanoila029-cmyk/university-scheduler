import Settings from './settings';
import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{LayoutDashboard,CalendarDays,Users,BookOpen,DoorOpen,GraduationCap,LogOut,Plus,Trash2,RefreshCw,Menu,X,Building2,Download}from'lucide-react';
import './style.css';
import api from './services/api';
import Dashboard from './pages/Dashboard';
import Schedule from "./pages/Schedule";
import Faculties from './pages/Faculties';
import Departments from './pages/Departments';
import Groups from './pages/Groups';
import Teachers from "./pages/Teachers";
import UsersPage from "./pages/Users";
const savedSettings = JSON.parse(localStorage.getItem("universityScheduleSettings") || "{}");

const days = savedSettings.days || [
  'Dushanba','Seshanba','Chorshanba','Payshanba','Juma'
];

const times = (savedSettings.times || [
  { start: "08:30", end: "09:50" },
  { start: "10:00", end: "11:20" },
  { start: "11:30", end: "12:50" },
  { start: "13:30", end: "14:50" },
  { start: "15:00", end: "16:20" },
  { start: "16:30", end: "17:50" },
]).map(t => `${t.start}–${t.end}`);
function App(){const[token,setToken]=useState(localStorage.getItem('token'));console.log("APP ISHLADI. TOKEN:", token);const[user,setUser]=useState(null);const[page,setPage]=useState('dashboard');const[data,setData]=useState({});const[stats,setStats]=useState({});const [teachers,setTeachers]=useState([]);const [subjects,setSubjects]=useState([]);const [assignments,setAssignments]=useState([]);const[rows,setRows]=useState([]);const[modal,setModal]=useState(false);const[notice,setNotice]=useState('');const[busy,setBusy]=useState(false);const[mobile,setMobile]=useState(false);
const resources={faculties:{title:'Fakultetlar',fields:[['name','Fakultet nomi']]},departments:{title:'Kafedralar',fields:[['name','Kafedra nomi'],['faculty_id','Fakultet ID','number']]},groups:{title:'Guruhlar',fields:[['name','Guruh nomi'],['course','Kurs','number'],['student_count','Talabalar soni','number'],['faculty_id','Fakultet ID','number'],['shift','Smena (1 yoki 2)','number']]},teachers:{title:'O‘qituvchilar',fields:[['full_name','F.I.Sh.'],['department_id','Kafedra ID','number'],['weekly_limit','Haftalik soat','number']]},subjects:{title:'Fanlar',fields:[['name','Fan nomi'],['code','Fan kodi'],['weekly_hours','Haftalik soat','number']]},rooms:{title:'Auditoriyalar',fields:[['name','Xona raqami'],['capacity','Sig‘imi','number'],['room_type','Xona turi']]},students: {
  title: 'Talabalar',
  fields: [
    ['student_id', 'Talaba ID'],
    ['full_name', 'F.I.Sh.'],
    ['group_id', 'Guruh ID', 'number'],
    ['phone', 'Telefon']
  ]
}};

const load=async()=>{
  console.log("LOAD ISHGA TUSHDI");
console.log("LOAD ISHGA TUSHDI");
  try {
    const s=await api.get('/dashboard');
    console.log("DASHBOARD:", s.data);
    setStats(s.data);

    const r=await api.get('/schedules');
    console.log("SCHEDULES:", r.data);
    setRows(r.data);

    if(page in resources){
      const d=await api.get('/manage/'+page);
      setData(d.data);
    }

    if(page==='teacher-subjects'){
      const t=await api.get('/manage/teachers');
      const s=await api.get('/manage/subjects');
      const a=await api.get('/teacher-subjects');

      setTeachers(t.data);
      setSubjects(s.data);
      setAssignments(a.data);
    }

  } catch(e) {
    console.log("LOAD XATOSI:", e);
    setNotice(e.response?.data?.detail||'Ma’lumotlarni yuklashda xatolik');
  }
};
useEffect(() => {
  if (!token) return;

  let active = true;

  const checkAuth = async () => {
    try {
      const r = await api.get('/auth/me');

      if (active) {
        console.log("FOYDALANUVCHI:", r.data);
        setUser(r.data);
        await load();
      }
    } catch (error) {
      console.log(
        "AUTH XATOSI:",
        error.response?.status,
        error.response?.data
      );

      if (active) logout();
    }
  };

  checkAuth();

  return () => {
    active = false;
  };
}, [token, page]);
function logout(){localStorage.removeItem('token');setToken(null);setUser(null)}
async function login(e){e.preventDefault();setBusy(true);try{const f=new FormData(e.target);const r=await api.post('/auth/login',{username:f.get('username'),password:f.get('password')});localStorage.setItem('token',r.data.access_token);setToken(r.data.access_token);setUser(r.data.user)}catch{setNotice('Login yoki parol xato')}finally{setBusy(false)}}
async function remove(resource,id){if(!confirm('Ushbu yozuv o‘chirilsinmi?'))return;try{await api.delete(`/manage/${resource}/${id}`);load()}catch(e){setNotice(e.response?.data?.detail||'O‘chirib bo‘lmadi')}}
async function saveResource(e){e.preventDefault();const form=new FormData(e.target);const obj=Object.fromEntries(form.entries());resources[page].fields.forEach(([k,,t])=>{if(t==='number')obj[k]=Number(obj[k])});try{await api.post('/manage/'+page,obj);setModal(false);load()}catch(e){setNotice(e.response?.data?.detail||'Saqlashda xatolik')}}
async function addLesson(e){e.preventDefault();const o=Object.fromEntries(new FormData(e.target).entries());['study_group_id','teacher_id','subject_id','room_id','day_of_week','slot'].forEach(k=>o[k]=Number(o[k]));try{await api.post('/schedules',o);setModal(false);load()}catch(e){setNotice(e.response?.data?.detail||'Dars qo‘shilmadi')}}
async function auto(){if(!confirm('Avtomatik jadval tuzilsinmi? Mavjud darslar saqlanib qoladi.'))return;try{const r=await api.post('/schedules/auto-generate',{semester:'2026/2027-1'});setNotice(r.data.message);load()}catch(e){setNotice(e.response?.data?.detail||'Avtomatik tuzishda xatolik')}}
if(!token)return <div className="login"><form onSubmit={login} className="login-card"><div className="brand-icon"><CalendarDays/></div><h1>Universitet dars jadvali</h1><p>Tizimga kirish</p><label>Login<input name="username" defaultValue="admin" required/></label><label>Parol<input name="password" type="password" defaultValue="Admin123!" required/></label><button disabled={busy}>{busy?'Kirilmoqda...':'Tizimga kirish'}</button><small>Birinchi kirish: admin / Admin123!</small></form></div>;
const nav=[
 ['dashboard','Bosh sahifa',LayoutDashboard],
 ['schedule','Dars jadvali',CalendarDays],
 ['faculties','Fakultetlar',Building2],
 ['departments','Kafedralar',GraduationCap],
 ['groups','Guruhlar',Users],
  ['groups','Guruhlar',Users],
 ['students','Talabalar',GraduationCap],
 ['teachers','O‘qituvchilar',Users],
 ['teachers','O‘qituvchilar',Users],
 ['teacher-subjects','Fan biriktirish',BookOpen],
 ['subjects','Fanlar',BookOpen],
 ['rooms','Auditoriyalar',DoorOpen],
 ['users','Administratorlar',Users],
 ['settings','Sozlamalar',CalendarDays]
];

return (
  <div className="app">
    <aside className={mobile ? 'sidebar open' : 'sidebar'}>
      <div className="logo">
        <div className="brand-icon"><CalendarDays /></div>
        <span>UNIVERSITY<br /><b>SCHEDULE</b></span>
        <button className="mobile-close" onClick={() => setMobile(false)}>
          <X />
        </button>
      </div>

      <div className="nav-label">ASOSIY MENYU</div>

      {nav
        .filter(([id]) => id !== 'users' || user?.role === 'super_admin')
        .map(([id, label, Icon]) => (
          <button
            key={id}
            className={'nav ' + (page === id ? 'active' : '')}
            onClick={() => {
              setPage(id);
              setMobile(false);
            }}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}

      <div className="side-bottom">
        <div className="user-chip">
          <div className="avatar">{user?.full_name?.[0] || 'A'}</div>
          <div>
            <b>{user?.full_name || 'Administrator'}</b>
            <small>{user?.role || 'admin'}</small>
          </div>
        </div>

        <button className="nav" onClick={logout}>
          <LogOut size={18} /> Chiqish
        </button>
      </div>
    </aside>

    <main className="main">
      <header>
        <button className="hamb" onClick={() => setMobile(true)}>
          <Menu />
        </button>
        <div>
          <h2>{nav.find(n => n[0] === page)?.[1]}</h2>
          <p>Universitet dars jadvalini boshqarish tizimi</p>
        </div>
        <div className="header-right">
          <span className="online-dot" /> Tizim faol
        </div>
      </header>

      <div className="content">
{page === 'dashboard' && (
  <Dashboard
    stats={stats}
    setPage={setPage}
    setModal={setModal}
  />
)}
{page === 'schedule' && (
  <Schedule
    rows={rows}
    days={days}
    times={times}
    auto={auto}
    setModal={setModal}
    remove={remove}
  />
)}
{page === 'faculties' && (
  <Faculties
    data={data}
    setModal={setModal}
    remove={remove}
  />
)}
{page === 'departments' && (
  <Departments
    data={data}
    setModal={setModal}
    remove={remove}
  />
)}
{page === 'groups' && (
  <Groups
    data={data}
    setModal={setModal}
    remove={remove}
  />
)}
{page === 'teachers' && (
  <Teachers
    data={data}
    setModal={setModal}
    remove={remove}
  />
)}
{page === 'users' && <UsersPage />}
{page in resources &&
 !['faculties', 'departments', 'groups', 'teachers'].includes(page) &&<div className="panel"><div className="panel-head"><div><h3>{resources[page].title} ro‘yxati</h3><p>Ma’lumotlarni qo‘shish va boshqarish</p></div><button onClick={()=>setModal(true)}><Plus size={16}/> Yangi qo‘shish</button></div><div className="table-wrap"><table><thead><tr>{resources[page].fields.map(f=><th key={f[0]}>{f[1]}</th>)}<th>Amallar</th></tr></thead><tbody>{(Array.isArray(data) ? data : []).map(item=><tr key={item.id}>{resources[page].fields.map(f=><td>{item[f[0]]}</td>)}<td><button className="icon-btn danger" onClick={()=>remove(page,item.id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{!data?.length&&<div className="empty">Hozircha ma’lumot yo‘q. “Yangi qo‘shish” tugmasini bosing.</div>}</div></div>}

{page==='settings'&&<Settings/>}</div></main>
{modal&&<div className="overlay" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h3>{page==='schedule'?'Yangi dars qo‘shish':(resources[page]?.title||'Yangi yozuv')}</h3><button className="icon-btn" onClick={()=>setModal(false)}><X/></button></div>{page==='schedule'?(
<form onSubmit={addLesson} className="form-grid">
  <label>Guruh ID<input name="study_group_id" type="number" required/></label>
  <label>O‘qituvchi ID<input name="teacher_id" type="number" required/></label>
  <label>Fan ID<input name="subject_id" type="number" required/></label>
  <label>Auditoriya ID<input name="room_id" type="number" required/></label>
  <label>Hafta kuni
    <select name="day_of_week">
      {days.map((d,i)=><option value={i}>{d}</option>)}
    </select>
  </label>
  <label>Para
    <select name="slot">
      {[1,2,3,4,5,6].map(n=><option value={n}>{n}-para</option>)}
    </select>
  </label>
  <label>Hafta turi
    <select name="week_type" defaultValue="both">
      <option value="both">Har ikki haftada</option>
      <option value="odd">Toq hafta</option>
      <option value="even">Juft hafta</option>
    </select>
  </label>
  <label>Dars turi
    <select name="lesson_type" defaultValue="Ma’ruza">
      <option value="Ma’ruza">Ma’ruza</option>
      <option value="Amaliy">Amaliy</option>
      <option value="Laboratoriya">Laboratoriya</option>
      <option value="Seminar">Seminar</option>
    </select>
  </label>
  <label>Semestr<input name="semester" defaultValue="2026/2027-1"/></label>
  <button className="wide">Saqlash</button>
</form>
):(
<form onSubmit={saveResource} className="form-grid">
  {resources[page]?.fields.map(([k,label,type])=>(
    <label key={k}>
      {label}
      {k==='shift'?(
        <select name={k} required defaultValue="1">
          <option value="1">1-smena</option>
          <option value="2">2-smena</option>
        </select>
      ):(
        <input name={k} type={type||'text'} required/>
      )}
    </label>
  ))}
  <button className="wide">Saqlash</button>
</form>
)}
</div></div>}
</div>
);
}

createRoot(document.getElementById('root')).render(<App/>);
