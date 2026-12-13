import React, { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Activity, CalendarDays, ClipboardList, Clock3, Download, FileSpreadsheet, Bell, Mail, UserPlus,
  Fingerprint, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, ShieldCheck,
  Users, X, CheckCircle2, AlertCircle, Search, CalendarClock, UserRound, Database,
  BriefcaseBusiness, ChevronDown, ArrowUp, ArrowDown, Pencil, History, ArrowLeftRight, Camera, MapPin
} from 'lucide-react';
import { supabase } from './lib/supabase.js';

const NAV = [
  ['dashboard','Dashboard',LayoutDashboard],
  ['attendance','Absensi',Fingerprint],
  ['calendar','Kalender Kerja',CalendarDays],
  ['schedules','Jadwal Kerja',CalendarDays],
  ['employees','Data Karyawan',Users],
  ['leaves','Izin & Cuti',ClipboardList],
  ['shift-swaps','Tukar Jadwal',ArrowLeftRight],
  ['reports','Rekap Absensi',FileSpreadsheet],
  ['activity','Riwayat Aktivitas',History],
  ['notifications','Notifikasi',Bell],
  ['backup','Cadangan Data',Database],
];
const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const STATUS = ['1','OFF','OP','I','SD','IK','M','T','PS','C','SB','CH','CD'];
const ROLE_LABEL = {admin:'ADMIN',hrd:'HRD',karyawan:'KARYAWAN TOSERBA YOLA',magang:'MAGANG'};
const codeLabel = { '1':'Hadir',OFF:'Off',OP:'Off pengganti',I:'Izin',SD:'Surat dokter',IK:'Izin kawin',M:'Mangkir',T:'Telat',PS:'Pulang sebelum waktunya',C:'Cuti',SB:'Surat biasa',CH:'Cuti hamil',CD:'Cuti dokter/bedrest' };
const dateISO = d => { const x=new Date(d); return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const periodDates = (start,end) => { const dates=[]; const d=new Date(start+'T00:00:00'); const last=new Date(end+'T00:00:00'); while(d<=last){dates.push(new Date(d));d.setDate(d.getDate()+1);} return dates; };
const periodRange = (year, month) => {
  const end = new Date(Number(year), Number(month)-1, 24);
  const start = new Date(Number(year), Number(month)-2, 25);
  return {start:dateISO(start),end:dateISO(end)};
};
const fmtDate = v => new Date(v+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
const toLocalInput = v => v ? new Date(new Date(v).getTime()-new Date(v).getTimezoneOffset()*60000).toISOString().slice(0,16) : '';
const today = () => dateISO(new Date());
const initials = s => (s||'Y').split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();

function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [notice,setNotice]=useState('');
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');setNotice('');const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);setBusy(false);};
  const recover=async()=>{if(!email.trim()){setError('Masukkan email akun terlebih dahulu.');return;}setBusy(true);setError('');setNotice('');const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});if(error)setError(error.message);else setNotice('Jika email terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk dan folder spam.');setBusy(false);};
  return <div className="login-shell"><div className="login-art"><div className="brand-mark">Y</div><div className="eyebrow">PEOPLE • ATTENDANCE • PERFORMANCE</div><h1>Kerja tertib,<br/><em>layanan</em> terbaik.</h1><p>Absensi Digital Toserba YOLA membantu tim bekerja lebih rapi, transparan, dan terukur.</p><div className="login-art-bottom"><span>ABSENSI DIGITAL</span><span>EST. YOLA</span></div></div><div className="login-panel"><div className="mobile-brand"><div className="brand-mark">Y</div><b>TOSERBA YOLA</b></div><div className="login-card"><span className="eyebrow">SELAMAT DATANG KEMBALI</span><h2>Masuk ke akun</h2><p className="muted">Gunakan akun yang sudah diberikan oleh Admin atau HRD.</p><form onSubmit={submit}><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@toserbayola.id" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" required/>{error&&<div className="alert error"><AlertCircle size={16}/>{error}</div>}{notice&&<div className="alert success"><Mail size={16}/>{notice}</div>}<button className="primary wide" disabled={busy}>{busy?'Memeriksa akun...':'Masuk ke aplikasi'}</button></form><button type="button" className="text-button" onClick={recover} disabled={busy}>Lupa password? Kirim tautan pemulihan</button><div className="login-foot"><ShieldCheck size={15}/> Akses aman sesuai hak pengguna</div></div><small>© {new Date().getFullYear()} Toserba YOLA • Sistem Internal</small></div></div>;
}

function PasswordRecoveryPage({onComplete}) {
  const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  const submit=async e=>{e.preventDefault();setError('');if(password.length<8){setError('Password minimal 8 karakter.');return;}if(password!==confirm){setError('Konfirmasi password belum sama.');return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error){setError(error.message);return;}await supabase.auth.signOut();window.history.replaceState({},document.title,window.location.pathname);onComplete();};
  return <div className="login-shell"><div className="login-art"><div className="brand-mark">Y</div><div className="eyebrow">KEAMANAN AKUN</div><h1>Buat password<br/><em>baru.</em></h1><p>Gunakan password pribadi yang kuat dan jangan dibagikan kepada siapa pun.</p></div><div className="login-panel"><div className="login-card"><span className="eyebrow">PEMULIHAN AKUN</span><h2>Atur ulang password</h2><p className="muted">Buat password baru untuk akun Absensi Toserba YOLA.</p><form onSubmit={submit}><label>Password baru</label><input type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required/><label>Ulangi password baru</label><input type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} required/>{error&&<div className="alert error"><AlertCircle size={16}/>{error}</div>}<button className="primary wide" disabled={busy}>{busy?'Menyimpan...':'Simpan password baru'}</button></form><div className="login-foot"><ShieldCheck size={15}/> Tautan pemulihan hanya dapat digunakan sekali</div></div></div></div>;
}

function App() {
  const [session,setSession]=useState(null),[profile,setProfile]=useState(null),[employee,setEmployee]=useState(null);
  const [recoveryMode,setRecoveryMode]=useState(()=>typeof window!=='undefined'&&window.location.hash.includes('type=recovery'));
  const [page,setPage]=useState('dashboard'),[busy,setBusy]=useState(true),[notice,setNotice]=useState(null);
  const [year,setYear]=useState(new Date().getFullYear()),[month,setMonth]=useState(new Date().getMonth()+1);
  const [employees,setEmployees]=useState([]),[employeeAccounts,setEmployeeAccounts]=useState([]),[employeeAccountError,setEmployeeAccountError]=useState(''),[attendance,setAttendance]=useState([]),[todayAttendance,setTodayAttendance]=useState([]),[upcomingSchedules,setUpcomingSchedules]=useState([]),[schedules,setSchedules]=useState([]),[leaves,setLeaves]=useState([]),[historyAttendance,setHistoryAttendance]=useState([]),[historyLeaves,setHistoryLeaves]=useState([]),[auditLogs,setAuditLogs]=useState([]),[auditActors,setAuditActors]=useState({}),[swapRequests,setSwapRequests]=useState([]),[swapColleagues,setSwapColleagues]=useState([]),[notifications,setNotifications]=useState([]),[geofence,setGeofence]=useState(null),[geofenceRadius,setGeofenceRadius]=useState(100),[attendanceAction,setAttendanceAction]=useState(''),[backupBusy,setBackupBusy]=useState(false),[backupPreview,setBackupPreview]=useState(null),[backupComparison,setBackupComparison]=useState(null);
  const [search,setSearch]=useState(''),[mobileNav,setMobileNav]=useState(false);
  const [modal,setModal]=useState(''),[saving,setSaving]=useState(false),[editingEmployee,setEditingEmployee]=useState(null),[invitingEmployee,setInvitingEmployee]=useState(null),[editingAttendance,setEditingAttendance]=useState(null),[editingSchedule,setEditingSchedule]=useState(null),[reviewingLeave,setReviewingLeave]=useState(null),[reviewingSwap,setReviewingSwap]=useState(null);
  const role=profile?.role||'karyawan'; const isHR=['admin','hrd'].includes(role);
  const range=useMemo(()=>periodRange(year,month),[year,month]);
  const flash=(message,type='success')=>{setNotice({message,type});setTimeout(()=>setNotice(null),4000);};
  useEffect(()=>{if(!supabase){setBusy(false);return;}supabase.auth.getSession().then(({data})=>{setSession(data.session);if(!data.session)setBusy(false);});const {data:{subscription}}=supabase.auth.onAuthStateChange((event,s)=>{if(event==='PASSWORD_RECOVERY')setRecoveryMode(true);setSession(s);if(!s){setProfile(null);setEmployee(null);setBusy(false);}});return()=>subscription.unsubscribe();},[]);
  useEffect(()=>{if(session)loadProfile();},[session]);
  useEffect(()=>{if(session&&profile)loadData();},[session,profile,range.start,range.end]);
  useEffect(()=>{if(!session||!profile)return;const refresh=async()=>{const {data}=await supabase.from('notifications').select('*').order('created_at',{ascending:false}).limit(100);if(data)setNotifications(data);};const channel=supabase.channel('notifications-'+session.user.id).on('postgres_changes',{event:'*',schema:'public',table:'notifications',filter:'recipient_user_id=eq.'+session.user.id},payload=>{if(payload.eventType==='INSERT'&&payload.new)setNotifications(rows=>[payload.new,...rows.filter(x=>x.id!==payload.new.id)].slice(0,100));else if(payload.eventType==='UPDATE'&&payload.new)setNotifications(rows=>rows.map(x=>x.id===payload.new.id?payload.new:x));else refresh();}).subscribe();const timer=setInterval(refresh,30000);return()=>{clearInterval(timer);supabase.removeChannel(channel);};},[session,profile]);
  async function loadProfile(){
    setBusy(true);
    const {data,error}=await supabase.from('profiles').select('*,employees(*)').eq('user_id',session.user.id).maybeSingle();
    if(error){
      setProfile(null);setEmployee(null);flash('Profil akun gagal diperiksa: '+error.message,'error');setBusy(false);return;
    }
    if(!data){
      setProfile(null);setEmployee(null);flash('Akun belum memiliki profil akses. Hubungi Admin untuk mengaktifkannya.','error');
      await supabase.auth.signOut();setBusy(false);return;
    }
    const employeeRole=['karyawan','magang'].includes(data.role);
    const employeeUnavailable=employeeRole&&(!data.employees||data.employees.employment_status!=='aktif');
    if(data.is_active!==true||employeeUnavailable){
      setProfile(null);setEmployee(null);
      flash(data.is_active!==true?'Akun sedang dinonaktifkan. Hubungi ADMIN/HRD.':'Status karyawan nonaktif atau data karyawan belum terhubung. Hubungi ADMIN/HRD.','error');
      await supabase.auth.signOut();setBusy(false);return;
    }
    setProfile(data);setEmployee(data.employees||null);setBusy(false);
  }
  async function loadData(){
    const own=profile?.employee_id;
    const historyStart=periodRange(year,month-3).start;
    const todayKey=today();
    const historyLeaveStart=historyStart<todayKey?historyStart:todayKey;
    const historyLeaveEnd=range.end>todayKey?range.end:todayKey;
    const [e,a,s, l,historyA,historyL,todayA,upcomingS,swapsResult,logsResult]=await Promise.all([
      isHR?supabase.from('employees').select('*').order('display_order',{ascending:true}).order('full_name'):supabase.from('employees').select('*').eq('id',own),
      supabase.from('attendance_records').select('*,employees(full_name,position,employment_type,display_order)').gte('work_date',range.start).lte('work_date',range.end).order('work_date'),
      supabase.from('work_schedules').select('*,employees(full_name,display_order)').gte('work_date',range.start).lte('work_date',range.end).order('work_date'),
      supabase.from('leave_requests').select('*,employees(full_name,display_order)').or(`status.eq.pending,and(end_date.gte.${range.start},start_date.lte.${range.end})`).order('start_date'),
      supabase.from('attendance_records').select('*,employees(full_name,position,employment_type,display_order)').gte('work_date',historyStart).lte('work_date',range.end).order('work_date').limit(5000),
      supabase.from('leave_requests').select('*,employees(full_name,display_order)').eq('status','approved').gte('end_date',historyLeaveStart).lte('start_date',historyLeaveEnd).order('start_date').limit(2000),
      supabase.from('attendance_records').select('*,employees(full_name,position,employment_type,display_order)').eq('work_date',todayKey).order('work_date'),
      supabase.from('work_schedules').select('*,employees(full_name,display_order)').gte('work_date',todayKey).lte('work_date',dateISO(new Date(new Date(todayKey+'T00:00:00').getTime()+86400000))).order('work_date'),
      supabase.from('shift_swap_requests').select('*,requester:employees!shift_swap_requests_requester_employee_id_fkey(full_name),target:employees!shift_swap_requests_target_employee_id_fkey(full_name)').order('created_at',{ascending:false}).limit(300),
      isHR?supabase.from('audit_logs').select('*').gte('created_at',range.start+'T00:00:00').lt('created_at',dateISO(new Date(new Date(range.end+'T00:00:00').getTime()+86400000))+'T00:00:00').order('created_at',{ascending:false}).limit(1000):Promise.resolve({data:[]})
    ]);
    if(e.data)setEmployees(e.data);
    if(isHR){const {data:accountData,error:accountError}=await supabase.functions.invoke('manage-employee-account',{body:{action:'list_status'}});if(!accountError&&!accountData?.error){setEmployeeAccounts(accountData?.accounts||[]);setEmployeeAccountError('');}else{const {data:legacyRows,error:legacyError}=await supabase.from('profiles').select('user_id,employee_id,full_name,role,is_active').not('employee_id','is',null);if(legacyError){setEmployeeAccounts([]);setEmployeeAccountError(accountData?.error||accountError?.message||legacyError.message);}else{setEmployeeAccounts(legacyRows||[]);setEmployeeAccountError('');}}}
    if(a.data)setAttendance(a.data);if(todayA.data)setTodayAttendance(todayA.data);if(upcomingS.data)setUpcomingSchedules(upcomingS.data);if(s.data)setSchedules(s.data);if(l.data)setLeaves(l.data);if(historyA.data)setHistoryAttendance(historyA.data);if(historyL.data)setHistoryLeaves(historyL.data);if(swapsResult.data)setSwapRequests(swapsResult.data);const {data:colleagues,error:colleagueError}=await supabase.rpc('get_shift_swap_colleagues');if(!colleagueError)setSwapColleagues(colleagues||[]);
    const {data:notificationRows,error:notificationError}=await supabase.from('notifications').select('*').order('created_at',{ascending:false}).limit(100);if(!notificationError)setNotifications(notificationRows||[]); const {data:geofenceRows,error:geofenceError}=await supabase.rpc('get_attendance_geofence');if(!geofenceError){const g=Array.isArray(geofenceRows)?geofenceRows[0]:geofenceRows;if(g){setGeofence(g);setGeofenceRadius(g.radius_m||100);}}
    if(isHR){const logs=logsResult.data||[];setAuditLogs(logs);const ids=[...new Set(logs.map(x=>x.actor_user_id).filter(Boolean))];if(ids.length){const {data:actors}=await supabase.from('profiles').select('user_id,full_name').in('user_id',ids);setAuditActors(Object.fromEntries((actors||[]).map(x=>[x.user_id,x.full_name])));}else setAuditActors({});}
  }
  async function exportSystemBackup(){
  if(role!=='admin'){flash('Cadangan data hanya dapat dibuat oleh ADMIN.','error');return;}
  const tables=['employees','profiles','shift_codes','attendance_codes','attendance_records','work_schedules','leave_requests','shift_swap_requests','notifications','audit_logs','attendance_geofence'];
  setBackupBusy(true);
  try{
    const data={};
    for(const table of tables){
      const rows=[];let offset=0;
      while(true){const {data:batch,error}=await supabase.from(table).select('*').range(offset,offset+999);if(error)throw new Error(table+': '+error.message);rows.push(...(batch||[]));if(!batch||batch.length<1000)break;offset+=1000;}
      data[table]=rows;
    }
    const backup={application:'Absensi Digital Toserba YOLA',format_version:2,created_at:new Date().toISOString(),note:'Cadangan seluruh tabel aplikasi termasuk kode referensi shift dan absensi. File foto absensi berada di private storage dan tidak disertakan dalam JSON ini.',tables:data};
    const canonical=JSON.stringify(backup);const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical));
    backup.integrity={algorithm:'SHA-256',value:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')};
    const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='Backup-Absensi-YOLA-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
    flash('Cadangan data berhasil dibuat. Simpan file di tempat aman.');
  }catch(error){flash(error?.message||'Cadangan data gagal dibuat.','error');}
  finally{setBackupBusy(false);}
}
async function validateSystemBackup(file){
  if(role!=='admin'){flash('Validasi cadangan hanya dapat dilakukan ADMIN.','error');return;}
  setBackupBusy(true);setBackupPreview(null);
  try{
    if(!file||file.size>100*1024*1024)throw new Error('Pilih file JSON maksimal 100 MB.');
    const parsed=JSON.parse(await file.text());
    const legacyExpected=['employees','profiles','attendance_records','work_schedules','leave_requests','shift_swap_requests','notifications','audit_logs','attendance_geofence'];
    const expected=['employees','profiles','shift_codes','attendance_codes','attendance_records','work_schedules','leave_requests','shift_swap_requests','notifications','audit_logs','attendance_geofence'];
    if(parsed?.application!=='Absensi Digital Toserba YOLA'||![1,2].includes(parsed?.format_version)||!parsed.tables||typeof parsed.tables!=='object')throw new Error('File bukan cadangan resmi Absensi Digital Toserba YOLA versi yang didukung.');
    const required=parsed.format_version===1?legacyExpected:expected;
    const actual=Object.keys(parsed.tables);
    if(required.some(t=>!Array.isArray(parsed.tables[t]))||actual.some(t=>!required.includes(t)))throw new Error('Struktur tabel cadangan tidak lengkap atau memuat tabel yang tidak dikenal.');
    if(!parsed.integrity||parsed.integrity.algorithm!=='SHA-256'||typeof parsed.integrity.value!=='string')throw new Error('File belum memiliki tanda integritas SHA-256. Buat cadangan baru dari aplikasi.');
    const core={application:parsed.application,format_version:parsed.format_version,created_at:parsed.created_at,note:parsed.note,tables:parsed.tables};
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(core)));
    const actualHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    if(actualHash!==parsed.integrity.value)throw new Error('Pemeriksaan integritas gagal. Isi file berubah atau rusak.');
    const rows=parsed.tables, issues=[];
    const keySets={};
    const rowTables=required.filter(table=>table!=='attendance_geofence');
    rowTables.forEach(table=>rows[table].forEach((row,index)=>{
      if(!row||typeof row!=='object'||Array.isArray(row))issues.push(table+' · baris '+(index+1)+' bukan objek data yang valid.');
    }));
    const checkEnum=(table,field,allowed,optional=false)=>rows[table].forEach((row,index)=>{
      const value=row?.[field];
      if((value===null||value===undefined||value==='')&&optional)return;
      if(!allowed.includes(value))issues.push(table+' · baris '+(index+1)+' '+field+' tidak sesuai pilihan yang diizinkan.');
    });
    const checkDate=(table,field)=>rows[table].forEach((row,index)=>{
      const value=row?.[field];
      if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(Date.parse(value+'T00:00:00Z'))||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value)issues.push(table+' · baris '+(index+1)+' '+field+' bukan tanggal kalender yang valid.');
    });
    const checkNonNegative=(table,field)=>rows[table].forEach((row,index)=>{
      const value=row?.[field];
      if(!Number.isInteger(value)||value<0)issues.push(table+' · baris '+(index+1)+' '+field+' harus bilangan bulat nol atau lebih.');
    });
    checkEnum('employees','employment_type',['karyawan','magang']);
    checkEnum('employees','employment_status',['aktif','nonaktif']);
    checkEnum('profiles','role',['admin','hrd','karyawan','magang']);
    checkEnum('attendance_records','source',['self','hrd','admin']);
    checkEnum('leave_requests','status',['pending','approved','rejected']);
    checkEnum('shift_swap_requests','status',['pending','awaiting_hr','approved','rejected']);
    checkDate('work_schedules','work_date');
    checkDate('attendance_records','work_date');
    checkDate('leave_requests','start_date');
    checkDate('leave_requests','end_date');
    checkDate('shift_swap_requests','work_date');
    rows.leave_requests.forEach((row,index)=>{if(typeof row?.start_date==='string'&&typeof row?.end_date==='string'&&row.start_date>row.end_date)issues.push('leave_requests · baris '+(index+1)+' tanggal selesai lebih awal dari tanggal mulai.');});
    ['late_minutes','early_leave_minutes'].forEach(field=>checkNonNegative('attendance_records',field));
    const employeeCodes=new Set();
    rows.employees.forEach((row,index)=>{const code=row?.employee_code;if(code!==null&&code!==undefined&&code!==''){if(employeeCodes.has(code))issues.push('employees · employee_code duplikat: '+code);employeeCodes.add(code);}});
    const linkedEmployees=new Set();
    rows.profiles.forEach((row,index)=>{const employeeId=row?.employee_id;if(employeeId){if(linkedEmployees.has(employeeId))issues.push('profiles · employee_id terhubung ke lebih dari satu akun pada baris '+(index+1)+'.');linkedEmployees.add(employeeId);}});
    rows.attendance_geofence.forEach((row,index)=>{if(row?.id!==true)issues.push('attendance_geofence · baris '+(index+1)+' memiliki ID konfigurasi yang tidak valid.');if(!Number.isInteger(row?.radius_m)||row.radius_m<25||row.radius_m>500)issues.push('attendance_geofence · baris '+(index+1)+' radius harus 25–500 meter.');});
    const checkUnique=(table,key)=>{const seen=new Set();for(const [index,row] of rows[table].entries()){const value=row?.[key];if(value===undefined||value===null||value===''){issues.push(table+' · baris '+(index+1)+' tidak memiliki '+key);continue;}if(seen.has(value))issues.push(table+' · duplikat '+key+': '+value);seen.add(value);}keySets[table]=seen;};
    [['employees','id'],['profiles','user_id'],...(parsed.format_version>=2?[['shift_codes','code'],['attendance_codes','code']]:[]),['attendance_records','id'],['work_schedules','id'],['leave_requests','id'],['shift_swap_requests','id'],['notifications','id'],['audit_logs','id']].forEach(([table,key])=>checkUnique(table,key));
    const employeeIds=keySets.employees||new Set(), profileIds=keySets.profiles||new Set();
    const checkRef=(table,field,allowed,optional=false)=>rows[table].forEach((row,index)=>{const value=row?.[field];if((value===null||value===undefined||value==='')&&optional)return;if(!allowed.has(value))issues.push(table+' · baris '+(index+1)+' '+field+' tidak ditemukan pada cadangan terkait.');});
    ['attendance_records','work_schedules','leave_requests'].forEach(table=>checkRef(table,'employee_id',employeeIds));
    if(parsed.format_version>=2){const shiftIds=keySets.shift_codes||new Set(),attendanceIds=keySets.attendance_codes||new Set();checkRef('work_schedules','shift_code',shiftIds);checkRef('attendance_records','attendance_code',attendanceIds);checkRef('leave_requests','attendance_code',attendanceIds);}
    rows.profiles.forEach((row,index)=>{if(row.employee_id&&!employeeIds.has(row.employee_id))issues.push('profiles · baris '+(index+1)+' employee_id tidak ditemukan pada employees.');});
    ['requester_employee_id','target_employee_id'].forEach(field=>checkRef('shift_swap_requests',field,employeeIds));
    const profileRefs=[['attendance_records','created_by'],['attendance_records','updated_by'],['work_schedules','created_by'],['leave_requests','reviewed_by'],['shift_swap_requests','reviewed_by'],['notifications','recipient_user_id'],['audit_logs','actor_user_id'],['attendance_geofence','updated_by']];
    profileRefs.forEach(([table,field])=>checkRef(table,field,profileIds,true));
    const checkPairUnique=(table,fields)=>{const seen=new Set();rows[table].forEach((row,index)=>{const key=fields.map(field=>row?.[field]??'').join('|');if(seen.has(key))issues.push(table+' · kombinasi '+fields.join('/')+' duplikat pada baris '+(index+1)+'.');seen.add(key);});};
    checkPairUnique('attendance_records',['employee_id','work_date']);
    checkPairUnique('work_schedules',['employee_id','work_date']);
    if(issues.length)throw new Error('Validasi hubungan data menemukan '+issues.length+' masalah. Contoh: '+issues.slice(0,5).join(' | '));
    const counts=Object.fromEntries(required.map(t=>[t,rows[t].length]));
    setBackupPreview({fileName:file.name,createdAt:parsed.created_at,counts,total:Object.values(counts).reduce((a,b)=>a+b,0),integrity:'valid'});
    flash('File cadangan valid. Ini baru pemeriksaan, belum memulihkan data.');
  }catch(error){flash(error?.message||'File cadangan tidak dapat divalidasi.','error');}
  finally{setBackupBusy(false);}
}
async function compareSystemBackup(file){
  if(role!=='admin'){flash('Analisis cadangan hanya dapat dilakukan ADMIN.','error');return;}
  setBackupBusy(true);setBackupComparison(null);
  try{
    if(!file||file.size>100*1024*1024)throw new Error('Pilih file JSON maksimal 100 MB.');
    const parsed=JSON.parse(await file.text());
    const legacyExpected=['employees','profiles','attendance_records','work_schedules','leave_requests','shift_swap_requests','notifications','audit_logs','attendance_geofence'];
    const expected=['employees','profiles','shift_codes','attendance_codes','attendance_records','work_schedules','leave_requests','shift_swap_requests','notifications','audit_logs','attendance_geofence'];
    if(parsed?.application!=='Absensi Digital Toserba YOLA'||![1,2].includes(parsed?.format_version)||!parsed.tables||typeof parsed.tables!=='object'||Array.isArray(parsed.tables))throw new Error('Struktur cadangan tidak sesuai.');
    const required=parsed.format_version===1?legacyExpected:expected;
    if(required.some(t=>!Array.isArray(parsed.tables[t]))||Object.keys(parsed.tables).some(t=>!required.includes(t)))throw new Error('Struktur cadangan tidak sesuai.');
    if(parsed?.integrity?.algorithm!=='SHA-256'||typeof parsed.integrity.value!=='string')throw new Error('Tanda integritas tidak tersedia. Buat cadangan baru.');
    const core={application:parsed.application,format_version:parsed.format_version,created_at:parsed.created_at,note:parsed.note,tables:parsed.tables};
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(core)));
    const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==parsed.integrity.value)throw new Error('Integritas file gagal. Analisis dibatalkan.');
    // Apply the same database-level safeguards before comparing any rows.
    const rows=parsed.tables, issues=[];
    const enumCheck=(table,field,allowed)=>rows[table].forEach((row,index)=>{if(!allowed.includes(row?.[field]))issues.push(table+' · baris '+(index+1)+' '+field+' tidak valid.');});
    const dateCheck=(table,field)=>rows[table].forEach((row,index)=>{const value=row?.[field];if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(Date.parse(value+'T00:00:00Z'))||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value)issues.push(table+' · baris '+(index+1)+' '+field+' bukan tanggal kalender yang valid.');});
    enumCheck('employees','employment_type',['karyawan','magang']);
    enumCheck('employees','employment_status',['aktif','nonaktif']);
    enumCheck('profiles','role',['admin','hrd','karyawan','magang']);
    enumCheck('attendance_records','source',['self','hrd','admin']);
    enumCheck('attendance_records','attendance_code',STATUS);
    enumCheck('leave_requests','attendance_code',['I','SD','IK','C','SB','CH','CD']);
    enumCheck('leave_requests','status',['pending','approved','rejected']);
    enumCheck('shift_swap_requests','status',['pending','awaiting_hr','approved','rejected']);
    dateCheck('work_schedules','work_date');
    dateCheck('attendance_records','work_date');
    dateCheck('leave_requests','start_date');dateCheck('leave_requests','end_date');
    dateCheck('shift_swap_requests','work_date');
    rows.leave_requests.forEach((row,index)=>{if(row?.start_date>row?.end_date)issues.push('leave_requests · baris '+(index+1)+' rentang tanggal terbalik.');});
    rows.attendance_records.forEach((row,index)=>{if(!Number.isInteger(row?.late_minutes)||row.late_minutes<0||!Number.isInteger(row?.early_leave_minutes)||row.early_leave_minutes<0)issues.push('attendance_records · baris '+(index+1)+' durasi keterlambatan/pulang tidak valid.');});
    if(rows.attendance_geofence.length>1)issues.push('attendance_geofence hanya boleh memiliki satu konfigurasi.');
    rows.attendance_geofence.forEach((row,index)=>{if(row?.id!==true||!Number.isInteger(row?.radius_m)||row.radius_m<25||row.radius_m>500)issues.push('attendance_geofence · baris '+(index+1)+' konfigurasi tidak valid.');});
    const ids=table=>new Set(rows[table].map(row=>String(row?.[table==='employees'?'id':table==='profiles'?'user_id':table==='shift_codes'||table==='attendance_codes'?'code':'id'])));
    const employeeIds=ids('employees'),userIds=ids('profiles'),shiftIds=parsed.format_version>=2?ids('shift_codes'):null,attendanceIds=parsed.format_version>=2?ids('attendance_codes'):null;
    const refCheck=(table,field,set,optional=false)=>rows[table].forEach((row,index)=>{const value=row?.[field];if((value===null||value===undefined||value==='')&&optional)return;if(!set.has(String(value)))issues.push(table+' · baris '+(index+1)+' '+field+' tidak memiliki relasi pada cadangan.');});
    refCheck('profiles','employee_id',employeeIds,true);
    ['attendance_records','work_schedules','leave_requests'].forEach(table=>refCheck(table,'employee_id',employeeIds));
    if(parsed.format_version>=2){refCheck('work_schedules','shift_code',shiftIds);refCheck('attendance_records','attendance_code',attendanceIds);refCheck('leave_requests','attendance_code',attendanceIds);}
    refCheck('shift_swap_requests','requester_employee_id',employeeIds);refCheck('shift_swap_requests','target_employee_id',employeeIds);
    [['attendance_records','created_by'],['attendance_records','updated_by'],['work_schedules','created_by'],['leave_requests','reviewed_by'],['shift_swap_requests','reviewed_by'],['notifications','recipient_user_id'],['audit_logs','actor_user_id'],['attendance_geofence','updated_by']].forEach(([table,field])=>refCheck(table,field,userIds,true));
    if(issues.length)throw new Error('Validasi sebelum perbandingan menemukan '+issues.length+' masalah. Contoh: '+issues.slice(0,5).join(' | '));
    const keys={employees:'id',profiles:'user_id',shift_codes:'code',attendance_codes:'code',attendance_records:'id',work_schedules:'id',leave_requests:'id',shift_swap_requests:'id',notifications:'id',audit_logs:'id',attendance_geofence:'id'};
    const stable=value=>{
      if(Array.isArray(value))return '['+value.map(stable).join(',')+']';
      if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+stable(value[key])).join(',')+'}';
      return JSON.stringify(value);
    };
    const summary={};
    for(const table of required){
      const backupRows=parsed.tables[table],key=keys[table],backupMap=new Map();
      for(const [index,row] of backupRows.entries()){
        if(!row||typeof row!=='object'||Array.isArray(row))throw new Error(table+' · baris '+(index+1)+' bukan objek data yang valid.');
        const value=row[key];
        if(value===undefined||value===null||value==='')throw new Error(table+' · baris '+(index+1)+' tidak memiliki kunci '+key+'.');
        const id=String(value);
        if(backupMap.has(id))throw new Error(table+' · ditemukan kunci duplikat '+key+': '+id+'. Analisis dibatalkan.');
        backupMap.set(id,row);
      }
      const current=[];let offset=0;
      while(true){
        const {data,error}=await supabase.from(table).select('*').range(offset,offset+999);
        if(error)throw new Error('Tidak dapat membaca '+table+': '+error.message);
        current.push(...(data||[]));
        if(!data||data.length<1000)break;
        offset+=1000;
      }
      const currentMap=new Map();
      for(const row of current){
        const id=String(row?.[key]);
        if(id==='undefined'||id==='null'||id==='')throw new Error('Data aktif '+table+' memiliki baris tanpa kunci '+key+'.');
        if(currentMap.has(id))throw new Error('Data aktif '+table+' memiliki kunci duplikat '+key+': '+id+'. Perbandingan dihentikan agar hasil tidak menyesatkan.');
        currentMap.set(id,row);
      }
      let onlyInBackup=0,changed=0,same=0;
      for(const [id,row] of backupMap){
        if(!currentMap.has(id)){onlyInBackup++;continue;}
        const existing=currentMap.get(id);currentMap.delete(id);
        if(stable(row)!==stable(existing))changed++;else same++;
      }
      summary[table]={backup:backupRows.length,current:current.length,newRows:onlyInBackup,onlyInBackup,changedRows:changed,sameRows:same,onlyInCurrent:currentMap.size};
    }
    setBackupComparison({fileName:file.name,createdAt:parsed.created_at,tables:summary,generatedAt:new Date().toISOString()});
    flash('Analisis selesai. Tidak ada data yang diubah.');
  }catch(error){flash(error?.message||'Analisis cadangan gagal.','error');}
  finally{setBackupBusy(false);}
}
async function viewAttendanceEvidence(path){if(!path){flash('Bukti foto belum tersedia untuk catatan ini.','error');return;}const popup=window.open('about:blank','_blank');if(!popup){flash('Izinkan pop-up browser untuk membuka bukti foto.','error');return;}const {data,error}=await supabase.storage.from('attendance-evidence').createSignedUrl(path,60);if(error||!data?.signedUrl){popup.close();flash(error?.message||'Foto tidak dapat dibuka.','error');return;}popup.location.href=data.signedUrl;}
  async function markNotificationRead(item){if(!item||item.is_read)return;const {error}=await supabase.from('notifications').update({is_read:true}).eq('id',item.id);if(error)flash('Notifikasi belum bisa ditandai dibaca: '+error.message,'error');else setNotifications(rows=>rows.map(x=>x.id===item.id?{...x,is_read:true}:x));}
  async function markAllNotificationsRead(){const ids=notifications.filter(x=>!x.is_read).map(x=>x.id);if(!ids.length)return;const {error}=await supabase.from('notifications').update({is_read:true}).in('id',ids);if(error)flash(error.message,'error');else setNotifications(rows=>rows.map(x=>({...x,is_read:true})));}
  async function signOut(){await supabase.auth.signOut();setSession(null);}
  async function punch(action,file){
  if(!['check_in','check_out'].includes(action)){flash('Jenis absensi tidak valid.','error');return;}
  if(!employee?.id||!session?.user?.id){flash('Profil karyawan belum siap. Silakan masuk ulang.','error');return;}
  if(!file){flash('Foto bukti absensi wajib dipilih.','error');return;}
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>6*1024*1024){flash('Foto harus JPG, PNG, atau WEBP dengan ukuran maksimal 6 MB.','error');return;}
  if(!navigator.geolocation){flash('Browser tidak mendukung GPS.','error');return;}
  setSaving(true);
  let uploadedPath=null;
  try{
    const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:15000,maximumAge:0}));
    const latitude=position.coords.latitude,longitude=position.coords.longitude;
    if(!geofence?.is_configured)throw new Error('Lokasi toko belum diatur ADMIN/HRD.');
    const rad=v=>v*Math.PI/180,dLat=rad(latitude-geofence.latitude),dLon=rad(longitude-geofence.longitude);
    const a=Math.sin(dLat/2)**2+Math.cos(rad(geofence.latitude))*Math.cos(rad(latitude))*Math.sin(dLon/2)**2;
    const distance=6371000*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
    if(distance>geofence.radius_m)throw new Error('Anda berada di luar area toko (sekitar '+Math.round(distance)+' meter). Batas '+geofence.radius_m+' meter.');
    const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
    const path=session.user.id+'/'+employee.id+'/'+today()+'/'+action+'-'+Date.now()+'.'+ext;
    const {error:uploadError}=await supabase.storage.from('attendance-evidence').upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError)throw uploadError;
    uploadedPath=path;
    const {error}=await supabase.rpc('record_my_attendance',{p_action:action,p_latitude:latitude,p_longitude:longitude,p_photo_path:path});
    if(error)throw error;
    uploadedPath=null;
    flash(action==='check_in'?'Absen masuk berhasil, foto dan lokasi tersimpan.':'Absen pulang berhasil, foto dan lokasi tersimpan.');
    setModal('');setAttendanceAction('');await loadData();
  }catch(error){
    if(uploadedPath){const {error:cleanupError}=await supabase.storage.from('attendance-evidence').remove([uploadedPath]);if(cleanupError)console.warn('Foto absensi gagal dibersihkan setelah transaksi ditolak:',cleanupError.message);}
    const message=error?.code===1?'Izin lokasi ditolak. Aktifkan akses lokasi browser lalu coba lagi.':error?.code===2?'Lokasi GPS belum tersedia. Coba aktifkan GPS dan ulangi.':error?.code===3?'Pengambilan lokasi terlalu lama. Coba lagi.':error?.message||'Absensi gagal diproses.';
    flash(message,'error');
  }finally{setSaving(false);}
}
async function saveGeofence(){
  if(!navigator.geolocation){flash('Browser tidak mendukung GPS.','error');return;}
  setSaving(true);
  try{
    const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:15000,maximumAge:0}));
    const {data,error}=await supabase.rpc('set_attendance_geofence',{p_latitude:position.coords.latitude,p_longitude:position.coords.longitude,p_radius_m:Number(geofenceRadius)||100});
    if(error)throw error;
    const saved=Array.isArray(data)?data[0]:data;
    if(saved)setGeofence(saved);else{const {data:rows}=await supabase.rpc('get_attendance_geofence');setGeofence(Array.isArray(rows)?rows[0]:rows);}
    flash('Titik lokasi toko tersimpan dengan radius '+(Number(geofenceRadius)||100)+' meter.');
  }catch(error){
    const message=error?.code===1?'Izin lokasi ditolak. Aktifkan akses lokasi browser.':error?.code===2?'GPS belum tersedia. Coba lagi di area toko.':error?.code===3?'Pengambilan lokasi terlalu lama. Coba lagi.':error?.message||'Titik lokasi gagal disimpan.';
    flash(message,'error');
  }finally{setSaving(false);}
}
  async function saveEmployee(form,employeeId){
    setSaving(true);
    const payload={full_name:form.full_name.trim(),employee_code:form.employee_code||null,position:form.position||null,employment_type:form.employment_type,employment_status:form.employment_status||'aktif',join_date:form.join_date||null,phone:form.phone||null};
    let before=null,result;
    if(employeeId){const old=await supabase.from('employees').select('*').eq('id',employeeId).maybeSingle();before=old.data;result=await supabase.from('employees').update(payload).eq('id',employeeId).select('*').maybeSingle();}
    else{const nextOrder=(employees.reduce((m,x)=>Math.max(m,Number(x.display_order)||0),0)+1);result=await supabase.from('employees').insert({...payload,display_order:nextOrder}).select('*').single();}
    if(result.error||!result.data){setSaving(false);flash(result.error?.message||'Data karyawan tidak berhasil disimpan.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:employeeId?'UPDATE_EMPLOYEE':'CREATE_EMPLOYEE',table_name:'employees',record_id:result.data.id,before_data:before,after_data:result.data});
    setSaving(false);setModal('');setEditingEmployee(null);await loadData();
    if(auditError)flash('Data karyawan tersimpan, tetapi riwayat aktivitas gagal dicatat: '+auditError.message,'error');else flash(employeeId?'Data karyawan berhasil diperbarui.':'Data karyawan berhasil ditambahkan.');
  }
  async function inviteEmployeeAccount(form, employeeItem){
    if(!isHR||!employeeItem?.id){flash('Akses pengelolaan akun tidak tersedia.','error');return;}
    setSaving(true);
    try{
      const {data,error}=await supabase.functions.invoke('manage-employee-account',{
        body:{employeeId:employeeItem.id,email:String(form.email||'').trim().toLowerCase(),role:form.role||'karyawan'}
      });
      if(error){
        let detail=error.message||'Permintaan undangan gagal.';
        try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch{}
        throw new Error(detail);
      }
      if(data?.error)throw new Error(data.error);
      setInvitingEmployee(null);
      await loadData();
      flash(data?.auditWarning||data?.message||'Undangan akun berhasil dikirim.',data?.auditWarning?'error':'success');
    }catch(error){
      flash(error?.message||'Undangan akun gagal dibuat. Pastikan fungsi server dan email Auth sudah dikonfigurasi.','error');
    }finally{setSaving(false);}
  }

  async function sendEmployeePasswordRecovery(account){
    if(!isHR||!account?.user_id)return;
    if(!window.confirm('Kirim email pemulihan password ke akun '+(account.full_name||'karyawan')+'?'))return;
    setSaving(true);
    try{
      const {data,error}=await supabase.functions.invoke('manage-employee-account',{body:{action:'send_recovery',userId:account.user_id}});
      if(error){let detail=error.message||'Permintaan pemulihan password gagal.';try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch{}throw new Error(detail);}
      if(data?.error)throw new Error(data.error);
      flash(data?.auditWarning||data?.message||'Email pemulihan diminta.',data?.auditWarning?'error':'success');
    }catch(error){flash(error?.message||'Email pemulihan gagal dikirim.','error');}
    finally{setSaving(false);}
  }

  async function setEmployeeAccountStatus(account, active){
    if(!isHR||!account?.user_id)return;
    const actionText=active?'mengaktifkan kembali':'menonaktifkan';
    if(!window.confirm('Yakin '+actionText+' akun '+(account.full_name||'karyawan')+'?'))return;
    setSaving(true);
    try{
      const {data,error}=await supabase.functions.invoke('manage-employee-account',{body:{action:'set_active',userId:account.user_id,active}});
      if(error){
        let detail=error.message||'Perubahan status akun gagal.';
        try{const body=await error.context?.json();if(body?.error)detail=body.error;}catch{}
        throw new Error(detail);
      }
      if(data?.error)throw new Error(data.error);
      await loadData();
      flash(data?.auditWarning||data?.message||(active?'Akun berhasil diaktifkan.':'Akun berhasil dinonaktifkan.'),data?.auditWarning?'error':'success');
    }catch(error){flash(error?.message||'Status akun gagal diubah.','error');}
    finally{setSaving(false);}
  }

  async function moveEmployee(employeeId,direction){const ordered=[...employees].sort((a,b)=>(Number(a.display_order)||9999)-(Number(b.display_order)||9999));const index=ordered.findIndex(x=>x.id===employeeId);const target=index+direction;if(index<0||target<0||target>=ordered.length)return;const first=ordered[index],second=ordered[target];const {error:e1}=await supabase.from('employees').update({display_order:second.display_order}).eq('id',first.id);if(e1){flash(e1.message,'error');return;}const {error:e2}=await supabase.from('employees').update({display_order:first.display_order}).eq('id',second.id);if(e2){flash(e2.message,'error');return;}flash('Urutan karyawan diperbarui.');loadData();}
  async function saveSchedule(form,scheduleId){
    if(!form.employee_id||!form.work_date||!form.shift_code){flash('Karyawan, tanggal, dan kode shift wajib diisi.','error');return;}
    setSaving(true);
    const payload={employee_id:form.employee_id,work_date:form.work_date,shift_code:form.shift_code,note:form.note||null,updated_at:new Date().toISOString()};
    let before=null,result;
    if(scheduleId){const old=await supabase.from('work_schedules').select('*').eq('id',scheduleId).maybeSingle();before=old.data;result=await supabase.from('work_schedules').update(payload).eq('id',scheduleId).select('*').maybeSingle();}
    else{result=await supabase.from('work_schedules').upsert({...payload,created_by:session.user.id},{onConflict:'employee_id,work_date'}).select('*').maybeSingle();}
    if(result.error||!result.data){setSaving(false);flash(result.error?.message||'Jadwal tidak ditemukan atau gagal disimpan.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:scheduleId?'UPDATE_SCHEDULE':'CREATE_SCHEDULE',table_name:'work_schedules',record_id:result.data.id,before_data:before,after_data:result.data});
    setSaving(false);setModal('');setEditingSchedule(null);await loadData();
    if(auditError)flash('Jadwal tersimpan, tetapi riwayat aktivitas gagal dicatat: '+auditError.message,'error');else flash(scheduleId?'Jadwal berhasil diperbarui.':'Jadwal berhasil disimpan.');
  }
  async function deleteSchedule(item){
    if(!item?.id||!window.confirm('Hapus jadwal '+(item.employees?.full_name||'karyawan')+' pada '+fmtDate(item.work_date)+'?'))return;
    setSaving(true);
    const {data:removed,error}=await supabase.from('work_schedules').delete().eq('id',item.id).select('*').maybeSingle();
    if(error||!removed){setSaving(false);flash(error?.message||'Jadwal tidak ditemukan atau tidak dapat dihapus.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:'DELETE_SCHEDULE',table_name:'work_schedules',record_id:item.id,before_data:removed,after_data:null});
    setSaving(false);await loadData();
    if(auditError)flash('Jadwal terhapus, tetapi riwayat aktivitas gagal dicatat: '+auditError.message,'error');else flash('Jadwal berhasil dihapus.');
  }
  async function saveBulkSchedule(form,selectedIds){
    if(!selectedIds.length){flash('Pilih minimal satu karyawan.','error');return;}
    if(form.end_date<form.start_date){flash('Tanggal selesai tidak boleh sebelum tanggal mulai.','error');return;}
    const allowed=['P','S','MID','OFF','OPG'];
    const employeeOffsets=form.employee_offsets||{};
    const employeePatterns=form.employee_patterns||{};
    const pattern=form.schedule_mode==='rotating'?String(form.shift_pattern||'').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean):[form.shift_code];
    const cycleOffset=Math.max(0,Math.min(pattern.length-1,Number(form.cycle_offset)||0));
    if(!pattern.length||pattern.some(x=>!allowed.includes(x))){flash('Pola hanya boleh berisi P, S, MID, OFF, atau OPG, dipisahkan koma.','error');return;}
    if(form.schedule_mode==='rotating'&&selectedIds.some(id=>{const raw=String(employeePatterns[id]??'').trim();if(!raw)return false;const parts=raw.split(',').map(x=>x.trim().toUpperCase()).filter(Boolean);return !parts.length||parts.some(x=>!allowed.includes(x));})){flash('Pola khusus karyawan hanya boleh berisi P, S, MID, OFF, atau OPG.','error');return;}
    const rows=[];const d=new Date(form.start_date+'T00:00:00');const end=new Date(form.end_date+'T00:00:00');let cycleIndex=0;
    while(d<=end){
      if(form.weekdays.includes(String(d.getDay()))){
        const work_date=dateISO(d);
        selectedIds.forEach(employee_id=>{
          const ownPattern=form.schedule_mode==='rotating'&&String(employeePatterns[employee_id]||'').trim()?String(employeePatterns[employee_id]).split(',').map(x=>x.trim().toUpperCase()).filter(Boolean):pattern;
          const offset=form.schedule_mode==='rotating'?Math.max(0,Math.min(ownPattern.length-1,Number(employeeOffsets[employee_id]??cycleOffset)||0)):0;
          const shift_code=ownPattern[(cycleIndex+offset)%ownPattern.length];
          rows.push({employee_id,work_date,shift_code,note:form.note||null,created_by:session.user.id});
        });
        cycleIndex++;
      }
      d.setDate(d.getDate()+1);
    }
    if(!rows.length){flash('Tidak ada tanggal yang cocok dengan hari pilihan.','error');return;}
    setSaving(true);let error=null;
    for(let i=0;i<rows.length;i+=500){const result=await supabase.from('work_schedules').upsert(rows.slice(i,i+500),{onConflict:'employee_id,work_date'});if(result.error){error=result.error;break;}}
    setSaving(false);if(error)flash(error.message,'error');else{flash(rows.length+' jadwal berhasil disimpan untuk '+selectedIds.length+' karyawan.');setModal('');loadData();}
  }
  async function saveAttendanceCorrection(form,original){
    if(!original?.id){flash('Catatan absensi tidak ditemukan.','error');return;}
    if(!String(form.reason||'').trim()){flash('Alasan koreksi wajib diisi.','error');return;}
    const late=Math.max(0,Number(form.late_minutes)||0),early=Math.max(0,Number(form.early_leave_minutes)||0);
    if(form.check_in_at&&form.check_out_at&&new Date(form.check_out_at)<new Date(form.check_in_at)){flash('Jam pulang tidak boleh lebih awal dari jam masuk.','error');return;}
    if(!STATUS.includes(form.attendance_code)){flash('Kode absensi tidak dikenal.','error');return;}
    const payload={attendance_code:form.attendance_code,check_in_at:form.check_in_at?new Date(form.check_in_at).toISOString():null,check_out_at:form.check_out_at?new Date(form.check_out_at).toISOString():null,late_minutes:late,early_leave_minutes:early,note:form.note?.trim()||null,source:role==='admin'?'admin':'hrd',updated_by:session.user.id,updated_at:new Date().toISOString()};
    setSaving(true);
    const {data:updated,error}=await supabase.from('attendance_records').update(payload).eq('id',original.id).select('*').maybeSingle();
    if(error||!updated){setSaving(false);flash(error?.message||'Catatan tidak ditemukan atau tidak memiliki akses untuk mengubahnya.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:'CORRECT_ATTENDANCE',table_name:'attendance_records',record_id:original.id,before_data:original,after_data:{...updated,correction_reason:String(form.reason).trim()}});
    setSaving(false);setModal('');setEditingAttendance(null);await loadData();
    if(auditError)flash('Absensi sudah diperbarui, tetapi pencatatan riwayat koreksi gagal: '+auditError.message,'error');
    else flash('Koreksi absensi berhasil disimpan dan tercatat di log aktivitas.');
  }
  async function submitShiftSwap(form){if(!employee?.id){flash('Profil karyawan belum terhubung. Hubungi Admin.','error');return;}if(!form.target_employee_id||form.target_employee_id===employee.id){flash('Pilih rekan kerja yang berbeda.','error');return;}setSaving(true);const {error}=await supabase.rpc('create_shift_swap_request',{p_target_employee_id:form.target_employee_id,p_work_date:form.work_date,p_reason:form.reason.trim()});setSaving(false);if(error)flash(error.message,'error');else{flash('Pengajuan tukar jadwal dikirim. Menunggu konfirmasi rekan kerja.');setModal('');loadData();}}
  async function confirmShiftSwap(item){
    if(saving)return;
    if(!item?.id||item.status!=='pending'||item.target_employee_id!==employee?.id){flash('Pengajuan ini bukan permintaan konfirmasi yang masih aktif untuk akun Anda. Muat ulang daftar.','error');return;}
    setSaving(true);
    try{
      const {error}=await supabase.rpc('confirm_shift_swap',{p_request_id:item.id});
      if(error){flash(error.message,'error');return;}
      flash('Konfirmasi berhasil. Pengajuan diteruskan ke ADMIN/HRD.');
      await loadData();
    }catch(error){flash(error?.message||'Konfirmasi tukar jadwal gagal. Coba lagi.','error');}
    finally{setSaving(false);}
  }
  async function reviewShiftSwap(item,approve,note=''){
    if(saving)return;
    if(!isHR){flash('Hanya ADMIN/HRD yang dapat memutuskan tukar jadwal.','error');return;}
    if(!item?.id||item.status!=='awaiting_hr'){flash('Pengajuan ini sudah diproses atau belum dikonfirmasi karyawan tujuan. Muat ulang daftar.','error');return;}
    if(typeof approve!=='boolean'){flash('Keputusan tukar jadwal tidak valid.','error');return;}
    if(!approve&&!String(note||'').trim()){flash('Alasan penolakan wajib diisi.','error');return;}
    setSaving(true);
    try{
      const {error}=await supabase.rpc('review_shift_swap',{p_request_id:item.id,p_approve:approve,p_review_note:String(note||'').trim()||null});
      if(error){flash(error.message,'error');return;}
      setReviewingSwap(null);
      flash(approve?'Tukar jadwal disetujui. Kedua shift sudah ditukar.':'Pengajuan tukar jadwal ditolak.');
      await loadData();
    }catch(error){flash(error?.message||'Keputusan tukar jadwal gagal disimpan. Coba lagi.','error');}
    finally{setSaving(false);}
  }
  async function saveLeave(form){
    if(!employee?.id){flash('Profil karyawan belum terhubung. Hubungi ADMIN/HRD.','error');return;}
    if(!form.start_date||!form.end_date||form.end_date<form.start_date){flash('Tanggal selesai tidak boleh sebelum tanggal mulai.','error');return;}
    if(String(form.reason||'').trim().length<5){flash('Alasan pengajuan minimal 5 karakter.','error');return;}
    setSaving(true);
    const {data:overlap,error:checkError}=await supabase.from('leave_requests').select('id,start_date,end_date,status').eq('employee_id',employee.id).in('status',['pending','approved']).lte('start_date',form.end_date).gte('end_date',form.start_date).limit(1);
    if(checkError){setSaving(false);flash('Tidak dapat memeriksa pengajuan yang sudah ada: '+checkError.message,'error');return;}
    if(overlap?.length){setSaving(false);flash('Tanggal pengajuan bertabrakan dengan izin/cuti yang masih menunggu atau sudah disetujui.','error');return;}
    const {data:created,error}=await supabase.from('leave_requests').insert({employee_id:employee.id,attendance_code:form.attendance_code,start_date:form.start_date,end_date:form.end_date,reason:String(form.reason).trim()}).select('*').single();
    if(error||!created){setSaving(false);flash(error?.message||'Pengajuan gagal disimpan.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:'CREATE_LEAVE_REQUEST',table_name:'leave_requests',record_id:created.id,before_data:null,after_data:created});
    setSaving(false);flash(auditError?'Pengajuan tersimpan, tetapi riwayat aktivitas gagal dicatat.':'Pengajuan berhasil dikirim ke HRD.',auditError?'error':'success');setModal('');await loadData();
  }
  async function reviewLeave(item,status,reviewNote=''){
    if(!item||item.status!=='pending'){flash('Pengajuan ini sudah diproses. Muat ulang daftar sebelum melanjutkan.','error');return;}
    if(!['approved','rejected'].includes(status)){flash('Status keputusan tidak valid.','error');return;}
    if(status==='rejected'&&!String(reviewNote||'').trim()){flash('Alasan penolakan wajib diisi.','error');return;}
    setSaving(true);
    if(status==='approved'){
      const {data:overlap,error:overlapError}=await supabase.from('leave_requests').select('id,start_date,end_date').eq('employee_id',item.employee_id).eq('status','approved').neq('id',item.id).lte('start_date',item.end_date).gte('end_date',item.start_date).limit(1);
      if(overlapError){setSaving(false);flash('Tidak dapat memeriksa benturan dengan cuti yang sudah disetujui: '+overlapError.message,'error');return;}
      if(overlap?.length){setSaving(false);flash('Persetujuan dibatalkan. Tanggal pengajuan bertabrakan dengan izin/cuti lain yang sudah disetujui.','error');return;}
    }
    const payload={status,reviewed_by:session.user.id,reviewed_at:new Date().toISOString(),review_note:String(reviewNote||'').trim()||null};
    const {data:updated,error}=await supabase.from('leave_requests').update(payload).eq('id',item.id).eq('status','pending').select('*').maybeSingle();
    if(error||!updated){setSaving(false);flash(error?.message||'Pengajuan sudah diproses oleh pengguna lain atau tidak ditemukan. Muat ulang daftar.','error');return;}
    const {error:auditError}=await supabase.from('audit_logs').insert({actor_user_id:session.user.id,action:'REVIEW_LEAVE',table_name:'leave_requests',record_id:item.id,before_data:item,after_data:updated});
    await loadData();setSaving(false);if(auditError)flash('Status pengajuan diperbarui, tetapi riwayat aktivitas gagal dicatat: '+auditError.message,'error');else flash('Status pengajuan diperbarui dan tercatat di riwayat.');
  }
  async function importWorkbook(file){
    if(!file)return;setSaving(true);
    try{
      const bytes=await file.arrayBuffer();const book=XLSX.read(bytes,{type:'array',cellDates:true});
      if(!book.SheetNames?.length)throw new Error('File Excel tidak memiliki sheet.');
      const sheetName=book.SheetNames.find(n=>/jadwal|absen|karyawan/i.test(n))||book.SheetNames[0];
      const rows=XLSX.utils.sheet_to_json(book.Sheets[sheetName],{header:1,defval:''});
      const headerIndex=rows.slice(0,10).findIndex(row=>/nama|karyawan/i.test(String(row?.[0]||'')));
      const startIndex=headerIndex>=0?headerIndex+1:Math.min(4,rows.length);
      const found=[];
      for(let i=startIndex;i<rows.length;i++){
        const name=String(rows[i]?.[0]||'').trim();
        if(!name||/^(nama|karyawan|no\.?|total)$/i.test(name))continue;
        found.push({full_name:name,position:String(rows[i]?.[1]||'').trim()||null,employment_type:'karyawan',employment_status:'aktif'});
      }
      const normalized=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
      const existing=new Set(employees.map(x=>normalized(x.full_name)));
      const seen=new Set();const additions=[];
      let nextOrder=employees.reduce((m,x)=>Math.max(m,Number(x.display_order)||0),0)+1;
      for(const row of found){
        const key=normalized(row.full_name);
        if(!key||existing.has(key)||seen.has(key))continue;
        seen.add(key);additions.push({...row,display_order:nextOrder++});
      }
      if(!found.length)throw new Error('Tidak ditemukan nama karyawan pada kolom A sheet '+sheetName+'.');
      if(!additions.length){flash('Tidak ada karyawan baru. Semua nama dari Excel sudah terdaftar atau duplikat.');return;}
      const {data:inserted,error}=await supabase.from('employees').insert(additions).select('*');
      if(error)throw error;
      const auditRows=(inserted||[]).map(row=>({actor_user_id:session.user.id,action:'IMPORT_EMPLOYEE',table_name:'employees',record_id:row.id,before_data:null,after_data:row}));
      const {error:auditError}=auditRows.length?await supabase.from('audit_logs').insert(auditRows):{error:null};
      await loadData();
      flash((inserted||[]).length+' karyawan baru berhasil diimpor tanpa menggandakan data yang sudah terdaftar.'+(auditError?' Riwayat impor gagal dicatat.':''),auditError?'error':'success');
    }catch(e){flash('Gagal membaca Excel: '+e.message,'error');}
    finally{setSaving(false);}
  }
  const visibleEmployees=employees.filter(x=>(x.full_name+' '+(x.position||'')).toLowerCase().includes(search.toLowerCase()));
  const dayRows=useMemo(()=>{const map=new Map();attendance.forEach(x=>map.set(x.employee_id+'|'+x.work_date,x));return map;},[attendance]);
  const stats=useMemo(()=>({present:attendance.filter(x=>x.check_in_at||x.attendance_code==='1').length,late:attendance.filter(x=>x.late_minutes>0||x.attendance_code==='T').length,leave:attendance.filter(x=>['I','SD','IK','C','SB','CH','CD'].includes(x.attendance_code)).length,absent:attendance.filter(x=>x.attendance_code==='M').length}),[attendance]);
  if(!supabase)return <div className="setup-screen"><div className="brand-mark">Y</div><h2>Konfigurasi Supabase belum lengkap</h2><p>Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment Vercel.</p></div>;
  if(busy)return <div className="loading-screen"><div className="brand-mark">Y</div><div className="loader"/><p>Menyiapkan ruang kerja YOLA...</p></div>;
  if(recoveryMode&&session)return <PasswordRecoveryPage onComplete={()=>{setRecoveryMode(false);setSession(null);setProfile(null);setEmployee(null);setBusy(false);}}/>;
  if(!session)return <Login/>;
  if(!profile)return <div className="setup-screen"><div className="brand-mark">Y</div><h2>Profil akun belum tersedia</h2><p>Hubungi Admin untuk menghubungkan akun login dengan data karyawan dan menentukan hak akses.</p><button className="primary" onClick={signOut}>Keluar</button></div>;
  const pageTitle=NAV.find(x=>x[0]===page)?.[1]||'Dashboard';
  return <div className="app-shell">
    <aside className={'sidebar '+(mobileNav?'show':'')}><div className="side-brand"><div className="brand-mark">Y</div><div><b>TOSERBA YOLA</b><small>ATTENDANCE SYSTEM</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="side-caption">MENU UTAMA</div><nav>{NAV.filter(([id])=>(isHR||['dashboard','attendance','schedules','leaves','notifications'].includes(id))&&(id!=='backup'||role==='admin')).map(([id,label,Icon])=><button key={id} className={'nav-link '+(page===id?'active':'')} onClick={()=>{setPage(id);setMobileNav(false);}}><Icon size={18}/><span>{label}</span>{id==='leaves'&&isHR&&leaves.some(x=>x.status==='pending')&&<i className="nav-dot"/>}{id==='shift-swaps'&&swapRequests.some(x=>isHR?x.status==='awaiting_hr':x.target_employee_id===employee?.id&&x.status==='pending')&&<i className="nav-dot"/>}{id==='notifications'&&notifications.some(x=>!x.is_read)&&<i className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={16}/><span>Data terlindungi<br/><b>Role-based access</b></span></div><button className="nav-link logout" onClick={signOut}><LogOut size={18}/>Keluar aplikasi</button></div>
    </aside>
    {mobileNav&&<div className="nav-backdrop" onClick={()=>setMobileNav(false)}/>}
    <main className="main-area"><header className="topbar"><div className="top-left"><button className="icon-btn menu-btn" onClick={()=>setMobileNav(true)}><Menu/></button><div><div className="eyebrow">TOSERBA YOLA / {pageTitle.toUpperCase()}</div><h1>{pageTitle}</h1></div></div><div className="top-right"><button className="icon-btn notification-bell" onClick={()=>setPage('notifications')} title="Buka notifikasi"><Bell size={18}/>{notifications.some(x=>!x.is_read)&&<i/>}</button><div className="period-pill"><CalendarDays size={15}/><span>{fmtDate(range.start)} — {fmtDate(range.end)}</span></div><div className="user-chip"><div className="avatar">{initials(profile.full_name)}</div><div><b>{profile.full_name}</b><small>{ROLE_LABEL[role]}</small></div><ChevronDown size={14}/></div></div></header>
      <section className="content">
        <div className="period-toolbar"><div><span className="eyebrow">PERIODE REKAP 25–24</span><p>Pilih bulan akhir periode untuk melihat data.</p></div><div className="period-select"><select value={month} onChange={e=>setMonth(Number(e.target.value))}>{MONTHS.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select><select value={year} onChange={e=>setYear(Number(e.target.value))}>{Array.from({length:7},(_,i)=>new Date().getFullYear()-3+i).map(y=><option key={y}>{y}</option>)}</select><button className="icon-btn" onClick={loadData} title="Muat ulang"><RefreshCw size={16}/></button></div></div>
        {page==='dashboard'&&<Dashboard profile={profile} employee={employee} employees={employees} attendance={attendance} todayAttendance={todayAttendance} upcomingSchedules={upcomingSchedules} schedules={schedules} leaves={[...leaves,...historyLeaves]} swapRequests={swapRequests} stats={stats} range={range} isHR={isHR} punch={punch} onOpenPunch={action=>{setAttendanceAction(action);setModal('punch-evidence');}} saving={saving} openLeave={()=>setModal('leave')} setPage={setPage}/>}
        {page==='calendar'&&<CalendarPage employees={employees} schedules={schedules} attendance={attendance} range={range} isHR={isHR}/>}
        {page==='attendance'&&<AttendancePage records={attendance} todayRecords={todayAttendance} employees={employees} isHR={isHR} employee={employee} schedules={schedules} range={range} onQuickSchedule={({person,date,schedule,shift_code})=>saveSchedule({employee_id:person.id,work_date:date,shift_code},schedule?.id)} onScheduleCell={({person,date,record,schedule})=>{if(record){setEditingAttendance(record);setModal('attendance-correction');}else{setEditingSchedule(schedule||{employee_id:person.id,work_date:date,shift_code:'P'});setModal(schedule?'schedule-edit':'schedule');}}} onRefresh={loadData} onCorrect={item=>{setEditingAttendance(item);setModal('attendance-correction');}} openLeave={()=>setModal('leave')} onOpenPunch={action=>{setAttendanceAction(action);setModal('punch-evidence');}} saving={saving} geofence={geofence} geofenceRadius={geofenceRadius} setGeofenceRadius={setGeofenceRadius} onSetGeofence={saveGeofence} onViewEvidence={viewAttendanceEvidence}/>}
        {page==='schedules'&&<SchedulePage schedules={schedules} employees={employees} isHR={isHR} saving={saving} onAdd={()=>{setEditingSchedule(null);setModal('schedule');}} onBulk={()=>setModal('bulk-schedule')} onEdit={item=>{setEditingSchedule(item);setModal('schedule-edit');}} onDelete={deleteSchedule}/>}
        {page==='employees'&&isHR&&<EmployeesPage employees={visibleEmployees} accounts={employeeAccounts} accountError={employeeAccountError} search={search} setSearch={setSearch} onAdd={()=>{setEditingEmployee(null);setModal('employee');}} onEdit={item=>{setEditingEmployee(item);setModal('employee-edit');}} onInvite={item=>setInvitingEmployee(item)} onToggleAccount={setEmployeeAccountStatus} onSendRecovery={sendEmployeePasswordRecovery} isAdmin={role==='admin'} onImport={importWorkbook} onMove={moveEmployee} saving={saving}/>}
        {page==='leaves'&&<LeavesPage leaves={leaves} isHR={isHR} onAdd={()=>setModal('leave')} onReview={(item,status)=>setReviewingLeave({item,status})}/>}
        {page==='shift-swaps'&&<ShiftSwapPage requests={swapRequests} schedules={schedules} employee={employee} isHR={isHR} saving={saving} onAdd={()=>setModal('shift-swap')} onConfirm={confirmShiftSwap} onReview={item=>setReviewingSwap(item)}/>}
        {page==='reports'&&isHR&&<ReportsPage employees={employees} attendance={attendance} schedules={schedules} leaves={leaves} historyAttendance={historyAttendance} historyLeaves={historyLeaves} range={range} year={year} month={month}/>}
        {page==='activity'&&isHR&&<ActivityPage logs={auditLogs} actors={auditActors} onRefresh={loadData}/>}
        {page==='backup'&&role==='admin'&&<BackupPage onBackup={exportSystemBackup} onValidate={validateSystemBackup} onCompare={compareSystemBackup} preview={backupPreview} comparison={backupComparison} busy={backupBusy}/>}
        {page==='notifications'&&<NotificationPage items={notifications} onRead={markNotificationRead} onReadAll={markAllNotificationsRead} onRefresh={loadData} onNavigate={setPage}/>}
      </section>
      <footer className="app-footer"><span>© {new Date().getFullYear()} Toserba YOLA</span><span>ABSENSI DIGITAL <i/> SISTEM INTERNAL</span></footer>
    </main>
    {invitingEmployee&&<EmployeeAccountInviteModal employee={invitingEmployee} isAdmin={role==='admin'} saving={saving} onClose={()=>{if(!saving)setInvitingEmployee(null);}} onSubmit={form=>inviteEmployeeAccount(form,invitingEmployee)}/>}
    {notice&&<div className={'toast '+notice.type}>{notice.type==='success'?<CheckCircle2 size={18}/>:<AlertCircle size={18}/>}<span>{notice.message}</span><button onClick={()=>setNotice(null)}><X size={15}/></button></div>}
    {modal==='punch-evidence'&&<PunchEvidenceModal action={attendanceAction} saving={saving} onClose={()=>{setModal('');setAttendanceAction('');}} onSubmit={file=>punch(attendanceAction,file)}/>} {modal&&modal!=='punch-evidence'&&<Modal type={modal} employees={employees} initialEmployee={editingEmployee} initialAttendance={editingAttendance} onClose={()=>{setModal('');setEditingEmployee(null);setEditingAttendance(null);setEditingSchedule(null);}} onEmployee={saveEmployee} onAttendanceCorrection={saveAttendanceCorrection} initialSchedule={editingSchedule} onSchedule={(form)=>saveSchedule(form,editingSchedule?.id)} onBulkSchedule={saveBulkSchedule} onLeave={saveLeave} onShiftSwap={submitShiftSwap} colleagues={swapColleagues} saving={saving}/>} {reviewingLeave&&<Modal type="review-leave" employees={employees} initialLeave={reviewingLeave} onClose={()=>setReviewingLeave(null)} onReviewLeave={async(note)=>{await reviewLeave(reviewingLeave.item,reviewingLeave.status,note);setReviewingLeave(null);}} saving={saving}/>} {reviewingSwap&&<Modal type="review-shift-swap" employees={employees} initialSwap={reviewingSwap} onClose={()=>setReviewingSwap(null)} onReviewSwap={async(approve,note)=>reviewShiftSwap(reviewingSwap,approve,note)} saving={saving}/>}
  </div>;
}

function BackupPage({onBackup,onValidate,onCompare,preview,comparison,busy}){
  const [file,setFile]=useState(null);
  return <><div className="page-intro"><div><span className="eyebrow">PERLINDUNGAN DATA</span><h2>Cadangan data</h2><p>Buat salinan data aplikasi secara berkala dan periksa file sebelum proses pemulihan.</p></div></div>
    <div className="panel backup-panel"><div className="backup-symbol"><Database size={24}/></div><div className="backup-content"><b>Cadangan seluruh data aplikasi</b><p>Mencakup data karyawan, profil akses, absensi, jadwal, izin/cuti, tukar jadwal, notifikasi, riwayat aktivitas, dan pengaturan lokasi.</p><button className="primary" disabled={busy} onClick={onBackup}><Download size={16}/>{busy?'Menyiapkan cadangan...':'Unduh cadangan JSON'}</button></div></div>
    <div className="panel backup-panel"><div className="backup-symbol"><ShieldCheck size={24}/></div><div className="backup-content"><b>Periksa file cadangan</b><p>Pilih file JSON untuk memeriksa struktur, jumlah data, dan tanda integritas SHA-256 sebelum pemulihan.</p><input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);}}/><div className="button-row"><button className="secondary" disabled={busy||!file} onClick={()=>onValidate(file)}>{busy?'Memeriksa file...':'Validasi file cadangan'}</button><button className="secondary" disabled={busy||!file} onClick={()=>onCompare(file)}>{busy?'Menganalisis...':'Bandingkan dengan data aktif'}</button></div>
    {preview&&<div className="backup-preview"><b>File valid: {preview.fileName}</b><small>Dibuat: {preview.createdAt?new Date(preview.createdAt).toLocaleString('id-ID'):'Tidak diketahui'}</small><b>Total baris data: {preview.total.toLocaleString('id-ID')}</b><div className="backup-counts">{Object.entries(preview.counts).map(([name,count])=><span key={name}>{name}: <b>{count.toLocaleString('id-ID')}</b></span>)}</div><small>Integritas SHA-256 cocok. Belum ada data yang diubah atau dipulihkan.</small></div>}</div></div>
    {comparison&&<div className="panel backup-preview"><b>Hasil perbandingan: {comparison.fileName}</b><small>Analisis: {new Date(comparison.generatedAt).toLocaleString('id-ID')}</small><div className="backup-counts">{Object.entries(comparison.tables).map(([name,v])=><span key={name}><b>{name}</b> · Cadangan {v.backup.toLocaleString('id-ID')} / Aktif {v.current.toLocaleString('id-ID')}<br/>Baru {v.newRows.toLocaleString('id-ID')} · Berbeda {v.changedRows.toLocaleString('id-ID')} · Sama {v.sameRows.toLocaleString('id-ID')} · Hanya di aktif {v.onlyInCurrent.toLocaleString('id-ID')}</span>)}</div><small>Ini hanya analisis perbandingan. Belum ada data yang diubah atau dihapus.</small></div>}
    <div className="table-note"><AlertCircle size={14}/> Hanya ADMIN yang dapat membuat dan memeriksa cadangan. File berisi data internal dan harus disimpan secara rahasia. Foto absensi tersimpan terpisah di private storage dan belum termasuk JSON. Pemulihan data belum diaktifkan karena profil akun terkait autentikasi dan relasi antar tabel perlu perlindungan khusus agar tidak merusak data aktif.</div>
  </>;
}
function NotificationPage({items,onRead,onReadAll,onRefresh,onNavigate}){
 const unread=items.filter(x=>!x.is_read).length;
 const iconFor=x=>x.notification_type==='shift_swap_review'?'⌛':x.notification_type==='shift_swap_result'?'↔':x.notification_type==='leave_review'?'▣':x.notification_type==='leave_result'?'✓':'✉';
 const destination=x=>x.related_table==='leave_requests'?'leaves':x.related_table==='shift_swap_requests'?'shift-swaps':null;
 return <><div className="page-intro"><div><span className="eyebrow">PEMBERITAHUAN AKUN</span><h2>Pusat Notifikasi</h2><p>Informasi pengajuan izin, cuti, sakit, dan pertukaran jadwal yang ditujukan kepada akun ini.</p></div><div className="button-row"><button className="secondary" onClick={onRefresh}><RefreshCw size={15}/> Muat ulang</button><button className="secondary" disabled={!unread} onClick={onReadAll}>Tandai semua dibaca</button></div></div>
 <div className="panel table-panel"><div className="panel-head"><div><b>{unread} belum dibaca</b><small>{items.length} notifikasi terbaru</small></div></div><div className="notification-list">{items.map(x=><article key={x.id} className={'notification-item '+(!x.is_read?'unread':'')}><div className="notification-symbol">{iconFor(x)}</div><div className="notification-content"><div className="notification-heading"><b>{x.title}</b>{!x.is_read&&<span className="notification-unread-tag">BARU</span>}</div><p>{x.message}</p><time>{new Date(x.created_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</time></div><div className="notification-actions">{destination(x)&&<button className="text-button" onClick={()=>{onNavigate(destination(x));onRead(x);}}>{x.related_table==='leave_requests'?'Lihat pengajuan':'Lihat tukar jadwal'}</button>}{!x.is_read&&<button className="text-button" onClick={()=>onRead(x)}>Tandai dibaca</button>}</div></article>)}{!items.length&&<div className="empty activity-empty">Belum ada notifikasi. Pemberitahuan baru akan muncul di sini.</div>}</div></div></>;
}

function ActivityPage({logs,actors,onRefresh}){
 const [search,setSearch]=useState('');
 const [actionFilter,setActionFilter]=useState('all');
 const [page,setPage]=useState(1);
 const pageSize=20;
 const actionLabels={
  CORRECT_ATTENDANCE:'Koreksi absensi',UPDATE_EMPLOYEE:'Edit data karyawan',CREATE_EMPLOYEE:'Tambah karyawan',
  IMPORT_EMPLOYEE:'Impor karyawan',CREATE_SCHEDULE:'Buat jadwal',UPDATE_SCHEDULE:'Ubah jadwal',DELETE_SCHEDULE:'Hapus jadwal',
  CREATE_LEAVE_REQUEST:'Pengajuan izin / cuti',REVIEW_LEAVE:'Keputusan izin / cuti',
  CREATE_SHIFT_SWAP:'Pengajuan tukar jadwal',CONFIRM_SHIFT_SWAP:'Konfirmasi tukar jadwal',REVIEW_SHIFT_SWAP:'Keputusan tukar jadwal',
  CREATE_EMPLOYEE_LOGIN:'Buat akun login karyawan',ACTIVATE_EMPLOYEE_LOGIN:'Aktifkan akun login',
  DEACTIVATE_EMPLOYEE_LOGIN:'Nonaktifkan akun login',SEND_EMPLOYEE_PASSWORD_RECOVERY:'Kirim tautan reset password',
  UPDATE:'Perubahan data',INSERT:'Penambahan data',DELETE:'Penghapusan data'
 };
 const label=x=>actionLabels[x]||String(x||'Aktivitas lain').replaceAll('_',' ').toLowerCase().replace(/\\b\\w/g,c=>c.toUpperCase());
 const actions=[...new Set(logs.map(x=>x.action).filter(Boolean))].sort();
 const filtered=logs.filter(x=>{
  const actor=actors[x.actor_user_id]||x.actor_user_id||'Akun tidak diketahui';
  const matchesSearch=[actor,x.action,x.table_name,x.record_id,JSON.stringify(x.after_data||{}),JSON.stringify(x.before_data||{})].join(' ').toLowerCase().includes(search.toLowerCase());
  return matchesSearch&&(actionFilter==='all'||x.action===actionFilter);
 });
 useEffect(()=>{setPage(1);},[search,actionFilter]);
 const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));
 const currentPage=Math.min(page,pageCount);
 const visibleLogs=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize);
 const accountEvents=logs.filter(x=>['CREATE_EMPLOYEE_LOGIN','ACTIVATE_EMPLOYEE_LOGIN','DEACTIVATE_EMPLOYEE_LOGIN','SEND_EMPLOYEE_PASSWORD_RECOVERY'].includes(x.action)).length;
 const exportCsv=()=>{
  const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
  const rows=[['Waktu','Pelaku','Aktivitas','Tabel','ID Data','Sebelum','Sesudah']];
  filtered.forEach(x=>rows.push([
   new Date(x.created_at).toLocaleString('id-ID'),
   actors[x.actor_user_id]||x.actor_user_id||'Akun tidak diketahui',
   label(x.action),x.table_name,x.record_id||'',
   JSON.stringify(x.before_data||{}),JSON.stringify(x.after_data||{})
  ]));
  const csv='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');
  link.href=url;link.download='Riwayat-Aktivitas-YOLA-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
 };
 return <><div className="page-intro"><div><span className="eyebrow">JEJAK PERUBAHAN DATA</span><h2>Riwayat Aktivitas</h2><p>Catatan tindakan ADMIN dan HRD pada periode rekap yang dipilih.</p></div><div className="button-row"><button className="secondary" onClick={exportCsv} disabled={!filtered.length}><Download size={15}/> Ekspor CSV</button><button className="secondary" onClick={onRefresh}><RefreshCw size={15}/> Muat ulang</button></div></div>
 <div className="report-summary employee-account-summary"><div><small>SELURUH AKTIVITAS</small><b>{logs.length}</b></div><div><small>AKTIVITAS AKUN</small><b>{accountEvents}</b></div><div><small>JENIS AKSI</small><b>{actions.length}</b></div><div><small>HASIL FILTER</small><b>{filtered.length}</b></div></div>
 <div className="panel table-panel"><div className="panel-head"><div><b>{filtered.length} aktivitas</b><small>Maksimal 1.000 catatan terbaru dalam periode ini</small></div><div className="button-row activity-filters"><select value={actionFilter} onChange={e=>setActionFilter(e.target.value)} aria-label="Filter jenis aktivitas"><option value="all">Semua jenis aktivitas</option>{actions.map(x=><option key={x} value={x}>{label(x)}</option>)}</select><div className="search-box"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari pelaku, aksi, atau data..."/></div></div></div>
 <div className="activity-list">{visibleLogs.map(x=><article className="activity-item" key={x.id}><div className="activity-icon"><History size={17}/></div><div className="activity-body"><div className="activity-top"><b>{label(x.action)}</b><time>{new Date(x.created_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</time></div><div className="activity-meta"><span>Pelaku: <b>{actors[x.actor_user_id]||'Akun tidak diketahui'}</b></span><span>Tabel: {x.table_name}</span><span>ID data: {x.record_id||'—'}</span></div>{x.after_data?.correction_reason&&<p className="activity-reason">Alasan: {x.after_data.correction_reason}</p>}<details><summary>Lihat detail sebelum & sesudah</summary><div className="activity-diff"><div><b>SEBELUM</b><pre>{JSON.stringify(x.before_data||{},null,2)}</pre></div><div><b>SESUDAH</b><pre>{JSON.stringify(x.after_data||{},null,2)}</pre></div></div></details></div></article>)}{!filtered.length&&<div className="empty activity-empty">{search||actionFilter!=='all'?'Tidak ada aktivitas yang cocok dengan filter.':'Belum ada riwayat aktivitas pada periode ini.'}</div>}</div><div className="activity-pagination"><span>Menampilkan {filtered.length?((currentPage-1)*pageSize)+1:0}–{Math.min(currentPage*pageSize,filtered.length)} dari {filtered.length} aktivitas</span><div className="button-row"><button className="secondary" disabled={currentPage<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Sebelumnya</button><span className="activity-page-number">Halaman {currentPage} / {pageCount}</span><button className="secondary" disabled={currentPage>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount,p+1))}>Berikutnya</button></div></div></div></>;
}
function PeriodCards({stats}){return <div className="stats-grid"><Stat title="Hadir tercatat" value={stats.present} sub="Check-in atau kode hadir" icon={CheckCircle2} tone="green"/><Stat title="Terlambat" value={stats.late} sub="Perlu evaluasi" icon={Clock3} tone="amber"/><Stat title="Izin / cuti / sakit" value={stats.leave} sub="Status non-hadir berizin" icon={ClipboardList} tone="blue"/><Stat title="Mangkir" value={stats.absent} sub="Tanpa keterangan" icon={AlertCircle} tone="red"/></div>}
function Stat({title,value,sub,icon:Icon,tone}){return <div className="stat-card"><div className={'stat-icon '+tone}><Icon size={19}/></div><div className="stat-title">{title}</div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>}
function Dashboard({profile,employee,employees,attendance,todayAttendance,upcomingSchedules,schedules,leaves,swapRequests,stats,range,isHR,punch,onOpenPunch,saving,openLeave,setPage}){
  const own=(todayAttendance||[]).find(x=>x.employee_id===employee?.id&&x.work_date===today());
  const pendingLeaves=(leaves||[]).filter(x=>x.status==='pending').sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  const pendingSwaps=(swapRequests||[]).filter(x=>x.status==='awaiting_hr').sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  const pendingTotal=pendingLeaves.length+pendingSwaps.length;
  const teamAnalysis=(employees||[]).filter(x=>x.employment_status!=='nonaktif').map(person=>{const records=(attendance||[]).filter(x=>x.employee_id===person.id);const present=records.filter(x=>x.check_in_at||['1','T','PS'].includes(x.attendance_code)).length;const late=records.filter(x=>Number(x.late_minutes)>0);const early=records.filter(x=>Number(x.early_leave_minutes)>0);return {id:person.id,name:person.full_name,present,lateCount:late.length,lateMinutes:late.reduce((n,x)=>n+(Number(x.late_minutes)||0),0),earlyCount:early.length,earlyMinutes:early.reduce((n,x)=>n+(Number(x.early_leave_minutes)||0),0),records:records.length};});
  const attendanceLeaders=[...teamAnalysis].filter(x=>x.records>0).sort((a,b)=>b.present-a.present||a.lateMinutes-b.lateMinutes||a.name.localeCompare(b.name)).slice(0,3);
  const punctualityAlerts=[...teamAnalysis].filter(x=>x.lateCount>0||x.earlyCount>0).sort((a,b)=>b.lateMinutes-a.lateMinutes||b.earlyMinutes-a.earlyMinutes||a.name.localeCompare(b.name)).slice(0,3);
  const repeatedLateAlerts=[...teamAnalysis].filter(x=>x.lateCount>=3).sort((a,b)=>b.lateCount-a.lateCount||b.lateMinutes-a.lateMinutes||a.name.localeCompare(b.name));
  const todaySchedules=(upcomingSchedules||[]).filter(x=>x.work_date===today()&&!['OFF','OPG','OP'].includes(String(x.shift_code||'').toUpperCase()));
  const leaveCoverage=[...(leaves||[])];
  const missingPunches=todaySchedules.filter(x=>{const day=x.work_date;const hasAttendance=(todayAttendance||[]).some(a=>a.employee_id===x.employee_id&&a.work_date===day);const coveredByApprovedLeave=leaveCoverage.some(l=>l.employee_id===x.employee_id&&l.status==='approved'&&l.start_date<=day&&l.end_date>=day);return !hasAttendance&&!coveredByApprovedLeave;}).map(x=>({...x,person:employees.find(e=>e.id===x.employee_id)})).filter(x=>x.person?.employment_status!=='nonaktif').sort((a,b)=>(Number(a.person?.display_order)||9999)-(Number(b.person?.display_order)||9999));
  const tomorrowDate=()=>{const d=new Date();d.setDate(d.getDate()+1);return dateISO(d);};
  const tomorrowKey=tomorrowDate();
  const tomorrowSchedules=(upcomingSchedules||[]).filter(x=>x.work_date===tomorrowKey&&!['OFF','OPG','OP'].includes(String(x.shift_code||'').toUpperCase())).map(x=>({...x,person:employees.find(e=>e.id===x.employee_id)})).filter(x=>x.person?.employment_status!=='nonaktif'&&(isHR||x.employee_id===employee?.id)).sort((a,b)=>(Number(a.person?.display_order)||9999)-(Number(b.person?.display_order)||9999));

  const [clock,setClock]=useState(new Date());useEffect(()=>{const t=setInterval(()=>setClock(new Date()),1000);return()=>clearInterval(t);},[]);
  return <><div className="welcome-card"><div><span className="eyebrow">RUANG KERJA YOLA</span><h2>Halo, {profile.full_name.split(' ')[0]} <span>✦</span></h2><p>{isHR?'Pantau aktivitas tim dan kelola kehadiran dengan lebih mudah.':'Semangat bekerja hari ini. Jangan lupa catat kehadiranmu.'}</p><div className="welcome-meta"><span><CalendarDays size={14}/>{clock.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span><span><Clock3 size={14}/>{clock.toLocaleTimeString('id-ID')}</span></div></div><div className="welcome-orb"><div className="orb-inner"><Activity size={34}/><b>YOLA</b><small>ATTENDANCE</small></div></div></div>
  {!isHR&&<div className="punch-card"><div><span className="eyebrow">ABSENSI HARI INI</span><h3>{own?.check_in_at?'Kehadiran sudah tercatat':'Siap memulai hari?'}</h3><p>{own?.check_in_at?'Masuk: '+new Date(own.check_in_at).toLocaleTimeString('id-ID'):'Tekan tombol masuk saat mulai bekerja.'}{own?.check_out_at?' • Pulang: '+new Date(own.check_out_at).toLocaleTimeString('id-ID'):''}</p></div><div className="punch-actions"><button className="primary" disabled={saving||!!own?.check_in_at} onClick={()=>onOpenPunch('check_in')}><Fingerprint size={17}/> Absen Masuk</button><button className="secondary" disabled={saving||!own?.check_in_at||!!own?.check_out_at} onClick={()=>onOpenPunch('check_out')}><LogOut size={17}/> Absen Pulang</button><button className="text-button" onClick={openLeave}>Ajukan izin / cuti</button></div></div>}
  {isHR&&<PeriodCards stats={stats}/>}
  {isHR&&<section className="team-analysis-section">
    <div className="section-heading"><div><span className="eyebrow">ANALISIS KINERJA TIM</span><h3>Pantauan kehadiran karyawan</h3><p>Ringkasan berdasarkan catatan absensi periode {fmtDate(range.start)} sampai {fmtDate(range.end)}.</p></div><button className="text-button" onClick={()=>setPage('reports')}>Laporan lengkap <span>→</span></button></div>
    <div className="team-analysis-grid">
      <div className="panel team-analysis-card"><div className="team-analysis-head"><div><span className="team-analysis-icon positive"><Activity size={17}/></span><div><b>Kehadiran terbanyak</b><small>Urutan jumlah hari hadir tercatat</small></div></div><span className="soft-tag">TOP 3</span></div>
        {attendanceLeaders.map((x,i)=><div className="team-analysis-row" key={x.id}><span className="team-rank">{i+1}</span><b>{x.name}</b><strong>{x.present} <small>hari</small></strong></div>)}
        {!attendanceLeaders.length&&<div className="approval-empty">Belum ada catatan kehadiran untuk periode ini.</div>}
      </div>
      <div className="panel team-analysis-card"><div className="team-analysis-head"><div><span className="team-analysis-icon attention"><AlertCircle size={17}/></span><div><b>Perlu perhatian</b><small>Menit terlambat dan pulang cepat tertinggi</small></div></div><span className="soft-tag">TOP 3</span></div>
        {punctualityAlerts.map((x,i)=><div className="team-analysis-row alert-row" key={x.id}><span className="team-rank">{i+1}</span><b>{x.name}</b><span className="team-analysis-detail"><strong>{x.lateMinutes} <small>mnt telat</small></strong><strong>{x.earlyMinutes} <small>mnt PC</small></strong></span></div>)}
        {!punctualityAlerts.length&&<div className="approval-empty">Tidak ada keterlambatan atau pulang cepat tercatat.</div>}
      </div>
    </div>
    <div className="panel repeat-late-panel">
      <div className="repeat-late-heading"><div><span className="team-analysis-icon attention"><AlertCircle size={17}/></span><div><b>Peringatan keterlambatan berulang</b><small>Minimal 3 kejadian terlambat dalam periode ini</small></div></div><span className="soft-tag">{repeatedLateAlerts.length} karyawan</span></div>
      {repeatedLateAlerts.map(x=><div className="repeat-late-row" key={x.id}><div><b>{x.name}</b><small>{x.lateMinutes} menit total keterlambatan</small></div><strong>{x.lateCount} <small>kali</small></strong><button className="text-button" onClick={()=>setPage('reports')}>Lihat rekap</button></div>)}
      {!repeatedLateAlerts.length&&<div className="approval-empty">Belum ada karyawan dengan 3 atau lebih kejadian terlambat pada periode ini.</div>}
    </div>
    <p className="team-analysis-note"><AlertCircle size={13}/> Ini adalah indikator jumlah catatan, bukan penilaian kinerja keseluruhan. Perhatikan jumlah jadwal kerja dan kondisi izin sebelum mengambil keputusan.</p>
  </section>}
  <section className="missing-attendance-section">
    <div className="section-heading"><div><span className="eyebrow">PERSIAPAN BESOK</span><h3>Pengingat jadwal shift besok</h3><p>{isHR?'Pastikan pembagian shift tim untuk besok sudah sesuai.':'Berikut jadwal kerja kamu untuk besok.'}</p></div><span className="approval-total">{tomorrowSchedules.length} jadwal</span></div>
    <div className="panel missing-attendance-panel">
      {tomorrowSchedules.map(x=><div className="missing-attendance-row" key={x.id}><div><b>{x.person?.full_name||'Karyawan'}</b><small>{fmtDate(tomorrowKey)} · {x.note||'Jadwal kerja'}</small></div><span className="soft-tag">Shift {x.shift_code}</span></div>)}
      {!tomorrowSchedules.length&&<div className="approval-empty">Belum ada jadwal kerja besok yang tersedia pada data periode ini. Periksa menu Jadwal Kerja untuk memastikan jadwal sudah dibuat.</div>}
      {isHR&&<button className="panel-link" onClick={()=>setPage('schedules')}>Kelola jadwal kerja <span>→</span></button>}
    </div>
    <p className="team-analysis-note"><AlertCircle size={13}/> Pengingat ini membaca jadwal yang sudah tersimpan. Ini belum mengirim notifikasi otomatis ke WhatsApp atau perangkat karyawan.</p>
  </section>
  {isHR&&<section className="missing-attendance-section">
    <div className="section-heading"><div><span className="eyebrow">PEMANTAUAN HARI INI</span><h3>Karyawan belum tercatat absensi</h3><p>Daftar karyawan yang memiliki jadwal kerja hari ini, belum memiliki catatan absensi, dan tidak sedang menjalani izin/cuti yang sudah disetujui.</p></div><span className={'approval-total '+(missingPunches.length?'has-pending':'')}>{missingPunches.length} orang</span></div>
    <div className="panel missing-attendance-panel">
      {missingPunches.map(x=><div className="missing-attendance-row" key={x.id}><div><b>{x.person?.full_name||'Karyawan'}</b><small>Jadwal {x.shift_code} · {fmtDate(x.work_date)}</small></div><span className="status-tag pending">Belum tercatat</span></div>)}
      {!missingPunches.length&&<div className="approval-empty">Semua karyawan yang terjadwal hari ini sudah memiliki catatan absensi, atau tidak ada jadwal aktif hari ini.</div>}
      <button className="panel-link" onClick={()=>setPage('attendance')}>Buka monitoring absensi <span>→</span></button>
    </div>
    <p className="team-analysis-note"><AlertCircle size={13}/> Pengajuan izin/cuti yang sudah disetujui otomatis dikecualikan. Pengajuan yang masih menunggu persetujuan tetap perlu diperiksa bersama perubahan shift dan kondisi aktual.</p>
  </section>}
  {isHR&&<section className="approval-overview">
    <div className="section-heading"><div><span className="eyebrow">TINDAKAN YANG MENUNGGU</span><h3>Antrian persetujuan</h3><p>{pendingTotal?pendingTotal+' proses perlu ditinjau oleh ADMIN/HRD.':'Tidak ada pengajuan yang menunggu persetujuan.'}</p></div><span className={'approval-total '+(pendingTotal?'has-pending':'')}>{pendingTotal} menunggu</span></div>
    <div className="approval-grid">
      <div className="panel approval-card"><div className="approval-card-head"><div><span className="approval-icon leave"><ClipboardList size={18}/></span><div><b>Izin, sakit & cuti</b><small>Pengajuan karyawan</small></div></div><strong>{pendingLeaves.length}</strong></div>
        {pendingLeaves.slice(0,4).map(x=><div className="approval-row" key={x.id}><div><b>{x.employees?.full_name||'Karyawan'}</b><small>{codeLabel[x.attendance_code]||x.attendance_code} · {fmtDate(x.start_date)}{x.end_date!==x.start_date?' – '+fmtDate(x.end_date):''}</small></div><span className="status-tag pending">Menunggu</span></div>)}
        {!pendingLeaves.length&&<div className="approval-empty">Tidak ada pengajuan izin atau cuti baru.</div>}
        <button className="panel-link" onClick={()=>setPage('leaves')}>Tinjau pengajuan <span>→</span></button>
      </div>
      <div className="panel approval-card"><div className="approval-card-head"><div><span className="approval-icon swap"><ArrowLeftRight size={18}/></span><div><b>Tukar jadwal</b><small>Menunggu keputusan akhir</small></div></div><strong>{pendingSwaps.length}</strong></div>
        {pendingSwaps.slice(0,4).map(x=><div className="approval-row" key={x.id}><div><b>{x.requester_name||'Karyawan'} ↔ {x.target_name||'Rekan kerja'}</b><small>{fmtDate(x.work_date)} · Konfirmasi kedua pihak selesai</small></div><span className="status-tag pending">Menunggu</span></div>)}
        {!pendingSwaps.length&&<div className="approval-empty">Tidak ada pertukaran jadwal yang menunggu.</div>}
        <button className="panel-link" onClick={()=>setPage('shift-swaps')}>Tinjau tukar jadwal <span>→</span></button>
      </div>
    </div>
  </section>}
  <div className="section-heading"><div><span className="eyebrow">AKTIVITAS TERBARU</span><h3>{isHR?'Ringkasan periode berjalan':'Riwayat kehadiran saya'}</h3></div><button className="text-button" onClick={()=>setPage(isHR?'reports':'attendance')}>Lihat detail <span>→</span></button></div>
  {isHR?<div className="overview-grid"><div className="panel"><div className="panel-head"><div><b>Rekap tim</b><small>{fmtDate(range.start)} sampai {fmtDate(range.end)}</small></div><span className="soft-tag">{employees.length} karyawan</span></div><div className="metric-line"><span>Catatan kehadiran</span><b>{attendance.length}</b></div><div className="metric-line"><span>Hadir tercatat</span><b className="green-text">{stats.present}</b></div><div className="metric-line"><span>Pengajuan izin/cuti</span><b>{stats.leave}</b></div><div className="metric-line"><span>Mangkir</span><b className="red-text">{stats.absent}</b></div><button className="panel-link" onClick={()=>setPage('reports')}>Buka rekap lengkap <span>→</span></button></div><div className="panel quick-panel"><div className="quick-icon"><Users size={22}/></div><h3>Kelola data tim</h3><p>Perbarui data karyawan, jabatan, dan status kerja agar rekap selalu akurat.</p><button className="secondary" onClick={()=>setPage('employees')}>Buka data karyawan</button></div></div>:<div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>TANGGAL</th><th>STATUS</th><th>MASUK</th><th>PULANG</th></tr></thead><tbody>{attendance.slice(0,7).map(x=><tr key={x.id}><td>{fmtDate(x.work_date)}</td><td><CodePill code={x.attendance_code}/></td><td>{x.check_in_at?new Date(x.check_in_at).toLocaleTimeString('id-ID'):'—'}</td><td>{x.check_out_at?new Date(x.check_out_at).toLocaleTimeString('id-ID'):'—'}</td></tr>)}{!attendance.length&&<tr><td colSpan="4" className="empty">Belum ada catatan untuk periode ini.</td></tr>}</tbody></table></div></div>}
  </>;
}
function CodePill({code}){return <span className={'code-pill '+(code==='1'?'present':code==='T'?'late':['M'].includes(code)?'absent':['OFF','OP'].includes(code)?'off':'leave')}>{code==='1'?'H':code}</span>}
function AttendancePage({records,todayRecords=[],employees,isHR,employee,onRefresh,onCorrect,openLeave,onOpenPunch,saving,geofence,geofenceRadius,setGeofenceRadius,onSetGeofence,onViewEvidence,schedules=[],range,onScheduleCell,onQuickSchedule}){
  records=[...records].sort((a,b)=>a.work_date.localeCompare(b.work_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999));
  const [recordSearch,setRecordSearch]=useState('');const [codeFilter,setCodeFilter]=useState('');const [matrixEmployeeFilter,setMatrixEmployeeFilter]=useState('');
  const visibleRecords=records.filter(x=>(!codeFilter||x.attendance_code===codeFilter)&&(!recordSearch||[x.employees?.full_name,x.note,x.work_date].some(v=>String(v||'').toLowerCase().includes(recordSearch.toLowerCase()))));
  const own=todayRecords.find(x=>x.employee_id===employee?.id&&x.work_date===today())||records.find(x=>x.employee_id===employee?.id&&x.work_date===today());
  const completed=Boolean(own?.check_in_at&&own?.check_out_at);
  const todayLabel=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const timeLabel=value=>value?new Date(value).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'--:--';
  const matrixSummary=useMemo(()=>{const out={};for(const person of employees){const rows=records.filter(x=>x.employee_id===person.id&&x.work_date>=range.start&&x.work_date<=range.end);out[person.id]={present:0,off:0,permission:0,sick:0,leave:0,late:0,early:0,absent:0};for(const row of rows){const m=out[person.id],code=row.attendance_code;if(['1','T','PS'].includes(code)||(!code&&row.check_in_at))m.present++;if(['OFF','OP'].includes(code))m.off++;if(['I','IK','SB'].includes(code))m.permission++;if(['SD','CD'].includes(code))m.sick++;if(['C','CH'].includes(code))m.leave++;if(code==='M')m.absent++;if(Number(row.late_minutes)>0||code==='T')m.late++;if(Number(row.early_leave_minutes)>0||code==='PS')m.early++;}}return out;},[employees,records,range.start,range.end]);
  const matrixDates=useMemo(()=>periodDates(range.start,range.end),[range.start,range.end]);
  const matrixEmployees=employees.filter(x=>x.employment_status!=='nonaktif'&&(!matrixEmployeeFilter||x.id===matrixEmployeeFilter));
  const matrixTotals=useMemo(()=>matrixEmployees.reduce((total,person)=>{const row=matrixSummary[person.id]||{};Object.keys(total).forEach(key=>total[key]+=row[key]||0);return total;},{present:0,off:0,permission:0,sick:0,leave:0,late:0,early:0,absent:0}),[matrixEmployees,matrixSummary]);
  const exportAttendanceMatrix=()=>{
    const headers=['NO','NAMA','JABATAN',...matrixDates.map(d=>dateISO(d)),'HADIR','LIBUR','IZIN','SAKIT','CUTI','TELAT','PULANG AWAL','MANGKIR'];
    const data=[['REKAP ABSENSI TOSERBA YOLA'],['Periode',range.start+' s/d '+range.end],['Filter karyawan',matrixEmployeeFilter?(matrixEmployees[0]?.full_name||''):'Semua karyawan aktif'],headers];
    matrixEmployees.forEach((person,index)=>{const summary=matrixSummary[person.id]||{};const cells=matrixDates.map(d=>{const key=dateISO(d);const record=records.find(x=>x.employee_id===person.id&&x.work_date===key);const schedule=schedules.find(x=>x.employee_id===person.id&&x.work_date===key);return record?.attendance_code||(record?.check_in_at?'1':schedule?.shift_code)||'';});data.push([index+1,person.full_name,person.position||'',...cells,summary.present||0,summary.off||0,summary.permission||0,summary.sick||0,summary.leave||0,summary.late||0,summary.early||0,summary.absent||0]);});
    data.push(['','TOTAL','',...matrixDates.map(d=>records.filter(x=>matrixEmployees.some(person=>person.id===x.employee_id)&&x.work_date===dateISO(d)&&(x.check_in_at||['1','T','PS'].includes(x.attendance_code))).length),matrixTotals.present,matrixTotals.off,matrixTotals.permission,matrixTotals.sick,matrixTotals.leave,matrixTotals.late,matrixTotals.early,matrixTotals.absent]);
    const sheet=XLSX.utils.aoa_to_sheet(data);sheet['!cols']=[{wch:6},{wch:26},{wch:16},...matrixDates.map(()=>({wch:8})),...Array(8).fill({wch:13})];sheet['!autofilter']={ref:XLSX.utils.encode_range({s:{r:3,c:0},e:{r:data.length-2,c:headers.length-1}})};sheet['!merges']=[{s:{r:0,c:0},e:{r:0,c:headers.length-1}}];
    const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,'Rekap Absensi');XLSX.writeFile(book,'Rekap-Absensi-YOLA-'+range.start+'-'+range.end+'.xlsx');
  };
  return <>
    <div className="page-intro"><div><span className="eyebrow">PUSAT KEHADIRAN • TOSERBA YOLA</span><h2>{isHR?'Monitoring Absensi':'Absensi Saya'}</h2><p>{isHR?'Pantau kehadiran tim dan kelola bukti absensi.':'Pastikan kehadiran tercatat sebelum memulai dan setelah selesai bekerja.'}</p></div><div className="button-row">{!isHR&&<button className="secondary" onClick={openLeave}>Ajukan izin</button>}<button className="secondary" onClick={onRefresh}><RefreshCw size={15}/> Muat ulang</button></div></div>
    {isHR&&<section className="panel attendance-matrix-panel">
      <div className="panel-head attendance-matrix-head"><div><span className="eyebrow">INPUT HARIAN TIM</span><b>Matriks absensi & jadwal karyawan</b><small>Periode {range?.start?fmtDate(range.start):''} – {range?.end?fmtDate(range.end):''} · Klik sel tanggal untuk mengisi atau mengubah kode.</small></div><div className="button-row matrix-actions"><label className="matrix-employee-filter"><span>Filter karyawan</span><select value={matrixEmployeeFilter} onChange={e=>setMatrixEmployeeFilter(e.target.value)}><option value="">Semua karyawan aktif</option>{employees.filter(x=>x.employment_status!=="nonaktif").map(person=><option key={person.id} value={person.id}>{person.full_name}</option>)}</select></label><div className="matrix-count">{matrixEmployees.length} karyawan</div><button className="secondary matrix-export-button" onClick={exportAttendanceMatrix}><Download size={14}/> Ekspor Excel</button></div></div>
      <div className="matrix-legend"><span><i className="matrix-dot work"/> Shift kerja</span><span><i className="matrix-dot off"/> Libur</span><span><i className="matrix-dot actual"/> Absensi tercatat</span><span><i className="matrix-dot leave"/> Izin / cuti</span></div>
      <div className="attendance-matrix-scroll"><table className="attendance-matrix"><thead><tr><th className="matrix-no" rowSpan="2">NO</th><th className="matrix-name" rowSpan="2">NAMA KARYAWAN</th><th className="matrix-position" rowSpan="2">JABATAN</th>{matrixDates.map(d=><th key={dateISO(d)} className="matrix-date">{String(d.getDate()).padStart(2,'0')}/{String(d.getMonth()+1).padStart(2,'0')}</th>)}{[['HADIR','present'],['LIBUR','off'],['IZIN','permission'],['SAKIT','sick'],['CUTI','leave'],['TELAT','late'],['PULANG AWAL','early'],['MANGKIR','absent']].map(([label])=><th key={label} className="matrix-total-head" rowSpan="2">{label}</th>)}</tr><tr>{matrixDates.map(d=><th key={dateISO(d)} className="matrix-day">{d.toLocaleDateString('id-ID',{weekday:'short'})}</th>)}</tr></thead><tbody>{matrixEmployees.map((person,index)=><tr key={person.id}><td className="matrix-no">{index+1}</td><td className="matrix-name"><b>{person.full_name}</b></td><td className="matrix-position">{person.position||'—'}</td>{matrixDates.map(d=>{const key=dateISO(d),record=records.find(x=>x.employee_id===person.id&&x.work_date===key),schedule=schedules.find(x=>x.employee_id===person.id&&x.work_date===key),leave=record?.attendance_code||'';const code=leave||schedule?.shift_code||(record?.check_in_at?'1':'');const kind=record?'actual':(['OFF','OPG'].includes(code)?'off':['I','SD','IK','C','SB','CH','CD','M'].includes(code)?'leave':code?'work':'empty');return <td key={key} className={'matrix-cell matrix-'+kind}>{record?<button type="button" title={'Koreksi absensi '+person.full_name+' · '+fmtDate(key)} onClick={()=>onScheduleCell({person,date:key,record,schedule})} disabled={saving}>{code||'ABS'}</button>:<select aria-label={'Kode shift '+person.full_name+' '+fmtDate(key)} title={'Pilih kode shift '+person.full_name+' · '+fmtDate(key)} value={schedule?.shift_code||''} onChange={e=>onQuickSchedule({person,date:key,schedule,shift_code:e.target.value})} disabled={saving}><option value="">+</option>{['P','S','MID','OFF','OPG'].map(x=><option key={x} value={x}>{x}</option>)}</select>}</td>;})}{[['present','present'],['off','off'],['permission','permission'],['sick','sick'],['late','late'],['early','early'],['absent','absent']].map(([key])=><td key={key} className={'matrix-total matrix-total-'+key}>{matrixSummary[person.id]?.[key]||0}</td>)}</tr>)}<tr className="matrix-grand-total"><td className="matrix-no">—</td><td className="matrix-name"><b>TOTAL</b></td><td className="matrix-position">Semua karyawan</td>{matrixDates.map(d=><td key={dateISO(d)} className="matrix-day-total">{records.filter(x=>matrixEmployees.some(person=>person.id===x.employee_id)&&x.work_date===dateISO(d)&&(x.check_in_at||['1','T','PS'].includes(x.attendance_code))).length}</td>)}{['present','off','permission','sick','leave','late','early','absent'].map(key=><td key={key} className={'matrix-total matrix-total-'+key}>{matrixTotals[key]}</td>)}</tr>{!matrixEmployees.length&&<tr><td colSpan={matrixDates.length+11} className="empty">Belum ada karyawan aktif.</td></tr>}</tbody></table></div>
      <div className="table-note"><AlertCircle size={14}/> Kode shift (P, S, MID, OFF, OPG) dikelola melalui jadwal. Klik pilihan kode untuk menyimpan langsung; jika absensi aktual sudah tercatat, klik sel untuk membuka koreksi. Ringkasan di kanan menghitung catatan absensi aktual pada periode aktif.</div>
    </section>}
    {isHR&&<div className="panel geofence-panel"><div className="geofence-copy"><div className="geofence-icon"><MapPin size={18}/></div><div><b>Pengaturan titik lokasi toko</b><small>{geofence?.is_configured?'Lokasi absensi aktif dengan radius '+geofence.radius_m+' meter.':'Titik lokasi toko belum diatur. Atur saat perangkat berada di area toko.'}</small></div></div><div className="geofence-controls"><label>Radius <select value={geofenceRadius} onChange={e=>setGeofenceRadius(Number(e.target.value))}><option value="50">50 meter</option><option value="75">75 meter</option><option value="100">100 meter</option><option value="150">150 meter</option><option value="200">200 meter</option><option value="300">300 meter</option><option value="500">500 meter</option></select></label><button className="primary" disabled={saving} onClick={onSetGeofence}><MapPin size={15}/> {geofence?.is_configured?'Perbarui titik toko':'Gunakan lokasi saat ini'}</button></div><small className="geofence-hint">Atur titik dari perangkat yang berada di toko. Browser akan meminta izin lokasi.</small></div>}
    {!isHR&&<section className="attendance-home">
      <div className="attendance-home-head"><div><span className="eyebrow">RINGKASAN HARI INI</span><h3>{todayLabel}</h3><p>{employee?.full_name||'Karyawan Toserba YOLA'}</p></div><span className={'attendance-day-state '+(completed?'done':own?.check_in_at?'progress':'waiting')}>{completed?'Selesai':own?.check_in_at?'Sedang bekerja':'Belum absen'}</span></div>
      <div className="attendance-steps">
        <div className={'attendance-step '+(own?.check_in_at?'step-done':'step-current')}><span className="attendance-step-icon"><Fingerprint size={18}/></span><div><small>ABSEN MASUK</small><b>{timeLabel(own?.check_in_at)}</b><span>{own?.check_in_at?'Waktu masuk berhasil tercatat':'Ambil foto dan verifikasi lokasi toko'}</span></div><i>{own?.check_in_at?'Tercatat':'Menunggu'}</i></div>
        <div className={'attendance-step '+(own?.check_out_at?'step-done':own?.check_in_at?'step-current':'step-locked')}><span className="attendance-step-icon"><Clock3 size={18}/></span><div><small>ABSEN PULANG</small><b>{timeLabel(own?.check_out_at)}</b><span>{own?.check_out_at?'Waktu pulang berhasil tercatat':own?.check_in_at?'Selesaikan shift dengan absen pulang':'Aktif setelah absen masuk'}</span></div><i>{own?.check_out_at?'Tercatat':own?.check_in_at?'Menunggu':'Terkunci'}</i></div>
      </div>
      <div className="attendance-home-actions">
        <button className="primary attendance-action-button" disabled={saving||!!own?.check_in_at||!geofence?.is_configured} onClick={()=>onOpenPunch('check_in')}><Camera size={18}/><span>Absen Masuk</span><small>{own?.check_in_at?'Sudah tercatat':'Foto + GPS toko'}</small></button>
        <button className="secondary attendance-action-button" disabled={saving||!own?.check_in_at||!!own?.check_out_at||!geofence?.is_configured} onClick={()=>onOpenPunch('check_out')}><LogOut size={18}/><span>Absen Pulang</span><small>{own?.check_out_at?'Sudah tercatat':own?.check_in_at?'Foto + GPS toko':'Menunggu absen masuk'}</small></button>
      </div>
      {!geofence?.is_configured?<div className="attendance-inline-alert"><AlertCircle size={16}/> Absensi belum dapat dilakukan karena lokasi toko belum diatur ADMIN/HRD.</div>:<div className="attendance-security-note"><ShieldCheck size={15}/><span>Absensi hanya dapat dilakukan di area Toserba YOLA. Foto dan titik GPS disimpan sebagai bukti kehadiran.</span></div>}
    </section>}
    <div className="panel table-panel attendance-record-panel"><div className="panel-head"><div><b>Riwayat absensi</b><small>{visibleRecords.length} dari {records.length} catatan pada periode aktif</small></div><div className="attendance-filters"><div className="search-box"><Search size={14}/><input value={recordSearch} onChange={e=>setRecordSearch(e.target.value)} placeholder="Cari nama / tanggal..."/></div><select className="filter-select" value={codeFilter} onChange={e=>setCodeFilter(e.target.value)}><option value="">Semua status</option>{STATUS.map(code=><option key={code} value={code}>{codeLabel[code]||code}</option>)}</select></div></div><div className="table-wrap"><table><thead><tr><th>TANGGAL</th>{isHR&&<th>NAMA</th>}<th>KODE</th><th>JAM MASUK</th><th>JAM PULANG</th><th>TERLAMBAT</th><th>CATATAN</th>{isHR&&<><th>BUKTI FOTO</th><th>AKSI</th></>}</tr></thead><tbody>{visibleRecords.map(x=><tr key={x.id}><td>{fmtDate(x.work_date)}</td>{isHR&&<td><b>{x.employees?.full_name||'—'}</b></td>}<td><CodePill code={x.attendance_code}/></td><td>{x.check_in_at?timeLabel(x.check_in_at):'—'}</td><td>{x.check_out_at?timeLabel(x.check_out_at):'—'}</td><td>{x.late_minutes?x.late_minutes+' mnt':'—'}</td><td>{x.note||'—'}</td>{isHR&&<><td><div className="evidence-links">{x.check_in_photo_path&&<button className="text-button" onClick={()=>onViewEvidence(x.check_in_photo_path)}>Masuk</button>}{x.check_out_photo_path&&<button className="text-button" onClick={()=>onViewEvidence(x.check_out_photo_path)}>Pulang</button>}{!x.check_in_photo_path&&!x.check_out_photo_path&&'—'}</div></td><td><button className="text-button" onClick={()=>onCorrect(x)}><Pencil size={13}/> Koreksi</button></td></>}</tr>)}{!visibleRecords.length&&<tr><td colSpan={isHR?9:6} className="empty">Belum ada data absensi pada periode ini.</td></tr>}</tbody></table></div></div>
  </>;
}

function PunchEvidenceModal({action,saving,onClose,onSubmit}){
  const [file,setFile]=useState(null);
  const [preview,setPreview]=useState('');
  const [fileError,setFileError]=useState('');
  useEffect(()=>{if(!file){setPreview('');return;}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
  const label=action==='check_in'?'Absen Masuk':'Absen Pulang';
  const chooseFile=e=>{const selected=e.target.files?.[0]||null;if(!selected){setFile(null);return;}if(!['image/jpeg','image/png','image/webp'].includes(selected.type)){setFile(null);setFileError('Format foto belum didukung. Gunakan JPG, PNG, atau WEBP.');return;}if(selected.size>6*1024*1024){setFile(null);setFileError('Ukuran foto terlalu besar. Maksimal 6 MB.');return;}setFileError('');setFile(selected);};
  return <div className="modal-backdrop" onClick={onClose}><div className="modal punch-evidence-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">VERIFIKASI KEHADIRAN</span><h3>{label}</h3></div><button className="icon-btn" onClick={onClose}><X/></button></div><div className="modal-form punch-modal-body"><div className="punch-modal-intro"><div className="punch-modal-icon"><Camera size={23}/></div><div><b>{action==='check_in'?'Selamat datang, selamat bertugas!':'Terima kasih, shift hari ini selesai.'}</b><span>Ambil foto terbaru sebagai bukti absensi. Pastikan wajah dan kondisi sekitar terlihat jelas.</span></div></div><label className="camera-picker punch-camera-picker">{preview?<><img src={preview} alt="Pratinjau foto absensi"/><span className="camera-change"><RefreshCw size={14}/> Ganti foto</span></>:<div><Camera size={32}/><b>Ambil foto sekarang</b><small>Ketuk untuk membuka kamera perangkat</small></div>}<input type="file" accept="image/jpeg,image/png,image/webp" capture="user" onChange={chooseFile}/></label>{file&&<div className="punch-file-meta"><CheckCircle2 size={15}/><span>{file.name}</span><b>{(file.size/1024/1024).toFixed(1)} MB</b></div>}{fileError&&<div className="alert error"><AlertCircle size={15}/>{fileError}</div>}<div className="punch-gps-card"><div><MapPin size={17}/></div><span><b>Verifikasi lokasi otomatis</b><small>GPS akan diambil saat tombol simpan ditekan. Absensi hanya diterima dalam radius toko yang ditetapkan.</small></span></div><div className="punch-modal-footer"><button type="button" className="secondary" onClick={onClose}>Batal</button><button className="primary" disabled={saving||!file} onClick={()=>onSubmit(file)}>{saving?'Memverifikasi GPS...':'Verifikasi GPS & simpan'}</button></div></div></div></div>;
}
function SchedulePage({schedules,employees,isHR,saving,onAdd,onBulk,onEdit,onDelete}){schedules=[...schedules].sort((a,b)=>a.work_date.localeCompare(b.work_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999));return <><div className="page-intro"><div><span className="eyebrow">PERENCANAAN SHIFT</span><h2>Jadwal kerja</h2><p>Kelola kode jadwal yang digunakan dalam lembar Excel Toserba YOLA.</p></div>{isHR&&<div className="button-row"><button className="secondary" onClick={onAdd}><Plus size={17}/> Satu jadwal</button><button className="primary" onClick={onBulk}><CalendarDays size={17}/> Jadwal massal</button></div>}</div><div className="shift-legend">{['P','S','MID','OFF','OPG'].map((x,i)=><div key={x}><b className={'shift-chip shift-'+x.toLowerCase()}>{x}</b><span>{['P','S','MID'].includes(x)?'Kode shift kerja':'Kode libur / pengganti'}</span></div>)}</div><div className="panel table-panel"><div className="panel-head"><div><b>Jadwal periode</b><small>{schedules.length} jadwal tersimpan</small></div></div><div className="table-wrap"><table><thead><tr><th>TANGGAL</th><th>NAMA KARYAWAN</th><th>KODE SHIFT</th><th>CATATAN</th>{isHR&&<th>AKSI</th>}</tr></thead><tbody>{schedules.map(x=><tr key={x.id}><td>{fmtDate(x.work_date)}</td><td><b>{x.employees?.full_name||'—'}</b></td><td><span className={'shift-chip shift-'+x.shift_code.toLowerCase()}>{x.shift_code}</span></td><td>{x.note||'—'}</td>{isHR&&<td><div className="button-row"><button className="text-button" disabled={saving} onClick={()=>onEdit(x)}>Edit</button><button className="text-button red-text" disabled={saving} onClick={()=>onDelete(x)}>Hapus</button></div></td>}</tr>)}{!schedules.length&&<tr><td colSpan={isHR?5:4} className="empty">Belum ada jadwal. HRD dapat menambahkan jadwal secara manual.</td></tr>}</tbody></table></div></div></>}
function EmployeeAccountInviteModal({employee,isAdmin,saving,onClose,onSubmit}){
  const [email,setEmail]=useState('');
  const [role,setRole]=useState(employee?.employment_type==='magang'?'magang':'karyawan');
  const submit=e=>{e.preventDefault();onSubmit({email,role});};
  const roles=employee?.employment_type==='magang'?[{value:'magang',label:'MAGANG'}]:isAdmin?[{value:'karyawan',label:'KARYAWAN'},{value:'hrd',label:'HRD'},{value:'admin',label:'ADMIN'}]:[{value:'karyawan',label:'KARYAWAN'}];
  return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">AKSES SISTEM INTERNAL</span><h3>Buat akun login karyawan</h3></div><button className="icon-btn" onClick={onClose} disabled={saving}><X/></button></div><form className="modal-form" onSubmit={submit}><div className="panel account-invite-summary"><b>{employee?.full_name}</b><small>{employee?.employee_code||'Tanpa kode karyawan'} · {employee?.employment_type==='magang'?'Peserta magang':'Karyawan'} aktif</small></div><Field label="Email untuk undangan"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" required/></Field><Field label="Hak akses"><select value={role} onChange={e=>setRole(e.target.value)}>{roles.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select></Field><div className="table-note"><Mail size={14}/> Sistem akan mengirim tautan undangan melalui email. Karyawan membuat kata sandi sendiri saat menerima undangan. {isAdmin?'ADMIN dapat membuat akun ADMIN, HRD, atau KARYAWAN.':'HRD hanya dapat membuat akun KARYAWAN.'}</div><div className="modal-actions"><button type="button" className="secondary" onClick={onClose} disabled={saving}>Batal</button><button type="submit" className="primary" disabled={saving||!email.trim()}><Mail size={16}/>{saving?'Mengirim undangan...':'Kirim undangan'}</button></div></form></div></div>;
}
function EmployeesPage({employees,accounts=[],accountError='',search,setSearch,onAdd,onEdit,onImport,onMove,onInvite,onToggleAccount,onSendRecovery,isAdmin,saving}){const filteredEmployees=employees.filter(x=>[x.full_name,x.employee_code,x.position,x.phone,x.employment_type,x.employment_status].some(value=>String(value||'').toLowerCase().includes(search.trim().toLowerCase())));const accountByEmployee=new Map(accounts.map(x=>[x.employee_id,x]));const accountCounts={total:employees.length,active:accountError?'—':employees.filter(x=>accountByEmployee.get(x.id)?.is_active===true).length,inactive:accountError?'—':employees.filter(x=>accountByEmployee.has(x.id)&&accountByEmployee.get(x.id)?.is_active===false).length,unlinked:accountError?'—':employees.filter(x=>!accountByEmployee.has(x.id)).length};return <><div className="page-intro"><div><span className="eyebrow">SUMBER DATA TIM</span><h2>Data karyawan</h2><p>Kelola karyawan tetap dan peserta magang Toserba YOLA.</p></div><div className="button-row"><label className="secondary file-button"><FileSpreadsheet size={16}/> Impor Excel<input type="file" accept=".xlsx,.xls" onChange={e=>onImport(e.target.files?.[0])} disabled={saving}/></label><button className="primary" onClick={onAdd}><Plus size={17}/> Tambah karyawan</button></div></div><div className="report-summary employee-account-summary"><div><small>TOTAL KARYAWAN</small><b>{accountCounts.total}</b></div><div><small>AKUN AKTIF</small><b>{accountCounts.active}</b></div><div><small>AKUN NONAKTIF</small><b>{accountCounts.inactive}</b></div><div><small>BELUM TERHUBUNG</small><b>{accountCounts.unlinked}</b></div></div><div className="panel table-panel"><div className="panel-head"><div><b>Daftar karyawan</b><small>{filteredEmployees.length} dari {employees.length} orang</small></div><div className="search-box"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama, kode, jabatan, kontak, status..."/></div></div><div className="table-wrap"><table><thead><tr><th>URUTAN</th><th>NAMA</th><th>KODE / JABATAN</th><th>STATUS</th><th>TANGGAL BERGABUNG</th><th>KONTAK</th><th>AKUN LOGIN</th><th>AKSI</th></tr></thead><tbody>{filteredEmployees.map(x=><tr key={x.id}><td><div className="order-controls"><button className="order-btn" title="Naikkan posisi" onClick={()=>onMove(x.id,-1)}><ArrowUp size={13}/></button><button className="order-btn" title="Turunkan posisi" onClick={()=>onMove(x.id,1)}><ArrowDown size={13}/></button></div></td><td><div className="employee-cell"><div className="avatar small">{initials(x.full_name)}</div><b>{x.full_name}</b></div></td><td>{x.employee_code||'—'} <span className="muted">/ {x.position||'—'}</span></td><td><span className={'soft-tag '+(x.employment_status==='aktif'?'green':'')}>{x.employment_type==='magang'?'Magang':'Karyawan'} • {x.employment_status}</span></td><td>{x.join_date?fmtDate(x.join_date):'—'}</td><td>{x.phone||'—'}</td><td>{(()=>{const account=accountByEmployee.get(x.id);return accountError?<span className="status-tag pending">Tidak dapat diperiksa</span>:account?<><span className={'status-tag '+(account.is_active?'approved':'rejected')}>{account.is_active?'Akun aktif':'Akun nonaktif'}</span><small className="muted">{String(account.role||'').toUpperCase()}</small>{account.email&&<small className="muted">{account.email}</small>}{account.email_confirmed===false&&<small className="status-tag pending">Undangan belum dikonfirmasi</small>}{account.email_confirmed&&<small className="muted">{account.last_sign_in_at?'Login terakhir: '+new Date(account.last_sign_in_at).toLocaleString('id-ID'):'Belum pernah login'}</small>}</>:<span className="status-tag pending">Belum ditautkan</span>;})()}</td><td><div className="button-row"><button className="text-button" onClick={()=>onEdit(x)}>Edit data</button>{!accountError&&!accountByEmployee.has(x.id)&&x.employment_status==='aktif'&&<button className="text-button account-invite-button" disabled={saving} onClick={()=>onInvite(x)}><UserPlus size={14}/> Buat akun</button>}{!accountError&&accountByEmployee.has(x.id)&&<button className="text-button account-invite-button" disabled={saving} onClick={()=>onToggleAccount(accountByEmployee.get(x.id),!accountByEmployee.get(x.id).is_active)}>{accountByEmployee.get(x.id).is_active?'Nonaktifkan akun':'Aktifkan akun'}</button>}{!accountError&&accountByEmployee.has(x.id)&&accountByEmployee.get(x.id).is_active&&<button className="text-button account-invite-button" disabled={saving} onClick={()=>onSendRecovery(accountByEmployee.get(x.id))}><Mail size={14}/> Reset password</button>}</div></td></tr>)}{!employees.length&&<tr><td colSpan="8" className="empty">{employees.length?'Tidak ada karyawan yang cocok dengan pencarian.':'Belum ada data karyawan. Tambahkan manual atau impor Excel.'}</td></tr>}</tbody></table></div><div className="table-note"><AlertCircle size={14}/> Impor Excel membaca nama dan jabatan dari sheet jadwal. Akun login harus ditautkan ke satu data karyawan; pembuatan akun tetap dilakukan melalui proses administrasi yang aman.{accountError&&<small className="muted"> Status akun belum dapat dibaca: {accountError}</small>}</div></div></>}
function ShiftSwapPage({requests,schedules,employee,isHR,saving,onAdd,onConfirm,onReview}){const own=employee?.id;const sorted=[...requests].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));const label={pending:'Menunggu konfirmasi rekan',awaiting_hr:'Menunggu ADMIN/HRD',approved:'Disetujui',rejected:'Ditolak'};const shift=(id,date)=>schedules.find(x=>x.employee_id===id&&x.work_date===date)?.shift_code||'—';return <><div className="page-intro"><div><span className="eyebrow">PENYESUAIAN JADWAL</span><h2>Tukar jadwal kerja</h2><p>Ajukan pertukaran shift dengan rekan kerja. Jadwal berubah setelah dikonfirmasi kedua pihak dan disetujui ADMIN/HRD.</p></div>{!isHR&&<button className="primary" onClick={onAdd}><ArrowLeftRight size={17}/> Ajukan tukar jadwal</button>}</div><div className="panel table-panel"><div className="panel-head"><div><b>Daftar pengajuan tukar jadwal</b><small>{sorted.length} pengajuan tercatat</small></div></div><div className="table-wrap"><table><thead><tr><th>TANGGAL</th><th>KARYAWAN</th><th>SHIFT ASAL</th><th>STATUS</th><th>ALASAN / CATATAN</th><th>AKSI</th></tr></thead><tbody>{sorted.map(x=>{const incoming=x.target_employee_id===own&&x.status==='pending';const canReview=isHR&&x.status==='awaiting_hr';return <tr key={x.id}><td>{fmtDate(x.work_date)}</td><td><b>{x.requester_name||x.requester?.full_name||'—'}</b><small className="muted"> ↔ {x.target_name||x.target?.full_name||'—'}</small></td><td>{x.requester_shift_code||shift(x.requester_employee_id,x.work_date)} ↔ {x.target_shift_code||shift(x.target_employee_id,x.work_date)}</td><td><span className={'status-tag '+(x.status==='approved'?'approved':x.status==='rejected'?'rejected':'pending')}>{label[x.status]||x.status}</span></td><td>{x.reason}{x.review_note&&<small className="muted">Catatan: {x.review_note}</small>}</td><td>{incoming?<button className="mini-approve" disabled={saving} onClick={()=>onConfirm(x)}>Konfirmasi</button>:canReview?<button className="mini-approve" disabled={saving} onClick={()=>onReview(x)}>Tinjau</button>:'—'}</td></tr>;})}{!sorted.length&&<tr><td colSpan="6" className="empty">Belum ada pengajuan tukar jadwal.</td></tr>}</tbody></table></div></div></>}
function LeavesPage({leaves,isHR,onAdd,onReview}){leaves=[...leaves].sort((a,b)=>a.start_date.localeCompare(b.start_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999));const decisions=leaves.filter(x=>!isHR&&x.status!=='pending').sort((a,b)=>String(b.reviewed_at||'').localeCompare(String(a.reviewed_at||'')));return <><div className="page-intro"><div><span className="eyebrow">PERMOHONAN KETIDAKHADIRAN</span><h2>Izin & cuti</h2><p>{isHR?'Tinjau pengajuan dan tentukan status persetujuan.':'Ajukan izin, sakit, atau cuti kepada HRD.'}</p></div>{!isHR&&<button className="primary" onClick={onAdd}><Plus size={17}/> Buat pengajuan</button>}</div>{!isHR&&decisions.length>0&&<div className="panel leave-notice-panel"><div className="panel-head"><div><b><Bell size={15}/> Pemberitahuan status pengajuan</b><small>{decisions.length} pengajuan sudah mendapat keputusan pada periode ini</small></div></div><div className="leave-notice-list">{decisions.map(x=><div className="leave-notice" key={x.id}><span className={'status-tag '+x.status}>{x.status==='approved'?'Disetujui':'Ditolak'}</span><div><b>{codeLabel[x.attendance_code]||x.attendance_code} · {fmtDate(x.start_date)} – {fmtDate(x.end_date)}</b><small>{x.review_note||'Pengajuan telah ditinjau oleh HRD.'}</small>{x.reviewed_at&&<small>Diputuskan {new Date(x.reviewed_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</small>}</div></div>)}</div></div>}<div className="panel table-panel"><div className="panel-head"><div><b>Riwayat pengajuan</b><small>{leaves.length} pengajuan pada periode ini</small></div></div><div className="table-wrap"><table><thead><tr>{isHR&&<th>NAMA</th>}<th>JENIS</th><th>PERIODE</th><th>ALASAN</th><th>STATUS</th>{!isHR&&<th>CATATAN HRD</th>}{isHR&&<th>AKSI</th>}</tr></thead><tbody>{leaves.map(x=><tr key={x.id}>{isHR&&<td><b>{x.employees?.full_name||'—'}</b></td>}<td><CodePill code={x.attendance_code}/></td><td>{fmtDate(x.start_date)} – {fmtDate(x.end_date)}</td><td>{x.reason}</td><td><span className={'status-tag '+x.status}>{x.status==='pending'?'Menunggu':x.status==='approved'?'Disetujui':'Ditolak'}</span></td>{!isHR&&<td>{x.review_note||'—'}</td>}{isHR&&<td>{x.status==='pending'?<div className="button-row"><button className="mini-approve" onClick={()=>onReview(x,'approved')}>Setujui</button><button className="mini-reject" onClick={()=>onReview(x,'rejected')}>Tolak</button></div>:'—'}</td>}</tr>)}{!leaves.length&&<tr><td colSpan={isHR?6:5} className="empty">Belum ada pengajuan izin atau cuti pada periode ini.</td></tr>}</tbody></table></div></div></>}

function CalendarPage({employees,schedules,attendance,range,isHR}){
  const dates=useMemo(()=>periodDates(range.start,range.end).map(d=>dateISO(d)),[range.start,range.end]);
  const [selectedDate,setSelectedDate]=useState('');
  useEffect(()=>{if(!dates.includes(selectedDate))setSelectedDate(dates[0]||'');},[dates,selectedDate]);
  const byDate=useMemo(()=>{const map=new Map();dates.forEach(d=>map.set(d,{schedule:[],attendance:[]}));(schedules||[]).forEach(x=>{if(map.has(x.work_date))map.get(x.work_date).schedule.push(x);});(attendance||[]).forEach(x=>{if(map.has(x.work_date))map.get(x.work_date).attendance.push(x);});return map;},[dates,schedules,attendance]);
  const selected=byDate.get(selectedDate)||{schedule:[],attendance:[]};
  const dayLabel=d=>new Date(d+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
  const statusFor=(personId)=>selected.attendance.find(x=>x.employee_id===personId);
  const shiftFor=(personId)=>selected.schedule.find(x=>x.employee_id===personId);
  return <><div className="page-intro"><div><span className="eyebrow">KALENDER OPERASIONAL</span><h2>Kalender kerja</h2><p>Jadwal dan catatan absensi dalam periode rekap tanggal 25 sampai 24.</p></div></div>
    <div className="calendar-layout">
      <div className="panel calendar-panel"><div className="calendar-period-head"><div><b>Periode {fmtDate(range.start)} – {fmtDate(range.end)}</b><small>{dates.length} hari dalam periode rekap</small></div><span className="soft-tag">{schedules.length} jadwal</span></div>
        <div className="calendar-date-grid">{dates.map(d=>{const info=byDate.get(d);const count=info.schedule.length;const hasAttendance=info.attendance.length>0;return <button type="button" key={d} className={'calendar-date '+(selectedDate===d?'active':'')+(hasAttendance?' has-record':'')} onClick={()=>setSelectedDate(d)}><b>{new Date(d+'T00:00:00').getDate()}</b><small>{new Date(d+'T00:00:00').toLocaleDateString('id-ID',{weekday:'short'})}</small><span>{count?count+' jadwal':hasAttendance?'Ada absensi':'—'}</span></button>;})}</div>
      </div>
      <div className="panel calendar-detail"><div className="calendar-detail-head"><div><span className="eyebrow">RINCIAN TANGGAL</span><h3>{selectedDate?dayLabel(selectedDate):'Pilih tanggal'}</h3></div><span className="soft-tag">{selected.schedule.length} jadwal</span></div>
        {employees.filter(e=>e.employment_status!=='nonaktif').map(person=>{const shift=shiftFor(person.id);const record=statusFor(person.id);if(!isHR&&person.id!==employees[0]?.id)return null;return <div className="calendar-person-row" key={person.id}><div><b>{person.full_name}</b><small>{shift?.note||' '}</small></div><div className="calendar-person-status">{shift?<span className="soft-tag">Shift {shift.shift_code}</span>:<span className="muted">Belum dijadwalkan</span>}{record?<span className={'status-tag '+(record.check_in_at?'approved':'pending')}>{record.attendance_code||'Tercatat'}{record.check_in_at?' · Masuk':''}</span>:<span className="muted">Belum ada absensi</span>}</div></div>;})}
        {!employees.length&&<div className="approval-empty">Belum ada data karyawan.</div>}
      </div>
    </div>
  </>;
}

function ReportsPage({employees,attendance,schedules,leaves,historyAttendance,historyLeaves,range,year,month}){
  const [filter,setFilter]=useState('');
  const trendPeriods=[3,2,1,0].map(offset=>{const period=periodRange(year,month-offset);const periodDatesList=periodDates(period.start,period.end);const periodAttendance=historyAttendance.filter(x=>x.work_date>=period.start&&x.work_date<=period.end);const periodLeaves=historyLeaves.filter(x=>x.status==='approved'&&x.end_date>=period.start&&x.start_date<=period.end);const metrics=employees.map(e=>{const records=periodAttendance.filter(x=>x.employee_id===e.id);const codesByDate=new Map(records.map(x=>[x.work_date,x.attendance_code]));const approved=new Map();periodLeaves.filter(x=>x.employee_id===e.id).forEach(x=>periodDates(x.start_date<period.start?period.start:x.start_date,x.end_date>period.end?period.end:x.end_date).forEach(d=>approved.set(dateISO(d),x.attendance_code)));const codes=periodDatesList.map(d=>codesByDate.get(dateISO(d))||approved.get(dateISO(d))||'');return {present:codes.filter((code,index)=>['1','T','PS'].includes(code)||(!code&&records.some(r=>r.work_date===dateISO(periodDatesList[index])&&r.check_in_at))).length,late:records.filter(x=>Number(x.late_minutes)>0).length,lateMinutes:records.reduce((n,x)=>n+(Number(x.late_minutes)||0),0),early:records.filter(x=>Number(x.early_leave_minutes)>0).length,earlyMinutes:records.reduce((n,x)=>n+(Number(x.early_leave_minutes)||0),0),permission:codes.filter(x=>['I','SB','IK'].includes(x)).length,sick:codes.filter(x=>['SD','CD'].includes(x)).length,leave:codes.filter(x=>['C','CH'].includes(x)).length,absent:codes.filter(x=>x==='M').length};});return {key:period.end.slice(0,7),label:MONTHS[Number(period.end.slice(5,7))-1]+' '+period.end.slice(0,4),...metrics.reduce((acc,x)=>Object.fromEntries(Object.keys(acc).map(k=>[k,acc[k]+x[k]])),{present:0,late:0,lateMinutes:0,early:0,earlyMinutes:0,permission:0,sick:0,leave:0,absent:0})};});
  const selectedEmployee=employees.find(e=>e.id===filter)||null;
  const employeeTrend=selectedEmployee?trendPeriods.map(period=>{const periodRangeValue=periodRange(year,month-([3,2,1,0][trendPeriods.indexOf(period)]));const records=historyAttendance.filter(x=>x.employee_id===selectedEmployee.id&&x.work_date>=periodRangeValue.start&&x.work_date<=periodRangeValue.end);const approved=historyLeaves.filter(x=>x.employee_id===selectedEmployee.id&&x.status==='approved'&&x.end_date>=periodRangeValue.start&&x.start_date<=periodRangeValue.end);const days=periodDates(periodRangeValue.start,periodRangeValue.end);const codeFor=day=>{const key=dateISO(day);const record=records.find(x=>x.work_date===key);if(record?.attendance_code)return record.attendance_code;if(record?.check_in_at)return '1';const leave=approved.find(x=>x.start_date<=key&&x.end_date>=key);return leave?.attendance_code||'';};const codes=days.map(codeFor);return {...period,present:codes.filter(x=>['1','T','PS'].includes(x)).length,lateDays:records.filter(x=>Number(x.late_minutes)>0).length,lateMinutes:records.reduce((n,x)=>n+(Number(x.late_minutes)||0),0),earlyDays:records.filter(x=>Number(x.early_leave_minutes)>0).length,earlyMinutes:records.reduce((n,x)=>n+(Number(x.early_leave_minutes)||0),0),permission:codes.filter(x=>['I','SB','IK'].includes(x)).length,sick:codes.filter(x=>['SD','CD'].includes(x)).length,leave:codes.filter(x=>['C','CH'].includes(x)).length,absent:codes.filter(x=>x==='M').length};}):[];
  const selectedCurrent=employeeTrend[3]||null,selectedPrevious=employeeTrend[2]||null;
  const currentTrend=trendPeriods[3],previousTrend=trendPeriods[2];
  const trendMax=Math.max(1,...trendPeriods.map(x=>x.lateMinutes));
  const delta=(current,previous)=>current-previous;
  const punctuality=employees.map(e=>{
    const records=attendance.filter(x=>x.employee_id===e.id);
    const lateRecords=records.filter(x=>Number(x.late_minutes)>0);
    const earlyRecords=records.filter(x=>Number(x.early_leave_minutes)>0);
    return {id:e.id,name:e.full_name,position:e.position||'—',lateDays:lateRecords.length,lateMinutes:lateRecords.reduce((n,x)=>n+(Number(x.late_minutes)||0),0),earlyDays:earlyRecords.length,earlyMinutes:earlyRecords.reduce((n,x)=>n+(Number(x.early_leave_minutes)||0),0)};
  });
  const totalLate=punctuality.reduce((n,x)=>n+x.lateMinutes,0),totalEarly=punctuality.reduce((n,x)=>n+x.earlyMinutes,0);
  const completedWork=attendance.filter(x=>x.check_in_at&&x.check_out_at).map(x=>({...x,workMinutes:Math.max(0,Math.round((new Date(x.check_out_at)-new Date(x.check_in_at))/60000))}));
  const totalWorkMinutes=completedWork.reduce((n,x)=>n+x.workMinutes,0);
  const workByEmployee=employees.map(e=>{const items=completedWork.filter(x=>x.employee_id===e.id);const minutes=items.reduce((n,x)=>n+x.workMinutes,0);return {id:e.id,name:e.full_name,days:items.length,minutes};}).filter(x=>x.days).sort((a,b)=>b.minutes-a.minutes||a.name.localeCompare(b.name));
  const durationLabel=minutes=>Math.floor(minutes/60)+' jam '+String(minutes%60).padStart(2,'0')+' menit';
  const lateDays=punctuality.reduce((n,x)=>n+x.lateDays,0),earlyDays=punctuality.reduce((n,x)=>n+x.earlyDays,0);
  const ranking=[...punctuality].filter(x=>x.lateMinutes>0||x.earlyMinutes>0).sort((a,b)=>b.lateMinutes-a.lateMinutes||b.earlyMinutes-a.earlyMinutes||a.name.localeCompare(b.name));

  const rows=employees.filter(e=>!filter||e.id===filter);
  const dates=periodDates(range.start,range.end);
  const summaryCodes=['C','I','SD','SB','T','M','PS','IK','CH','CD','OP'];
  const buildCodes=e=>{
    const rec=attendance.filter(x=>x.employee_id===e.id);
    const byDate=new Map(rec.map(x=>[x.work_date,x.attendance_code]));
    const bySchedule=new Map(schedules.filter(x=>x.employee_id===e.id).map(x=>[x.work_date,x.shift_code]));
    const byApprovedLeave=new Map();
    leaves.filter(x=>x.employee_id===e.id&&x.status==='approved').forEach(x=>periodDates(x.start_date,x.end_date).forEach(d=>byApprovedLeave.set(dateISO(d),x.attendance_code)));
    return dates.map(d=>{const key=dateISO(d);const actual=byDate.get(key);const approved=byApprovedLeave.get(key);const shift=bySchedule.get(key);return actual||approved||(shift==='OFF'?'OFF':shift==='OPG'?'OP':'');});
  };
  const evaluations=rows.map(e=>{
    const codes=buildCodes(e);
    const countAny=list=>codes.filter(code=>list.includes(code)).length;
    const rec=attendance.filter(x=>x.employee_id===e.id);
    const late=rec.filter(x=>Number(x.late_minutes)>0);
    const early=rec.filter(x=>Number(x.early_leave_minutes)>0);
    return {id:e.id,name:e.full_name,position:e.position||'—',present:codes.filter((code,index)=>['1','T','PS'].includes(code)||(!code&&rec.some(x=>x.work_date===dateISO(dates[index])&&x.check_in_at))).length,lateDays:late.length,lateMinutes:late.reduce((n,x)=>n+(Number(x.late_minutes)||0),0),earlyDays:early.length,earlyMinutes:early.reduce((n,x)=>n+(Number(x.early_leave_minutes)||0),0),permission:countAny(['I','SB','IK']),sick:countAny(['SD','CD']),leave:countAny(['C','CH']),absent:countAny(['M'])};
  });
  const exportExcel=()=>{
    const matrix=[['TOSERBA YOLA — REKAP ABSENSI'],['Periode',fmtDate(range.start)+' sampai '+fmtDate(range.end)],[],['No','Nama','Jabatan',...dates.map(d=>d.getDate()),'JML',...summaryCodes]];
    rows.forEach((e,i)=>{
      const rec=attendance.filter(x=>x.employee_id===e.id);
      const codes=buildCodes(e);
      const counts=summaryCodes.map(code=>codes.filter(x=>x===code).length);
      matrix.push([i+1,e.full_name,e.position||'',...codes,rec.filter(x=>x.attendance_code==='1'||x.check_in_at).length,...counts]);
    });
    const attendanceRows=[['Tanggal','Nama Karyawan','Kode','Jam Masuk','Jam Pulang','Terlambat (menit)','Pulang Cepat (menit)','Catatan']];
    [...attendance].filter(x=>!filter||x.employee_id===filter).sort((a,b)=>a.work_date.localeCompare(b.work_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999)).forEach(x=>attendanceRows.push([x.work_date,x.employees?.full_name||'—',x.attendance_code||'',x.check_in_at?new Date(x.check_in_at).toLocaleTimeString('id-ID'):'',x.check_out_at?new Date(x.check_out_at).toLocaleTimeString('id-ID'):'',x.late_minutes||0,x.early_leave_minutes||0,x.note||'']));
    const scheduleRows=[['Tanggal','Nama Karyawan','Kode Shift','Catatan']];
    [...schedules].filter(x=>!filter||x.employee_id===filter).sort((a,b)=>a.work_date.localeCompare(b.work_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999)).forEach(x=>scheduleRows.push([x.work_date,x.employees?.full_name||'—',x.shift_code,x.note||'']));
    const leaveRows=[['Nama Karyawan','Jenis','Tanggal Mulai','Tanggal Selesai','Alasan','Status']];
    [...leaves].filter(x=>!filter||x.employee_id===filter).sort((a,b)=>a.start_date.localeCompare(b.start_date)||(Number(a.employees?.display_order)||9999)-(Number(b.employees?.display_order)||9999)).forEach(x=>leaveRows.push([x.employees?.full_name||'—',x.attendance_code,x.start_date,x.end_date,x.reason||'',x.status]));
    const wb=XLSX.utils.book_new();
    const addSheet=(name,data,widths)=>{const ws=XLSX.utils.aoa_to_sheet(data);ws['!cols']=widths.map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,name);};
    addSheet('REKAP',matrix,[7,25,18,...dates.map(()=>5),8,...summaryCodes.map(()=>6)]);
    addSheet('ABSENSI',attendanceRows,[14,26,10,14,14,17,21,32]);
    addSheet('JADWAL',scheduleRows,[14,26,14,32]);
    addSheet('IZIN CUTI',leaveRows,[26,10,14,14,38,14]);
    const punctualityRows=[['Nama Karyawan','Jabatan','Hari Terlambat','Total Menit Terlambat','Hari Pulang Cepat','Total Menit Pulang Cepat'],...punctuality.filter(x=>!filter||x.id===filter).map(x=>[x.name,x.position,x.lateDays,x.lateMinutes,x.earlyDays,x.earlyMinutes])];
    addSheet('TERLAMBAT PULANG',punctualityRows,[26,18,16,23,20,25]);
    const evaluationRows=[['Nama Karyawan','Jabatan','Hadir','Hari Terlambat','Menit Terlambat','Hari Pulang Cepat','Menit Pulang Cepat','Izin','Sakit','Cuti','Mangkir'],...evaluations.map(x=>[x.name,x.position,x.present,x.lateDays,x.lateMinutes,x.earlyDays,x.earlyMinutes,x.permission,x.sick,x.leave,x.absent])];
    addSheet('EVALUASI BULANAN',evaluationRows,[26,18,12,17,20,20,23,12,12,12,12]);
    const workRows=[['Nama Karyawan','Hari dengan masuk & pulang lengkap','Total durasi tercatat (menit)','Total durasi tercatat'],...workByEmployee.filter(x=>!filter||x.id===filter).map(x=>[x.name,x.days,x.minutes,durationLabel(x.minutes)])];
    addSheet('DURASI KERJA',workRows,[26,34,30,24]);
    XLSX.writeFile(wb,'Rekap-Absensi-YOLA-'+year+'-'+String(month).padStart(2,'0')+'.xlsx');
  };
  return <><div className="page-intro"><div><span className="eyebrow">LAPORAN PERIODIK</span><h2>Rekap absensi</h2><p>Format matriks harian dengan siklus tanggal 25 sampai 24.</p></div><button className="primary" onClick={exportExcel}><Download size={17}/> Unduh Excel</button></div><div className="report-summary"><div><small>PERIODE</small><b>{fmtDate(range.start)} – {fmtDate(range.end)}</b></div><div><small>KARYAWAN</small><b>{employees.length}</b></div><div><small>CATATAN ABSENSI</small><b>{attendance.length}</b></div><div><small>JADWAL TERSIMPAN</small><b>{schedules.length}</b></div></div>
    <section className="punctuality-section">
      <div className="section-heading"><div><span className="eyebrow">RINGKASAN JAM KERJA</span><h3>Durasi kerja tercatat</h3><p>Durasi dihitung dari selisih jam masuk dan jam pulang yang keduanya tersedia. Belum dikurangi waktu istirahat dan bukan perhitungan lembur.</p></div></div>
      <div className="punctuality-summary">
        <div className="panel punctuality-stat"><span className="punctuality-icon"><Clock3 size={18}/></span><small>TOTAL DURASI TERCATAT</small><b>{durationLabel(totalWorkMinutes)}</b><span>{completedWork.length} hari absensi lengkap</span></div>
        <div className="panel punctuality-stat"><span className="punctuality-icon"><Users size={18}/></span><small>KARYAWAN DENGAN ABSENSI LENGKAP</small><b>{workByEmployee.length} <em>orang</em></b><span>Pada periode {fmtDate(range.start)} – {fmtDate(range.end)}</span></div>
      </div>
      <div className="panel table-panel punctuality-table"><div className="panel-head"><div><b>Durasi per karyawan</b><small>Hanya catatan yang memiliki jam masuk dan jam pulang.</small></div></div>
        <div className="table-wrap"><table><thead><tr><th>NAMA KARYAWAN</th><th>HARI LENGKAP</th><th>TOTAL DURASI</th></tr></thead><tbody>
          {workByEmployee.map(x=><tr key={x.id}><td><b>{x.name}</b></td><td>{x.days}</td><td><b>{durationLabel(x.minutes)}</b></td></tr>)}
          {!workByEmployee.length&&<tr><td colSpan="3" className="empty">Belum ada catatan masuk dan pulang lengkap pada periode ini.</td></tr>}
        </tbody></table></div>
      </div>
    </section>
    <section className="punctuality-section">
      <div className="section-heading"><div><span className="eyebrow">EVALUASI KEDISIPLINAN</span><h3>Keterlambatan & pulang cepat</h3><p>Perhitungan berdasarkan menit yang tercatat pada absensi periode ini.</p></div></div>
      <div className="punctuality-summary">
        <div className="panel punctuality-stat"><span className="punctuality-icon late"><Clock3 size={18}/></span><small>TOTAL MENIT TERLAMBAT</small><b>{totalLate.toLocaleString('id-ID')} <em>menit</em></b><span>{lateDays} kejadian keterlambatan</span></div>
        <div className="panel punctuality-stat"><span className="punctuality-icon early"><LogOut size={18}/></span><small>TOTAL MENIT PULANG CEPAT</small><b>{totalEarly.toLocaleString('id-ID')} <em>menit</em></b><span>{earlyDays} kejadian pulang cepat</span></div>
      </div>
      <div className="panel table-panel punctuality-table"><div className="panel-head"><div><b>Rincian per karyawan</b><small>Diurutkan berdasarkan total menit keterlambatan tertinggi.</small></div></div>
        <div className="table-wrap"><table><thead><tr><th>NAMA KARYAWAN</th><th>HARI TERLAMBAT</th><th>MENIT TERLAMBAT</th><th>HARI PULANG CEPAT</th><th>MENIT PULANG CEPAT</th></tr></thead><tbody>
          {ranking.map(x=><tr key={x.id}><td><b>{x.name}</b><small className="punctuality-position">{x.position}</small></td><td>{x.lateDays||'—'}</td><td><b className={x.lateMinutes?'red-text':''}>{x.lateMinutes?x.lateMinutes+' menit':'—'}</b></td><td>{x.earlyDays||'—'}</td><td><b>{x.earlyMinutes?x.earlyMinutes+' menit':'—'}</b></td></tr>)}
          {!ranking.length&&<tr><td colSpan="5" className="empty">Belum ada data keterlambatan atau pulang cepat pada periode ini.</td></tr>}
        </tbody></table></div>
      </div>
    </section>
    <section className="trend-section">
      <div className="section-heading"><div><span className="eyebrow">PERBANDINGAN 4 PERIODE</span><h3>Tren kedisiplinan bulanan</h3><p>Setiap periode dihitung dari tanggal 25 sampai 24. Perbandingan bulan terakhir menggunakan periode sebelumnya.</p></div></div>
      <div className="trend-grid">
        <div className="panel trend-panel"><div className="trend-panel-title"><b>Menit keterlambatan</b><small>Semakin rendah semakin baik</small></div><div className="trend-bars">{trendPeriods.map(x=><div className="trend-bar-item" key={x.key}><b>{x.lateMinutes.toLocaleString('id-ID')}</b><div className="trend-bar-track"><i style={{height:(x.lateMinutes/trendMax*100)+'%'}}/></div><small>{x.label}</small></div>)}</div></div>
        <div className="panel trend-panel"><div className="trend-panel-title"><b>Perubahan periode terakhir</b><small>{currentTrend.label} dibanding {previousTrend.label}</small></div><div className="trend-deltas">{[{label:'Menit terlambat',value:delta(currentTrend.lateMinutes,previousTrend.lateMinutes),unit:'menit'},{label:'Kejadian pulang cepat',value:delta(currentTrend.early,previousTrend.early),unit:'kali'},{label:'Mangkir',value:delta(currentTrend.absent,previousTrend.absent),unit:'hari'}].map(x=><div key={x.label}><span>{x.label}</span><b className={x.value>0?'red-text':x.value<0?'green-text':''}>{x.value>0?'+':''}{x.value} {x.unit}</b></div>)}</div><p className="trend-footnote">Angka minus berarti jumlah kejadian menurun dibanding periode sebelumnya.</p></div>
      </div>
      <div className="panel table-panel trend-table"><div className="table-wrap"><table><thead><tr><th>PERIODE</th><th>HADIR</th><th>MENIT TELAT</th><th>PULANG CEPAT</th><th>IZIN</th><th>SAKIT</th><th>CUTI</th><th>MANGKIR</th></tr></thead><tbody>{trendPeriods.map(x=><tr key={x.key}><td><b>{x.label}</b></td><td>{x.present}</td><td>{x.lateMinutes}</td><td>{x.early}</td><td>{x.permission}</td><td>{x.sick}</td><td>{x.leave}</td><td>{x.absent}</td></tr>)}</tbody></table></div></div>
    </section>
    <section className="employee-detail-section">
      <div className="section-heading employee-detail-heading"><div><span className="eyebrow">RIWAYAT INDIVIDU</span><h3>Evaluasi per karyawan</h3><p>Pilih satu karyawan untuk melihat perubahan hasil absensi selama empat periode.</p></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Pilih karyawan</option>{employees.map(e=><option key={e.id} value={e.id}>{e.full_name}</option>)}</select></div>
      {selectedEmployee?<><div className="employee-detail-stats"><div className="panel employee-detail-stat"><small>HADIR PERIODE INI</small><b>{selectedCurrent?.present||0} <em>hari</em></b></div><div className="panel employee-detail-stat"><small>MENIT TERLAMBAT</small><b>{selectedCurrent?.lateMinutes||0} <em>menit</em></b></div><div className="panel employee-detail-stat"><small>PULANG CEPAT</small><b>{selectedCurrent?.earlyDays||0} <em>kejadian</em></b></div><div className="panel employee-detail-stat"><small>MANGKIR</small><b>{selectedCurrent?.absent||0} <em>hari</em></b></div></div>
      <div className="panel table-panel employee-detail-table"><div className="panel-head"><div><b>{selectedEmployee.full_name}</b><small>{selectedEmployee.position||'Jabatan belum diisi'} · Perbandingan empat periode</small></div></div><div className="table-wrap"><table><thead><tr><th>PERIODE</th><th>HADIR</th><th>HARI TELAT</th><th>MENIT TELAT</th><th>PULANG CEPAT</th><th>IZIN</th><th>SAKIT</th><th>CUTI</th><th>MANGKIR</th></tr></thead><tbody>{employeeTrend.map(x=><tr key={x.key}><td><b>{x.label}</b></td><td>{x.present}</td><td>{x.lateDays}</td><td>{x.lateMinutes}</td><td>{x.earlyDays}</td><td>{x.permission}</td><td>{x.sick}</td><td>{x.leave}</td><td><b className={x.absent?'red-text':''}>{x.absent}</b></td></tr>)}</tbody></table></div><div className="table-note"><AlertCircle size={14}/> Data mengikuti catatan absensi dan pengajuan yang disetujui. Perubahan jumlah hari perlu dibaca bersama jadwal kerja karyawan.</div></div>
      <div className="employee-period-compare"><b>Perubahan periode terakhir</b><span>{selectedCurrent?.label} dibanding {selectedPrevious?.label}</span><div>{[{label:'Menit terlambat',value:(selectedCurrent?.lateMinutes||0)-(selectedPrevious?.lateMinutes||0),unit:'menit'},{label:'Kejadian pulang cepat',value:(selectedCurrent?.earlyDays||0)-(selectedPrevious?.earlyDays||0),unit:'kali'},{label:'Mangkir',value:(selectedCurrent?.absent||0)-(selectedPrevious?.absent||0),unit:'hari'}].map(x=><p key={x.label}><span>{x.label}</span><strong className={x.value>0?'red-text':x.value<0?'green-text':''}>{x.value>0?'+':''}{x.value} {x.unit}</strong></p>)}</div></div></>:<div className="panel employee-detail-empty">Pilih nama karyawan untuk menampilkan riwayat evaluasi individual.</div>}
    </section>
    <section className="evaluation-section">
      <div className="section-heading"><div><span className="eyebrow">RINGKASAN PER KARYAWAN</span><h3>Evaluasi bulanan</h3><p>Ringkasan jumlah hari berdasarkan kode rekap dan menit keterlambatan/pulang cepat yang tercatat.</p></div></div>
      <div className="panel table-panel evaluation-table"><div className="table-wrap"><table><thead><tr><th>NAMA KARYAWAN</th><th>HADIR</th><th>TERLAMBAT</th><th>MENIT TELAT</th><th>PULANG CEPAT</th><th>MENIT PC</th><th>IZIN</th><th>SAKIT</th><th>CUTI</th><th>MANGKIR</th></tr></thead><tbody>
        {evaluations.map(x=><tr key={x.id}><td><b>{x.name}</b><small className="punctuality-position">{x.position}</small></td><td>{x.present}</td><td>{x.lateDays}</td><td>{x.lateMinutes}</td><td>{x.earlyDays}</td><td>{x.earlyMinutes}</td><td>{x.permission}</td><td>{x.sick}</td><td>{x.leave}</td><td><b className={x.absent?'red-text':''}>{x.absent}</b></td></tr>)}
        {!evaluations.length&&<tr><td colSpan="10" className="empty">Tidak ada data karyawan.</td></tr>}
      </tbody></table></div><div className="table-note"><AlertCircle size={14}/> Hadir mencakup kode hadir, telat, dan pulang sebelum waktunya. Izin, sakit, cuti, dan mangkir mengikuti kode pada matriks rekap; hari OFF dan OPG tidak dihitung sebagai ketidakhadiran.</div></div>
    </section><div className="panel table-panel"><div className="panel-head"><div><b>Matriks rekap karyawan</b><small>Pengajuan yang disetujui otomatis masuk ke rekap; status aktual tetap diutamakan.</small></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Semua karyawan</option>{employees.map(e=><option key={e.id} value={e.id}>{e.full_name}</option>)}</select></div><div className="table-wrap matrix-wrap"><table className="matrix"><thead><tr><th className="sticky-name">NAMA</th><th>JABATAN</th>{dates.map((d,i)=><th key={i}>{d.getDate()}</th>)}<th>JML</th>{summaryCodes.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(e=>{const rec=attendance.filter(x=>x.employee_id===e.id);const codes=buildCodes(e);const count=code=>codes.filter(x=>x===code).length;return <tr key={e.id}><td className="sticky-name"><b>{e.full_name}</b></td><td>{e.position||'—'}</td>{codes.map((code,i)=><td key={i}>{code&&<CodePill code={code}/>}</td>)}<td><b>{rec.filter(x=>x.check_in_at||x.attendance_code==='1').length}</b></td>{summaryCodes.map(code=><td key={code}>{count(code)||''}</td>)}</tr>;})}{!rows.length&&<tr><td colSpan={dates.length+15} className="empty">Tidak ada karyawan.</td></tr>}</tbody></table></div><div className="table-note"><AlertCircle size={14}/> File Excel berisi 6 sheet termasuk keterlambatan/pulang cepat dan evaluasi bulanan. Rekap menggunakan urutan karyawan yang sudah ditetapkan.</div></div></>;
}
function Modal({type,employees,colleagues=[],initialEmployee,initialAttendance,initialSchedule,initialLeave,initialSwap,onClose,onEmployee,onAttendanceCorrection,onSchedule,onBulkSchedule,onLeave,onShiftSwap,onReviewLeave,onReviewSwap,saving}){const [selectedIds,setSelectedIds]=useState([]);const [employeeOffsets,setEmployeeOffsets]=useState({});const [employeePatterns,setEmployeePatterns]=useState({});const [previewConfirmed,setPreviewConfirmed]=useState(false);const [form,setForm]=useState({review_note:'',swap_decision:'approved',target_employee_id:colleagues[0]?.employee_id||'',work_date:today(),full_name:initialEmployee?.full_name||'',employee_code:initialEmployee?.employee_code||'',position:initialEmployee?.position||'',employment_type:initialEmployee?.employment_type||'karyawan',employment_status:initialEmployee?.employment_status||'aktif',join_date:initialEmployee?.join_date||today(),phone:initialEmployee?.phone||'',employee_id:initialSchedule?.employee_id||employees[0]?.id||'',work_date:initialSchedule?.work_date||today(),shift_code:initialSchedule?.shift_code||'P',schedule_mode:'single',shift_pattern:'P,S,MID,OFF',cycle_offset:0,attendance_code:initialAttendance?.attendance_code||'1',check_in_at:toLocalInput(initialAttendance?.check_in_at),check_out_at:toLocalInput(initialAttendance?.check_out_at),late_minutes:initialAttendance?.late_minutes||0,early_leave_minutes:initialAttendance?.early_leave_minutes||0,note:initialAttendance?.note||'',start_date:today(),end_date:today(),weekdays:['0','1','2','3','4','5','6'],reason:''});const set=(k,v)=>{setPreviewConfirmed(false);setForm(p=>({...p,[k]:v}));};const patternPreview=(form.schedule_mode==='rotating'?String(form.shift_pattern||'').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean):[form.shift_code]);const patternForEmployee=id=>(form.schedule_mode==='rotating'?String(String(employeePatterns[id]||'').trim()?employeePatterns[id]:form.shift_pattern||'').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean):[form.shift_code]);const previewDates=(()=>{if(type!=='bulk-schedule'||!form.start_date||!form.end_date||form.end_date<form.start_date)return[];const out=[];const d=new Date(form.start_date+'T00:00:00');const end=new Date(form.end_date+'T00:00:00');while(d<=end){if(form.weekdays.includes(String(d.getDay())))out.push(dateISO(d));d.setDate(d.getDate()+1);}return out;})();
const previewRows=selectedIds.flatMap(id=>{const emp=employees.find(x=>x.id===id);const p=patternForEmployee(id);const offset=Math.max(0,Math.min(p.length-1,Number(employeeOffsets[id]??form.cycle_offset)||0));return previewDates.slice(0,Math.max(1,Math.ceil(12/Math.max(selectedIds.length,1)))).map((date,i)=>({id:id+'|'+date,name:emp?.full_name||'Karyawan',date,shift:p.length?p[(i+offset)%p.length]:'—'}));}).slice(0,12);const title=type==='review-shift-swap'?'Keputusan tukar jadwal':type==='shift-swap'?'Ajukan tukar jadwal':type==='review-leave'?'Keputusan pengajuan':type==='employee'?'Tambah karyawan':type==='employee-edit'?'Edit data karyawan':type==='attendance-correction'?'Koreksi absensi':type==='schedule-edit'?'Edit jadwal kerja':type==='schedule'?'Tambah jadwal kerja':type==='bulk-schedule'?'Atur jadwal massal':'Pengajuan izin / cuti';const submit=e=>{e.preventDefault();if(type==='employee'||type==='employee-edit')onEmployee(form,initialEmployee?.id);else if(type==='attendance-correction')onAttendanceCorrection(form,initialAttendance);else if(type==='schedule'||type==='schedule-edit')onSchedule(form);else if(type==='bulk-schedule')onBulkSchedule({...form,employee_offsets:employeeOffsets,employee_patterns:employeePatterns},selectedIds);else if(type==='review-leave')onReviewLeave(form.review_note);else if(type==='review-shift-swap')onReviewSwap(form.swap_decision==='approved',form.review_note);else if(type==='shift-swap')onShiftSwap(form);else onLeave(form);};return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">TOSERBA YOLA</span><h3>{title}</h3></div><button className="icon-btn" onClick={onClose}><X/></button></div><form onSubmit={submit} className="modal-form">{(type==='employee'||type==='employee-edit')?<><Field label="Nama lengkap"><input value={form.full_name} onChange={e=>set('full_name',e.target.value)} required/></Field><div className="form-grid"><Field label="Kode karyawan"><input value={form.employee_code} onChange={e=>set('employee_code',e.target.value)} placeholder="Opsional"/></Field><Field label="Jabatan"><input value={form.position} onChange={e=>set('position',e.target.value)} placeholder="Contoh: SC / MD"/></Field></div><div className="form-grid"><Field label="Jenis"><select value={form.employment_type} onChange={e=>set('employment_type',e.target.value)}><option value="karyawan">Karyawan</option><option value="magang">Magang</option></select></Field><Field label="Status"><select value={form.employment_status} onChange={e=>set('employment_status',e.target.value)}><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select></Field><Field label="Tanggal bergabung"><input type="date" value={form.join_date} onChange={e=>set('join_date',e.target.value)}/></Field></div><Field label="Nomor HP"><input value={form.phone} onChange={e=>set('phone',e.target.value)}/></Field></>:type==='attendance-correction'?<><div className="soft-tag">{initialAttendance?.employees?.full_name||'Karyawan'} • {initialAttendance?.work_date?fmtDate(initialAttendance.work_date):''}</div><Field label="Kode / status absensi"><select value={form.attendance_code} onChange={e=>set('attendance_code',e.target.value)}>{STATUS.map(x=><option key={x} value={x}>{x} — {codeLabel[x]||x}</option>)}</select></Field><div className="form-grid"><Field label="Jam masuk"><input type="datetime-local" value={form.check_in_at} onChange={e=>set('check_in_at',e.target.value)}/></Field><Field label="Jam pulang"><input type="datetime-local" value={form.check_out_at} onChange={e=>set('check_out_at',e.target.value)}/></Field></div><div className="form-grid"><Field label="Menit terlambat"><input type="number" min="0" step="1" value={form.late_minutes} onChange={e=>set('late_minutes',e.target.value)}/></Field><Field label="Menit pulang awal"><input type="number" min="0" step="1" value={form.early_leave_minutes} onChange={e=>set('early_leave_minutes',e.target.value)}/></Field></div><Field label="Catatan absensi"><textarea rows="2" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Catatan yang tampil di rekap"/></Field><Field label="Alasan koreksi (wajib)"><textarea rows="3" value={form.reason} onChange={e=>set('reason',e.target.value)} placeholder="Contoh: karyawan lupa absen pulang, dikonfirmasi kepala toko." required/></Field><small className="muted">Perubahan disimpan bersama nama HRD/Admin dan nilai sebelum-sesudah pada log aktivitas.</small></>:type==='shift-swap'?<><Field label="Tukar shift dengan"><select value={form.target_employee_id} onChange={e=>set('target_employee_id',e.target.value)} required><option value="">Pilih rekan kerja</option>{colleagues.map(x=><option key={x.employee_id} value={x.employee_id}>{x.full_name}</option>)}</select></Field><Field label="Tanggal jadwal"><input type="date" min={today()} value={form.work_date} onChange={e=>set('work_date',e.target.value)} required/></Field><Field label="Alasan pengajuan"><textarea rows="3" value={form.reason} onChange={e=>set('reason',e.target.value)} required placeholder="Jelaskan alasan ingin bertukar jadwal..."/></Field><small className="muted">Pengajuan hanya bisa dibuat jika kedua karyawan memiliki jadwal pada tanggal yang sama. Shift baru berubah setelah disetujui ADMIN/HRD.</small></>:type==='review-shift-swap'?<><div className="soft-tag">{initialSwap?.requester?.full_name||'Karyawan'} ↔ {initialSwap?.target?.full_name||'Rekan kerja'} · {initialSwap?.work_date||''}</div><Field label="Keputusan"><select value={form.swap_decision||'approved'} onChange={e=>set('swap_decision',e.target.value)}><option value="approved">Setujui dan tukar shift</option><option value="rejected">Tolak pengajuan</option></select></Field><Field label={form.swap_decision==='rejected'?'Alasan penolakan (wajib)':'Catatan ADMIN/HRD (opsional)'}><textarea rows="3" value={form.review_note} onChange={e=>set('review_note',e.target.value)} required={form.swap_decision==='rejected'} placeholder="Catatan keputusan..."/></Field></>:type==='review-leave'?<><div className="soft-tag">{initialLeave?.status==='approved'?'Menyetujui':'Menolak'} · {codeLabel[initialLeave?.item?.attendance_code]||initialLeave?.item?.attendance_code||'Pengajuan'}</div><p className="muted">{initialLeave?.item?.employees?.full_name||'Karyawan'} · {initialLeave?.item?.start_date||''} sampai {initialLeave?.item?.end_date||''}</p><Field label={initialLeave?.status==='rejected'?'Alasan penolakan (wajib)':'Catatan HRD (opsional)'}><textarea rows="3" value={form.review_note} onChange={e=>set('review_note',e.target.value)} required={initialLeave?.status==='rejected'} placeholder="Tulis keterangan untuk karyawan..."/></Field></>:(type==='schedule'||type==='schedule-edit')?<><Field label="Karyawan"><select value={form.employee_id} onChange={e=>set('employee_id',e.target.value)} required>{employees.map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</select></Field><div className="form-grid"><Field label="Tanggal"><input type="date" value={form.work_date} onChange={e=>set('work_date',e.target.value)} required/></Field><Field label="Kode shift"><select value={form.shift_code} onChange={e=>set('shift_code',e.target.value)}>{['P','S','MID','OFF','OPG'].map(x=><option>{x}</option>)}</select></Field></div><Field label="Catatan"><input value={form.note||''} onChange={e=>set('note',e.target.value)}/></Field></>:type==='bulk-schedule'?<>
  <div className="form-grid"><Field label="Tanggal mulai"><input type="date" value={form.start_date} onChange={e=>set('start_date',e.target.value)} required/></Field><Field label="Tanggal selesai"><input type="date" value={form.end_date} onChange={e=>set('end_date',e.target.value)} min={form.start_date} required/></Field></div>
  <div className="form-grid"><Field label="Jenis pengaturan"><select value={form.schedule_mode} onChange={e=>set('schedule_mode',e.target.value)}><option value="single">Satu kode shift</option><option value="rotating">Pola shift bergilir</option></select></Field><Field label="Hari yang dijadwalkan"><div className="weekday-grid">{[['0','Min'],['1','Sen'],['2','Sel'],['3','Rab'],['4','Kam'],['5','Jum'],['6','Sab']].map(([v,l])=><label key={v} className="weekday-option"><input type="checkbox" checked={form.weekdays.includes(v)} onChange={e=>{setPreviewConfirmed(false);set('weekdays',e.target.checked?[...form.weekdays,v]:form.weekdays.filter(x=>x!==v));}}/>{l}</label>)}</div></Field></div>
  {form.schedule_mode==='single'?<Field label="Kode shift"><select value={form.shift_code} onChange={e=>set('shift_code',e.target.value)}>{['P','S','MID','OFF','OPG'].map(x=><option key={x}>{x}</option>)}</select></Field>:<><Field label="Urutan siklus shift"><input value={form.shift_pattern} onChange={e=>set('shift_pattern',e.target.value)} placeholder="P,S,MID,OFF" required/><small className="muted">Pisahkan dengan koma. Contoh: P,S,MID,OFF.</small></Field><Field label="Mulai siklus dari"><select value={String(form.cycle_offset)} onChange={e=>set('cycle_offset',Number(e.target.value))}>{patternPreview.map((code,i)=><option key={i} value={i}>{code} (urutan {i+1})</option>)}</select></Field><div className="soft-tag">Pola: {patternPreview.join(' → ')||'Belum diisi'}</div></>}
  <div className="field"><span>Pilih karyawan ({selectedIds.length}/{employees.length})</span><div className="bulk-employee-actions"><button type="button" className="text-button" onClick={()=>{setPreviewConfirmed(false);setSelectedIds(employees.map(x=>x.id));}}>Pilih semua</button><button type="button" className="text-button" onClick={()=>{setPreviewConfirmed(false);setSelectedIds([]);}}>Kosongkan</button></div><div className="bulk-employee-list">{employees.map(x=><label key={x.id} className="bulk-employee-option"><input type="checkbox" checked={selectedIds.includes(x.id)} onChange={e=>{setPreviewConfirmed(false);setSelectedIds(e.target.checked?[...selectedIds,x.id]:selectedIds.filter(id=>id!==x.id));}}/><span>{x.full_name}</span></label>)}</div>
  {form.schedule_mode==='rotating'&&selectedIds.length>0&&<div className="employee-cycle-list"><b>Pola dan awal siklus per karyawan</b><small className="muted">Isi pola khusus bila berbeda dari pola umum. Gunakan koma, misalnya P,S,OFF. Kosongkan untuk mengikuti pola umum.</small>{selectedIds.map(id=>{const emp=employees.find(x=>x.id===id);const p=patternForEmployee(id);return <div className="employee-cycle-row employee-pattern-row" key={id}><span>{emp?.full_name||'Karyawan'}</span><input aria-label={'Pola shift '+(emp?.full_name||'karyawan')} value={employeePatterns[id]??form.shift_pattern} onChange={e=>{setPreviewConfirmed(false);setEmployeePatterns(prev=>({...prev,[id]:e.target.value}));}} placeholder="P,S,MID,OFF"/><select aria-label="Awal siklus" value={String(Math.min(p.length-1,Number(employeeOffsets[id]??form.cycle_offset)||0))} onChange={e=>{setPreviewConfirmed(false);setEmployeeOffsets(prev=>({...prev,[id]:Number(e.target.value)}));}}>{p.map((code,i)=><option key={i} value={i}>{code}</option>)}</select></div>;})}</div>}
  </div>
  <Field label="Catatan"><input value={form.note||''} onChange={e=>set('note',e.target.value)} placeholder="Opsional"/></Field>
  <div className="panel schedule-preview"><b>Pratinjau jadwal per karyawan</b><small>{previewDates.length} tanggal × {selectedIds.length} karyawan = {previewDates.length*selectedIds.length} baris jadwal.</small><div className="schedule-preview-list">{previewRows.map(x=><span key={x.id}>{x.name} · {fmtDate(x.date)} <b>{x.shift}</b></span>)}</div>{previewRows.length>0&&<small>Menampilkan contoh hingga 12 baris pertama. Periksa pilihan awal siklus setiap karyawan di atas.</small>}<small>Jadwal yang sudah ada pada tanggal yang sama akan diperbarui.</small><label className="weekday-option preview-confirm"><input type="checkbox" checked={previewConfirmed} onChange={e=>setPreviewConfirmed(e.target.checked)}/> Saya sudah memeriksa pratinjau dan menyetujui penyimpanan jadwal.</label></div>
  </>:<><Field label="Jenis pengajuan"><select value={form.attendance_code} onChange={e=>set('attendance_code',e.target.value)}>{['I','SD','IK','C','SB','CH','CD'].map(x=><option value={x}>{x} — {codeLabel[x]}</option>)}</select></Field><div className="form-grid"><Field label="Tanggal mulai"><input type="date" value={form.start_date} onChange={e=>set('start_date',e.target.value)} required/></Field><Field label="Tanggal selesai"><input type="date" value={form.end_date} onChange={e=>set('end_date',e.target.value)} required/></Field></div><Field label="Alasan / keterangan"><textarea value={form.reason} onChange={e=>set('reason',e.target.value)} required rows="3"/></Field></>}<div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Batal</button><button className="primary" disabled={saving||(type==='bulk-schedule'&&!previewConfirmed)||(type==='shift-swap'&&!form.target_employee_id)}>{saving?'Menyimpan...':'Simpan'}</button></div></form></div></div>}
function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
export default App;
