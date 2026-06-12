// src/Admin.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Star, Gift, CheckCircle2, QrCode, Phone, Sparkles, Trophy, X, Eye,
  Award, Printer, Download, Users, ClipboardList, MessageSquare, MapPin,
  LayoutDashboard, TrendingUp, RotateCcw, FileDown, Crown, UsersRound,
  Activity, Filter, BookOpen, Edit2, Save, Palette, RefreshCw, Quote,
  FileSpreadsheet, ChevronDown, ChevronUp, Trash2, AlertTriangle
} from 'lucide-react';
import { THEME, STATIONS, MAJORS, MIN_STATIONS_FOR_PRIZE } from './config';
import {
  subscribeToAllUsers, subscribeToStations, subscribeToAllCheckins,
  updateStation, recomputeStationStats,
  saveDrawWinner, subscribeToDraws, clearAllDraws,
  deleteUser, clearAllUsers
} from './firestore';
import { Info, Empty, ScoreBarWithBubble, useModalScrollLock, StationNumberIcon } from './ui';

function getDisplayName(user) {
  return user.name || user.parentName || user.studentName || 'ไม่ระบุ';
}
function getRoleLabel(user) {
  if (user.role === 'parent') return 'ผู้ปกครอง';
  if (user.role === 'student') return 'นักศึกษา';
  if (user.role === 'other') return user.roleOther ? user.roleOther : 'อื่นๆ';
  if (user.parentName) return 'ผู้ปกครอง';
  if (user.studentName) return 'นักศึกษา';
  return '-';
}
function getRoleEmoji(user) {
  if (user.role === 'parent' || user.parentName) return '👨‍👩‍👧';
  if (user.role === 'student' || user.studentName) return '🎓';
  if (user.role === 'other') return '👤';
  return '👤';
}

export function AdminView() {
  const [tab, setTab] = useState('stats');
  const [detail, setDetail] = useState(null);
  const [users, setUsers] = useState([]);
  const [stations, setStations] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [drawWinners, setDrawWinners] = useState([]);

  useEffect(() => {
    const unsubU = subscribeToAllUsers(setUsers);
    const unsubS = subscribeToStations(setStations);
    const unsubC = subscribeToAllCheckins(setCheckins);
    const unsubD = subscribeToDraws(setDrawWinners);
    return () => { unsubU(); unsubS(); unsubC(); unsubD(); };
  }, []);

  const mergedStations = useMemo(() => {
    return STATIONS.map(configSt => {
      const dbSt = stations.find(s => s.id === configSt.id);
      return dbSt
        ? { ...configSt, ...dbSt }
        : { ...configSt, totalCheckins: 0, avgRating: 0, ratingSum: 0 };
    });
  }, [stations]);

  const userCheckinCounts = {};
  checkins.forEach(c => {
    userCheckinCounts[c.userId] = (userCheckinCounts[c.userId] || 0) + 1;
  });
  const eligible = users.filter(u => (userCheckinCounts[u.id] || 0) >= MIN_STATIONS_FOR_PRIZE);

  const overallAvg = mergedStations.length > 0
    ? mergedStations.reduce((s, x) => s + (x.avgRating || 0), 0) / mergedStations.length
    : 0;

  const majorByStation = useMemo(() => {
    const result = {};
    STATIONS.forEach(st => { result[st.id] = {}; });
    const userMap = {};
    users.forEach(u => { userMap[u.id] = u; });

    checkins.forEach(c => {
      const user = userMap[c.userId];
      if (!user || !user.major) return;
      if (!result[c.stationId]) result[c.stationId] = {};
      result[c.stationId][user.major] = (result[c.stationId][user.major] || 0) + 1;
    });
    return result;
  }, [checkins, users]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-2xl sm:rounded-3xl p-5 sm:p-10 relative overflow-hidden card-shadow-purple"
        style={{ background: `linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #5B21B6 100%)`, color: '#fff' }}>
        <div className="absolute -top-20 -right-20 w-60 h-60 sm:w-72 sm:h-72 rounded-full opacity-30 blob-anim"
          style={{ background: 'radial-gradient(circle, #FBBF24 0%, transparent 70%)' }} />
        <div className="absolute -bottom-24 -left-20 w-52 h-52 sm:w-64 sm:h-64 rounded-full opacity-25 blob-anim"
          style={{ background: 'radial-gradient(circle, #F97316 0%, transparent 70%)', animationDelay: '2s' }} />
        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] tracking-wider font-semibold mb-3"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}>
            <LayoutDashboard size={11} /> CONTROL PANEL
          </div>

          <h1 className="display-font text-xl sm:text-3xl font-extrabold leading-tight mb-1">Admin Dashboard</h1>
          <p className="text-xs sm:text-sm opacity-80">จัดการข้อมูลผู้ลงทะเบียนและสุ่มของรางวัล</p>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-6">
            <HeroStat label="ผู้ลงทะเบียน" value={users.length} icon={<Users size={14} />} />
            <HeroStat label="มีสิทธิ์ลุ้น" value={eligible.length} icon={<Trophy size={14} />} highlight />
            <HeroStat label="คะแนนเฉลี่ย" value={overallAvg.toFixed(1)} icon={<Star size={14} />} />
          </div>

          <button onClick={() => exportToExcel(users, checkins, eligible, drawWinners)}
            className="mt-4 w-full py-2.5 sm:py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition hover:opacity-95 active:scale-[0.99]"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
            <FileSpreadsheet size={16} /> ดาวน์โหลดไฟล์ Excel (3 sheets)
          </button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto p-1 rounded-2xl card-shadow"
        style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        {[
          { k: 'stats', label: 'สถิติฐาน', icon: <TrendingUp size={13} /> },
          { k: 'comments', label: 'คอมเมนต์', icon: <Quote size={13} /> },
          { k: 'draw', label: 'จับฉลาก', icon: <Award size={13} /> },
          { k: 'feed', label: 'Live Feed', icon: <Activity size={13} /> },
          { k: 'list', label: 'รายชื่อ', icon: <ClipboardList size={13} /> },
          { k: 'qr', label: 'QR ฐาน', icon: <QrCode size={13} /> },
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className="flex-1 min-w-fit flex items-center justify-center gap-1 px-2 sm:px-3 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition"
            style={{ background: tab === t.k ? THEME.purple : 'transparent', color: tab === t.k ? '#fff' : THEME.slate, boxShadow: tab === t.k ? `0 4px 12px ${THEME.purple}40` : 'none' }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div>
        {tab === 'stats' && <StationStats stations={mergedStations} majorByStation={majorByStation} />}
        {tab === 'comments' && <CommentsView checkins={checkins} users={users} stations={mergedStations} />}
        {tab === 'draw' && <DrawPrize eligible={eligible} drawWinners={drawWinners} onViewUser={setDetail} />}
        {tab === 'feed' && <LiveFeed checkins={checkins} users={users} stations={mergedStations} onViewUser={setDetail} />}
        {tab === 'list' && <UserList users={users} checkinCounts={userCheckinCounts} onView={setDetail} />}
        {tab === 'qr' && <QRGenerator stations={mergedStations} />}
      </div>

      {detail && <UserDetailModal user={detail} checkins={checkins} stations={mergedStations} onClose={() => setDetail(null)} />}
    </div>
  );
}

function HeroStat({ label, value, icon, highlight }) {
  return (
    <div className="rounded-xl p-2 sm:p-4 text-center"
      style={{
        background: highlight ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)',
        border: highlight ? `1px solid ${THEME.amber}60` : `1px solid rgba(255,255,255,0.15)`
      }}>
      <div className="flex items-center justify-center mb-0.5 sm:mb-1" style={{ color: highlight ? THEME.amber : '#fff' }}>{icon}</div>
      <div className="display-font text-lg sm:text-3xl font-extrabold leading-none" style={{ color: highlight ? THEME.amber : '#fff' }}>{value}</div>
      <div className="text-[9px] sm:text-[11px] tracking-wider opacity-80 mt-1">{label}</div>
    </div>
  );
}

async function exportToExcel(users, checkins, eligible, winners) {
  try {
    const XLSX = await import('xlsx');
    const sheet1Headers = ['ID', 'ชื่อ-นามสกุล', 'บทบาท', 'เบอร์โทร', 'สาขา', 'จังหวัด', 'ลงทะเบียนเมื่อ',
      ...STATIONS.map(s => `ฐาน ${s.id}: ${s.name} (คะแนน)`),
      ...STATIONS.map(s => `ฐาน ${s.id}: ${s.name} (ความเห็น)`),
      'จำนวนฐานที่เช็คอิน', 'สถานะลุ้นรางวัล'];

    const sheet1Rows = users.map(u => {
      const userCheckins = checkins.filter(c => c.userId === u.id);
      const checkinMap = {};
      userCheckins.forEach(c => { checkinMap[c.stationId] = c; });
      const cnt = userCheckins.length;
      return [u.id || '', getDisplayName(u), getRoleLabel(u), u.phone || '', u.major || '', u.province || '',
        u.registeredAt ? new Date(u.registeredAt).toLocaleString('th-TH') : '',
        ...STATIONS.map(s => checkinMap[s.id]?.rating || ''),
        ...STATIONS.map(s => checkinMap[s.id]?.comment || ''),
        `${cnt}/${STATIONS.length}`, cnt >= MIN_STATIONS_FOR_PRIZE ? 'มีสิทธิ์' : 'ยังไม่ครบ'];
    });

    const sheet1 = XLSX.utils.aoa_to_sheet([sheet1Headers, ...sheet1Rows]);

    const sheet2Rows = eligible.map((u, i) => {
      const userCheckins = checkins.filter(c => c.userId === u.id);
      const avgRating = userCheckins.length > 0 ? userCheckins.reduce((s, c) => s + c.rating, 0) / userCheckins.length : 0;
      return [i + 1, u.id || '', getDisplayName(u), getRoleLabel(u), u.phone || '', u.major || '', u.province || '',
        u.registeredAt ? new Date(u.registeredAt).toLocaleString('th-TH') : '',
        `${userCheckins.length}/${STATIONS.length}`, avgRating.toFixed(2)];
    });

    const sheet2 = XLSX.utils.aoa_to_sheet([['ลำดับ', 'ID', 'ชื่อ-นามสกุล', 'บทบาท', 'เบอร์โทร', 'สาขา', 'จังหวัด', 'ลงทะเบียนเมื่อ', 'จำนวนฐานที่เช็คอิน', 'คะแนนเฉลี่ยที่ให้'], ...sheet2Rows]);

    const sheet3Rows = winners.map((w, i) => [i + 1, w.userId || '', w.userName || '',
      w.userRole === 'parent' ? 'ผู้ปกครอง' : w.userRole === 'student' ? 'นักศึกษา' : w.userRole === 'other' ? (w.userRoleOther || 'อื่นๆ') : '-',
      w.userPhone || '', w.userMajor || '', w.userProvince || '',
      w.time ? new Date(w.time).toLocaleString('th-TH') : '']);

    const sheet3 = XLSX.utils.aoa_to_sheet([['ลำดับที่สุ่ม', 'ID', 'ชื่อ-นามสกุล', 'บทบาท', 'เบอร์โทร', 'สาขา', 'จังหวัด', 'เวลาที่สุ่ม'], ...sheet3Rows]);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet1, 'ผู้ลงทะเบียนทั้งหมด');
    XLSX.utils.book_append_sheet(wb, sheet2, 'ผู้มีสิทธิ์ลุ้นรางวัล');
    XLSX.utils.book_append_sheet(wb, sheet3, 'ผู้ได้รับรางวัล');
    XLSX.writeFile(wb, `Exhibition_Booth_Data_${new Date().toISOString().slice(0,10)}.xlsx`);
  } catch (e) {
    console.error('Export failed:', e);
    alert('ส่งออก Excel ไม่สำเร็จ: ' + e.message);
  }
}

function exportToCSV(users, checkins) {
  const headers = ['ID', 'ชื่อ-นามสกุล', 'บทบาท', 'เบอร์โทร', 'สาขา', 'จังหวัด', 'ลงทะเบียนเมื่อ',
    ...STATIONS.map(s => `ฐาน ${s.id} (คะแนน)`), ...STATIONS.map(s => `ฐาน ${s.id} (ความเห็น)`),
    'จำนวนฐานที่เช็คอิน', 'สถานะลุ้นรางวัล'];

  const rows = users.map(u => {
    const userCheckins = checkins.filter(c => c.userId === u.id);
    const checkinMap = {};
    userCheckins.forEach(c => { checkinMap[c.stationId] = c; });
    const cnt = userCheckins.length;
    return [u.id || '', getDisplayName(u), getRoleLabel(u), u.phone || '', u.major || '', u.province || '',
      u.registeredAt ? new Date(u.registeredAt).toLocaleString('th-TH') : '',
      ...STATIONS.map(s => checkinMap[s.id]?.rating || ''),
      ...STATIONS.map(s => checkinMap[s.id]?.comment || ''),
      `${cnt}/${STATIONS.length}`, cnt >= MIN_STATIONS_FOR_PRIZE ? 'มีสิทธิ์' : 'ยังไม่ครบ'];
  });

  const escape = (s) => {
    const str = String(s);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };

  const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `รายชื่อผู้ลงทะเบียน_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function UserList({ users, checkinCounts, onView }) {
  const [q, setQ] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);   // user ที่กำลังจะลบ (รายคน)
  const [showClearAll, setShowClearAll] = useState(false);  // modal ยืนยันเคลียร์ทั้งหมด
  const [busy, setBusy] = useState(false);

  const filtered = users.filter(u => {
    if (!q) return true;
    const name = getDisplayName(u);
    return name.includes(q) || u.phone?.includes(q) || u.province?.includes(q) || u.major?.includes(q) || u.id?.includes(q);
  });

  const handleDeleteOne = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      alert('ลบไม่สำเร็จ: ' + e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleClearAll = async () => {
    setBusy(true);
    try {
      const res = await clearAllUsers();
      setShowClearAll(false);
      alert(`เคลียร์ข้อมูลเรียบร้อย\nลบผู้ลงทะเบียน ${res.removedUsers} คน · เช็คอิน ${res.removedCheckins} รายการ`);
    } catch (e) {
      alert('เคลียร์ไม่สำเร็จ: ' + e.message);
    } finally {
      setBusy(false);
    }
  };

  if (users.length === 0) return <Empty msg="ยังไม่มีผู้ลงทะเบียน" />;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: THEME.purpleBg, color: THEME.purple }}>
            <ClipboardList size={16} />
          </div>
          <div>
            <div className="font-bold text-sm">รายชื่อผู้ลงทะเบียน</div>
            <div className="text-[11px]" style={{ color: THEME.slate }}>ทั้งหมด {users.length} คน</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ExportButton users={filtered} />
          {/* ✨ ปุ่มเคลียร์ข้อมูลทั้งหมด - ก่อนใช้งานจริง */}
          <button onClick={() => setShowClearAll(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition card-shadow text-white"
            style={{ background: THEME.red, boxShadow: `0 4px 12px ${THEME.red}40` }}>
            <Trash2 size={13} /> เคลียร์ทั้งหมด
          </button>
        </div>
      </div>

      <input value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 ค้นหา ID / ชื่อ / เบอร์ / สาขา / จังหวัด" className="form-input mb-3" />

      <div className="rounded-2xl overflow-hidden card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: '900px' }}>
            <thead style={{ background: THEME.purpleBg }}>
              <tr style={{ color: THEME.purple }}>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">ID</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">ชื่อ-นามสกุล</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">บทบาท</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">เบอร์โทร</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">สาขา</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">จังหวัด</th>
                <th className="px-3 py-3 text-left text-xs font-bold whitespace-nowrap">ลงทะเบียนเมื่อ</th>
                <th className="px-3 py-3 text-center text-xs font-bold whitespace-nowrap">เช็คอิน</th>
                <th className="px-3 py-3 text-center text-xs font-bold whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const cnt = checkinCounts[u.id] || 0;
                const ok = cnt >= MIN_STATIONS_FOR_PRIZE;
                return (
                  <tr key={u.id} className="hover:bg-purple-50/50 transition" style={{ borderTop: `1px solid ${THEME.border}` }}>
                    <td className="px-3 py-3 font-mono text-xs font-bold whitespace-nowrap" style={{ color: THEME.purple }}>{u.id}</td>
                    <td className="px-3 py-3 font-semibold whitespace-nowrap">{getDisplayName(u)}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: THEME.bgSoft, color: THEME.charcoal, border: `1px solid ${THEME.border}` }}>
                        <span>{getRoleEmoji(u)}</span>{getRoleLabel(u)}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap" style={{ color: THEME.slate }}>{u.phone}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ background: THEME.purpleBg, color: THEME.purple }}>
                        {u.major}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap" style={{ color: THEME.slate }}>{u.province}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-xs" style={{ color: THEME.slate }}>
                      {u.registeredAt ? new Date(u.registeredAt).toLocaleString('th-TH', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ background: ok ? THEME.emeraldBg : THEME.bgSoft, color: ok ? '#065F46' : THEME.slate }}>
                        {cnt}/{STATIONS.length} {ok && '✓'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => onView(u)}
                          className="text-xs font-bold inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-purple-100 transition"
                          style={{ color: THEME.purple }}>
                          <Eye size={12} /> ดู
                        </button>
                        <button onClick={() => setDeleteTarget(u)}
                          className="text-xs font-bold inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-red-50 transition"
                          style={{ color: THEME.red }}>
                          <Trash2 size={12} /> ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="text-center py-8 text-sm" style={{ color: THEME.slate }}>ไม่พบข้อมูล</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✨ Modal ยืนยันลบรายคน */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => !busy && setDeleteTarget(null)}>
          <div className="modal-container" style={{ maxWidth: '20rem' }} onClick={e => e.stopPropagation()}>
            <div className="p-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ background: THEME.red + '15' }}>
                <Trash2 size={24} style={{ color: THEME.red }} />
              </div>
              <h3 className="font-bold text-base mb-1" style={{ color: THEME.charcoal }}>ยืนยันการลบ?</h3>
              <p className="text-xs mb-1" style={{ color: THEME.slate }}>
                ลบ <span className="font-bold" style={{ color: THEME.charcoal }}>{getDisplayName(deleteTarget)}</span>
                {' '}({deleteTarget.id})
              </p>
              <p className="text-[11px] mb-4" style={{ color: THEME.slate }}>
                ข้อมูลเช็คอินของผู้ใช้นี้จะถูกลบด้วย และกู้คืนไม่ได้
              </p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteTarget(null)} disabled={busy}
                  className="flex-1 py-2.5 rounded-lg font-semibold text-sm transition disabled:opacity-50 hover:bg-gray-100"
                  style={{ color: THEME.slate, border: `1px solid ${THEME.border}` }}>
                  ยกเลิก
                </button>
                <button onClick={handleDeleteOne} disabled={busy}
                  className="flex-1 py-2.5 rounded-lg font-bold text-sm text-white transition disabled:opacity-50"
                  style={{ background: THEME.red }}>
                  {busy ? 'กำลังลบ...' : 'ลบเลย'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✨ Modal ยืนยันเคลียร์ข้อมูลทั้งหมด */}
      {showClearAll && (
        <div className="modal-overlay" onClick={() => !busy && setShowClearAll(false)}>
          <div className="modal-container" style={{ maxWidth: '22rem' }} onClick={e => e.stopPropagation()}>
            <div className="p-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ background: THEME.red + '15' }}>
                <AlertTriangle size={24} style={{ color: THEME.red }} />
              </div>
              <h3 className="font-bold text-base mb-1" style={{ color: THEME.red }}>เคลียร์ข้อมูลทั้งหมด?</h3>
              <p className="text-xs mb-2" style={{ color: THEME.slate }}>
                จะลบ <span className="font-bold" style={{ color: THEME.charcoal }}>ผู้ลงทะเบียนทั้งหมด {users.length} คน</span>
                {' '}พร้อมเช็คอินทุกรายการ และรีเซ็ตสถิติฐาน + ตัวนับ ID กลับเป็น 0
              </p>
              <div className="rounded-lg p-2 mb-4 text-[11px] font-semibold"
                style={{ background: THEME.red + '12', color: THEME.red }}>
                ⚠ ใช้สำหรับเคลียร์ข้อมูลทดสอบก่อนใช้งานจริง · กู้คืนไม่ได้
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowClearAll(false)} disabled={busy}
                  className="flex-1 py-2.5 rounded-lg font-semibold text-sm transition disabled:opacity-50 hover:bg-gray-100"
                  style={{ color: THEME.slate, border: `1px solid ${THEME.border}` }}>
                  ยกเลิก
                </button>
                <button onClick={handleClearAll} disabled={busy}
                  className="flex-1 py-2.5 rounded-lg font-bold text-sm text-white transition disabled:opacity-50"
                  style={{ background: THEME.red }}>
                  {busy ? 'กำลังเคลียร์...' : 'เคลียร์ทั้งหมด'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExportButton({ users }) {
  const [allCheckins, setAllCheckins] = useState([]);
  useEffect(() => {
    const unsub = subscribeToAllCheckins(setAllCheckins);
    return () => unsub();
  }, []);

  return (
    <button onClick={() => exportToCSV(users, allCheckins)}
      className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition card-shadow text-white"
      style={{ background: THEME.emerald, boxShadow: `0 4px 12px ${THEME.emerald}40` }}>
      <FileDown size={13} /> CSV
    </button>
  );
}

function UserDetailModal({ user, checkins, stations, onClose }) {
  useModalScrollLock(true);

  if (!user) return null;

  const majorFull = MAJORS.find(m => m.code === user.major);
  const displayName = getDisplayName(user);
  const userCheckins = checkins.filter(c => c.userId === user.id);
  const checkinMap = {};
  userCheckins.forEach(c => { checkinMap[c.stationId] = c; });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="p-4 relative text-white shrink-0"
          style={{ background: `linear-gradient(135deg, ${THEME.purpleDeep} 0%, ${THEME.purple} 100%)` }}>
          <button onClick={onClose} className="absolute top-2 right-2 hover:bg-white/20 rounded-lg p-1.5 transition">
            <X size={18} />
          </button>
          <div className="text-xs tracking-wider opacity-80 flex items-center gap-2 flex-wrap">
            <span className="font-mono px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }}>{user.id}</span>
            <span>·</span><span>{getRoleEmoji(user)} {getRoleLabel(user)}</span>
          </div>
          <h3 className="display-font text-lg font-extrabold mt-1">{displayName}</h3>
          <div className="text-xs opacity-80 mt-0.5 flex items-center gap-1"><Phone size={11} /> {user.phone}</div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          <Info label="สาขา" value={majorFull ? majorFull.name : user.major} />
          <Info label="จังหวัด" value={user.province} />
          <Info label="ลงทะเบียนเมื่อ" value={user.registeredAt ? new Date(user.registeredAt).toLocaleString('th-TH') : '-'} />

          <div className="pt-2" style={{ borderTop: `1px dashed ${THEME.border}` }}>
            <div className="text-xs tracking-wider mb-2 font-semibold" style={{ color: THEME.purple }}>
              การประเมินฐาน ({userCheckins.length}/{stations.length})
            </div>
            <div className="space-y-2">
              {stations.map(st => {
                const c = checkinMap[st.id];
                return (
                  <div key={st.id} className="p-2 rounded-xl" style={{ background: c ? st.color + '10' : THEME.bgSoft }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: (st.color || THEME.purple) + '20' }}>
                          <StationNumberIcon number={st.id} color={st.color || THEME.purple} size={18} variant="solid" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold tracking-wider" style={{ color: st.color }}>ฐานที่ {st.id}</div>
                          <span className="text-xs font-semibold">{st.name}</span>
                        </div>
                      </div>
                      {c ? (
                        <div className="flex shrink-0">
                          {[1,2,3,4,5].map(i => <Star key={i} size={12} fill={i <= c.rating ? THEME.amber : 'none'} stroke={THEME.amber} strokeWidth={1.5} />)}
                        </div>
                      ) : <span className="text-xs" style={{ color: THEME.slate }}>ยังไม่เช็คอิน</span>}
                    </div>
                    {c?.comment && (
                      <div className="mt-1 pt-1 text-xs italic flex items-start gap-1.5"
                        style={{ borderTop: `1px dashed ${st.color}30`, color: THEME.slate }}>
                        <MessageSquare size={11} className="mt-0.5 shrink-0" />
                        <span>"{c.comment}"</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MajorBreakdown({ breakdown, totalCount }) {
  if (totalCount === 0) return null;

  const sorted = [...MAJORS].map(m => ({ ...m, count: breakdown[m.code] || 0 })).sort((a, b) => b.count - a.count);
  const majorColors = { ANI: '#F97316', DG: '#EC4899', DII: '#10B981', MMIT: '#3B82F6', SE: '#7C3AED' };
  const filtered = sorted.filter(m => m.count > 0);
  if (filtered.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {filtered.map(m => {
        const percent = totalCount > 0 ? (m.count / totalCount) * 100 : 0;
        const color = majorColors[m.code] || THEME.slate;
        return (
          <div key={m.code} className="flex items-center gap-2">
            <div className="text-[10px] font-bold w-10 sm:w-12 shrink-0 text-right" style={{ color }}>{m.code}</div>
            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: THEME.borderSoft }}>
              <div className="h-full transition-all rounded-full" style={{ width: `${percent}%`, background: color, minWidth: '8px' }} />
            </div>
            <div className="text-[10px] font-bold w-12 shrink-0">{m.count} คน</div>
            <div className="text-[10px] w-9 shrink-0 text-right" style={{ color: THEME.slate }}>{percent.toFixed(0)}%</div>
          </div>
        );
      })}
    </div>
  );
}

function StationStats({ stations, majorByStation }) {
  const [editingStation, setEditingStation] = useState(null);
  const [recomputing, setRecomputing] = useState(false);
  const [recomputeMsg, setRecomputeMsg] = useState('');

  const stats = stations.map(s => ({
    ...s,
    count: s.totalCheckins ?? 0,
    avg: s.avgRating ?? 0
  }));

  const overallAvg = stats.length > 0 ? stats.reduce((s,x) => s+x.avg, 0) / stats.length : 0;
  const overallCount = stats.reduce((s,x) => s+x.count, 0);
  const topByRating = [...stats].sort((a, b) => b.avg - a.avg);
  const topByCount = [...stats].sort((a, b) => b.count - a.count);
  const hasData = stats.some(s => s.count > 0);

  const handleRecompute = async () => {
    if (!confirm('🔄 รีเซ็ตและคำนวณสถิติฐานใหม่?')) return;
    setRecomputing(true);
    setRecomputeMsg('กำลังคำนวณ...');
    try {
      let totalOrphans = 0;
      for (const st of STATIONS) {
        const result = await recomputeStationStats(st.id);
        if (result?.removedOrphans) totalOrphans += result.removedOrphans;
      }
      setRecomputeMsg(`✅ รีเซ็ตเสร็จ! ${totalOrphans > 0 ? `(ลบ orphan ${totalOrphans} รายการ)` : ''}`);
      setTimeout(() => setRecomputeMsg(''), 5000);
    } catch (e) {
      setRecomputeMsg('❌ ผิดพลาด: ' + e.message);
      setTimeout(() => setRecomputeMsg(''), 5000);
    } finally {
      setRecomputing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-4 sm:p-5 card-shadow relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${THEME.amberBg} 0%, ${THEME.orangeBg} 100%)`, border: `1px solid ${THEME.amber}40` }}>
        <div className="relative flex items-center gap-3 flex-wrap">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ background: `linear-gradient(135deg, ${THEME.amberDeep} 0%, ${THEME.orange} 100%)` }}>
            <TrendingUp size={20} />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold tracking-wider" style={{ color: '#92400E' }}>สรุปภาพรวม</div>
            <div className="flex items-baseline gap-3 mt-1 flex-wrap">
              <div>
                <span className="display-font text-xl sm:text-2xl font-extrabold" style={{ color: '#78350F' }}>{overallAvg.toFixed(2)}</span>
                <span className="text-sm ml-1" style={{ color: '#92400E' }}>/5 คะแนนเฉลี่ย</span>
              </div>
              <div className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.6)', color: '#78350F' }}>
                {overallCount} เช็คอิน
              </div>
            </div>
          </div>
        </div>
      </div>

      {hasData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RankCard title="คะแนนสูงสุด" subtitle="เรียงตามคะแนนเฉลี่ย" icon={<Crown size={18} />}
            color={THEME.amberDeep} bg={THEME.amberBg}
            items={topByRating.map(s => ({ name: `ฐานที่ ${s.id}: ${s.name}`, value: `${s.avg.toFixed(2)} ★`, dimmed: s.count === 0 }))} />
          <RankCard title="คนเข้าเยอะสุด" subtitle="เรียงตามจำนวนเช็คอิน" icon={<UsersRound size={18} />}
            color={THEME.purple} bg={THEME.purpleBg}
            items={topByCount.map(s => ({ name: `ฐานที่ ${s.id}: ${s.name}`, value: `${s.count} คน`, dimmed: s.count === 0 }))} />
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2 px-1 flex-wrap gap-1">
          <div className="text-xs font-semibold" style={{ color: THEME.slate }}>📊 รายละเอียดแต่ละฐาน</div>
          <div className="text-[10px]" style={{ color: THEME.slateLight }}>
            💡 กด <Edit2 size={9} className="inline" /> เพื่อแก้ไขข้อมูลฐาน
          </div>
        </div>
        <div className="space-y-3">
          {stats.map(st => {
            const hasMajorData = st.count > 0;
            return (
              <div key={st.id} className="rounded-2xl p-3 sm:p-4 card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: (st.color || THEME.purple) + '15', border: `1px solid ${(st.color || THEME.purple)}30` }}>
                      <StationNumberIcon number={st.id} color={st.color || THEME.purple} size={28} variant="gradient" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold tracking-wider" style={{ color: st.color || THEME.purple }}>ฐานที่ {st.id}</div>
                      <div className="font-bold text-sm truncate">{st.name}</div>
                      <div className="text-xs" style={{ color: THEME.slate }}>เช็คอิน {st.count} คน</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-full" style={{ background: THEME.amberBg }}>
                      <Star size={14} fill={THEME.amber} stroke={THEME.amber} />
                      <span className="font-bold text-sm" style={{ color: '#92400E' }}>{st.avg.toFixed(2)}</span>
                      <span className="text-xs" style={{ color: '#92400E' }}>/5</span>
                    </div>
                    <button onClick={() => setEditingStation(st)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-purple-100 transition"
                      style={{ background: THEME.purpleBg, color: THEME.purple }}>
                      <Edit2 size={13} />
                    </button>
                  </div>
                </div>
                <ScoreBarWithBubble value={st.avg} max={5} color={THEME.purple} lightColor={THEME.purpleLight} />

                {hasMajorData && (
                  <div className="mt-3 pt-3" style={{ borderTop: `1px dashed ${THEME.border}` }}>
                    <div className="flex items-center gap-1.5 mb-2">
                      <BookOpen size={12} style={{ color: THEME.slate }} />
                      <span className="text-[11px] font-bold tracking-wider" style={{ color: THEME.slate }}>ผู้เช็คอินแยกตามสาขา</span>
                    </div>
                    <MajorBreakdown breakdown={majorByStation[st.id] || {}} totalCount={st.count} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ✨ Reset เป็นข้อความสีเทาด้านล่างสุด (ไม่ใช่ปุ่ม card อีกแล้ว) */}
      <div className="text-center pt-2">
        {recomputeMsg ? (
          <div className="text-xs font-bold mb-2" style={{ color: recomputeMsg.includes('❌') ? '#991B1B' : '#065F46' }}>
            {recomputeMsg}
          </div>
        ) : null}
        <button onClick={handleRecompute} disabled={recomputing}
          className="text-xs hover:underline transition disabled:opacity-50 inline-flex items-center gap-1"
          style={{ color: THEME.slateLight }}>
          <RefreshCw size={10} className={recomputing ? 'animate-spin' : ''} />
          {recomputing ? 'กำลังคำนวณ...' : 'รีเซ็ตสถิติฐาน'}
        </button>
      </div>

      {editingStation && <EditStationModal station={editingStation} onClose={() => setEditingStation(null)} />}
    </div>
  );
}

// ============ ✨✨ Comments View - เรียบขึ้น อ่านง่ายขึ้น ✨✨ ============
function CommentsView({ checkins, users, stations }) {
  const [filterStation, setFilterStation] = useState('all');

  const userMap = {};
  users.forEach(u => { userMap[u.id] = u; });

  const commentsRaw = checkins
    .filter(c => c.comment && c.comment.trim() && userMap[c.userId])
    .sort((a, b) => new Date(b.time) - new Date(a.time));

  const filtered = filterStation === 'all'
    ? commentsRaw
    : commentsRaw.filter(c => c.stationId === parseInt(filterStation));

  const stationCounts = {};
  commentsRaw.forEach(c => {
    stationCounts[c.stationId] = (stationCounts[c.stationId] || 0) + 1;
  });

  const exportComments = () => {
    const headers = ['ฐาน', 'คะแนน', 'ความเห็น', 'เวลา'];
    const rows = commentsRaw.map(c => {
      const station = stations.find(s => s.id === c.stationId);
      return [`ฐานที่ ${c.stationId}: ${station?.name || ''}`, c.rating || '', c.comment || '',
        c.time ? new Date(c.time).toLocaleString('th-TH') : ''];
    });
    const escape = (s) => {
      const str = String(s);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };
    const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `คอมเมนต์_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-3">
      {/* Header เรียบง่าย */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="font-bold text-base">คอมเมนต์ทั้งหมด</div>
          <div className="text-xs" style={{ color: THEME.slate }}>{commentsRaw.length} คอมเมนต์</div>
        </div>
        {commentsRaw.length > 0 && (
          <button onClick={exportComments}
            className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition text-white"
            style={{ background: THEME.emerald }}>
            <FileDown size={12} /> CSV
          </button>
        )}
      </div>

      {/* Filter - เรียบง่ายเป็น dropdown */}
      {commentsRaw.length > 0 && (
        <select value={filterStation} onChange={e => setFilterStation(e.target.value)}
          className="form-input"
          style={{ cursor: 'pointer' }}>
          <option value="all">ทั้งหมด ({commentsRaw.length})</option>
          {stations.map(st => (
            <option key={st.id} value={st.id} disabled={!stationCounts[st.id]}>
              ฐานที่ {st.id}: {st.name} ({stationCounts[st.id] || 0})
            </option>
          ))}
        </select>
      )}

      {/* Comments list - เรียบสุด */}
      {filtered.length === 0 ? (
        <Empty msg={filterStation === 'all' ? "ยังไม่มีคอมเมนต์" : "ฐานนี้ยังไม่มีคอมเมนต์"} />
      ) : (
        <div className="space-y-2">
          {filtered.map((c, i) => {
            const station = stations.find(s => s.id === c.stationId);
            return (
              <div key={c.id || i}
                className="rounded-xl p-3"
                style={{
                  background: THEME.surface,
                  border: `1px solid ${THEME.border}`,
                  borderLeft: `3px solid ${station?.color || THEME.purple}`
                }}>
                {/* Top row: ฐาน + ดาว + เวลา */}
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: station?.color || THEME.purple }}>
                      ฐานที่ {c.stationId}
                    </span>
                    <span style={{ color: THEME.slateLight }}>·</span>
                    <div className="flex">
                      {[1,2,3,4,5].map(j => (
                        <Star key={j} size={12}
                          fill={j <= c.rating ? THEME.amber : 'none'}
                          stroke={THEME.amber}
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[10px]" style={{ color: THEME.slateLight }}>
                    {c.time && new Date(c.time).toLocaleString('th-TH', {
                      day: '2-digit', month: 'short',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </div>
                </div>

                {/* Comment text */}
                <p className="text-sm leading-relaxed" style={{ color: THEME.charcoal }}>
                  {c.comment}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EditStationModal({ station, onClose }) {
  useModalScrollLock(true);

  const [name, setName] = useState(station?.name || '');
  const [desc, setDesc] = useState(station?.desc || '');
  const [color, setColor] = useState(station?.color || '#7C3AED');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!station || !station.id) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={e => e.stopPropagation()}>
          <div className="p-6 text-center">
            <div className="text-sm" style={{ color: THEME.red }}>⚠ ไม่พบข้อมูลฐาน</div>
            <button onClick={onClose} className="mt-4 px-4 py-2 rounded-lg text-sm font-bold text-white"
              style={{ background: THEME.purple }}>ปิด</button>
          </div>
        </div>
      </div>
    );
  }

  const presetColors = [
    { name: 'ม่วง', value: '#7C3AED' }, { name: 'ส้ม', value: '#F97316' },
    { name: 'ชมพู', value: '#EC4899' }, { name: 'เขียว', value: '#10B981' },
    { name: 'น้ำเงิน', value: '#3B82F6' }, { name: 'เหลือง', value: '#F59E0B' },
    { name: 'แดง', value: '#EF4444' }, { name: 'ฟ้า', value: '#06B6D4' },
  ];

  const handleSave = async () => {
    if (!name.trim()) { setError('กรุณากรอกชื่อฐาน'); return; }
    if (!desc.trim()) { setError('กรุณากรอกรายละเอียด'); return; }

    setSaving(true);
    setError('');
    try {
      await updateStation(station.id, { name: name.trim(), icon: String(station.id), desc: desc.trim(), color });
      onClose();
    } catch (e) {
      setError('บันทึกไม่สำเร็จ: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="relative text-white shrink-0"
          style={{ padding: '10px 12px', background: `linear-gradient(135deg, ${THEME.purpleDeep} 0%, ${THEME.purple} 100%)` }}>
          <button onClick={onClose} className="absolute top-1.5 right-1.5 hover:bg-white/20 rounded-md p-1 transition">
            <X size={14} />
          </button>
          <div className="flex items-center gap-2 pr-6">
            <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <Edit2 size={12} />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] tracking-wider opacity-80 leading-none">แก้ไขฐานที่ {station.id}</div>
              <div className="font-bold text-sm truncate mt-0.5">{station.name || `ฐานที่ ${station.id}`}</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div className="rounded-lg p-3 flex items-center gap-3"
            style={{ background: color + '15', border: `1px solid ${color}40` }}>
            <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: color + '20', border: `1px solid ${color}30` }}>
              <StationNumberIcon number={station.id} color={color} size={36} variant="gradient" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[9px] font-bold tracking-wider" style={{ color }}>ตัวอย่าง · ฐานที่ {station.id}</div>
              <div className="font-bold text-sm truncate">{name || '(ยังไม่ได้กรอกชื่อ)'}</div>
              <div className="text-[11px] line-clamp-2 leading-tight" style={{ color: THEME.slate }}>
                {desc || '(ยังไม่ได้กรอกรายละเอียด)'}
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold mb-1 block" style={{ color: THEME.charcoal }}>📝 ชื่อฐาน</label>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={50}
              className="form-input" placeholder="เช่น ICAT Studio" />
          </div>

          <div>
            <label className="text-[11px] font-semibold mb-1 block" style={{ color: THEME.charcoal }}>📄 รายละเอียดฐาน</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} maxLength={200}
              className="form-input resize-none" placeholder="รายละเอียดฐานนี้..." style={{ fontSize: '13px' }} />
          </div>

          <div>
            <label className="text-[11px] font-semibold mb-1 block" style={{ color: THEME.charcoal }}>
              <Palette size={11} className="inline" /> สีประจำฐาน
            </label>
            <div className="grid grid-cols-8 gap-1.5">
              {presetColors.map(c => (
                <button key={c.value} type="button" onClick={() => setColor(c.value)}
                  className="aspect-square rounded-md transition hover:scale-110 active:scale-95 flex items-center justify-center"
                  style={{
                    background: c.value,
                    border: `2px solid ${color === c.value ? THEME.charcoal : 'transparent'}`,
                    boxShadow: color === c.value ? `0 0 0 1px ${THEME.surface}, 0 0 0 3px ${c.value}80` : `0 2px 4px ${c.value}40`
                  }} title={c.name}>
                  {color === c.value && <span className="text-white text-xs">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[10px] flex items-center gap-1 px-1" style={{ color: THEME.slate }}>
            💡 หมายเลขฐาน (Icon) คือ <span className="font-bold">{station.id}</span> — ไม่สามารถเปลี่ยนได้
          </div>

          {error && (
            <div className="p-2 rounded-md text-[11px]"
              style={{ background: '#FEE2E2', color: '#991B1B', border: `1px solid #FCA5A5` }}>
              ⚠ {error}
            </div>
          )}
        </div>

        <div className="p-2 flex gap-2 shrink-0" style={{ borderTop: `1px solid ${THEME.border}`, background: THEME.surface }}>
          <button onClick={onClose} disabled={saving}
            className="px-3 py-2 rounded-lg font-semibold text-xs transition disabled:opacity-50 hover:bg-gray-100"
            style={{ color: THEME.slate }}>ยกเลิก</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2 rounded-lg text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 card-shadow flex items-center justify-center gap-1.5"
            style={{ background: THEME.purple }}>
            <Save size={13} />{saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>
  );
}

function RankCard({ title, subtitle, icon, color, bg, items }) {
  const rankColors = ['#FBBF24', '#94A3B8', '#CD7F32', '#A1A1AA', '#A1A1AA', '#A1A1AA'];
  return (
    <div className="rounded-2xl p-4 card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg, color }}>{icon}</div>
        <div className="min-w-0">
          <div className="font-bold text-sm">{title}</div>
          <div className="text-[10px]" style={{ color: THEME.slate }}>{subtitle}</div>
        </div>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 p-2 rounded-lg"
            style={{ background: i === 0 ? THEME.amberBg + '50' : THEME.bgSoft, opacity: item.dimmed ? 0.5 : 1 }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-white"
              style={{ background: rankColors[i] || THEME.slate }}>{i + 1}</div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold truncate block">{item.name}</span>
            </div>
            <div className="text-xs font-bold whitespace-nowrap" style={{ color }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LiveFeed({ checkins, users, stations, onViewUser }) {
  const [filterStation, setFilterStation] = useState('all');

  const filtered = filterStation === 'all' ? checkins : checkins.filter(c => c.stationId === parseInt(filterStation));
  const sorted = [...filtered].sort((a, b) => new Date(b.time) - new Date(a.time));

  const userMap = {};
  users.forEach(u => { userMap[u.id] = u; });

  const stationCounts = {};
  checkins.forEach(c => { stationCounts[c.stationId] = (stationCounts[c.stationId] || 0) + 1; });

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 flex items-center gap-3 card-shadow"
        style={{ background: `linear-gradient(135deg, ${THEME.purpleBg} 0%, #FAF5FF 100%)`, border: `1px solid ${THEME.purple}30` }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: THEME.purple }}>
          <Activity size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm" style={{ color: THEME.purpleDeep }}>Live Activity Feed</div>
          <div className="text-xs" style={{ color: '#6B21A8' }}>ทั้งหมด {checkins.length} รายการ (อัปเดต real-time)</div>
        </div>
      </div>

      <div className="rounded-2xl p-3 sm:p-4 card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        <div className="flex items-center gap-2 mb-2">
          <Filter size={14} style={{ color: THEME.purple }} />
          <span className="text-xs font-bold">กรองตามฐาน</span>
        </div>
        <select value={filterStation} onChange={e => setFilterStation(e.target.value)} className="form-input" style={{ cursor: 'pointer' }}>
          <option value="all">📊 ทั้งหมด ({checkins.length} รายการ)</option>
          {stations.map(st => (
            <option key={st.id} value={st.id}>ฐานที่ {st.id}: {st.name} ({stationCounts[st.id] || 0} รายการ)</option>
          ))}
        </select>
      </div>

      {sorted.length === 0 ? (
        <Empty msg={filterStation === 'all' ? "ยังไม่มีการเช็คอิน" : "ฐานนี้ยังไม่มีผู้เช็คอิน"} />
      ) : (
        <div className="rounded-2xl card-shadow overflow-hidden" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
          {sorted.map((c, i) => {
            const user = userMap[c.userId];
            const station = stations.find(s => s.id === c.stationId);
            return (
              <button key={c.id || i} onClick={() => user && onViewUser(user)}
                className="w-full p-3 text-left hover:bg-purple-50/50 transition flex items-center gap-2 sm:gap-3"
                style={{ borderTop: i > 0 ? `1px solid ${THEME.border}` : 'none' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: (station?.color || THEME.purple) + '15' }}>
                  <StationNumberIcon number={c.stationId} color={station?.color || THEME.purple} size={22} variant="gradient" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold">{c.userName || getDisplayName(user || {})}</span>
                    {user?.major && (
                      <span className="px-1.5 py-0 rounded text-[10px] font-bold"
                        style={{ background: THEME.purpleBg, color: THEME.purple }}>{user.major}</span>
                    )}
                    <span style={{ color: THEME.slate }}>→</span>
                    <span className="font-semibold" style={{ color: station?.color || THEME.purple }}>ฐาน {c.stationId}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} size={11} fill={i <= c.rating ? THEME.amber : 'none'} stroke={THEME.amber} strokeWidth={1.5} />
                      ))}
                    </div>
                    {c.comment && <span className="text-xs italic truncate" style={{ color: THEME.slate }}>"{c.comment}"</span>}
                  </div>
                </div>
                <div className="text-[10px] text-right shrink-0 font-mono" style={{ color: THEME.slateLight }}>
                  {c.time && new Date(c.time).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function QRGenerator({ stations }) {
  const baseUrl = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';

  return (
    <div>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
          .qr-card { page-break-inside: avoid; }
        }
      `}</style>

      <div className="rounded-2xl p-4 mb-4 no-print"
        style={{ background: `linear-gradient(135deg, ${THEME.purpleBg} 0%, #FAF5FF 100%)`, border: `1px solid ${THEME.purple}30` }}>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white" style={{ background: THEME.purple }}>
            <QrCode size={18} />
          </div>
          <div className="text-sm">
            <div className="font-bold mb-1" style={{ color: THEME.purpleDeep }}>วิธีใช้งาน QR Code ฐาน</div>
            <ol className="list-decimal ml-4 space-y-0.5 text-xs" style={{ color: '#6B21A8' }}>
              <li>กดปุ่ม "พิมพ์ QR ทุกฐาน" ด้านล่าง</li>
              <li>ตัดและนำไปติดที่โต๊ะแต่ละฐาน</li>
              <li>ผู้ใช้สแกนด้วยกล้องมือถือ → เปิด URL → เช็คอินอัตโนมัติ</li>
            </ol>
          </div>
        </div>
      </div>

      <button onClick={() => window.print()}
        className="w-full mb-4 py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 no-print hover:opacity-95 active:scale-[0.99] transition card-shadow"
        style={{ background: `linear-gradient(135deg, ${THEME.purpleDeep} 0%, ${THEME.purple} 100%)` }}>
        <Printer size={16} /> พิมพ์ QR ทุกฐาน
      </button>

      <div className="print-area grid grid-cols-1 sm:grid-cols-2 gap-4">
        {stations.map(st => {
          const url = `${baseUrl}?station=${st.id}`;
          const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(url)}`;
          return (
            <div key={st.id} className="qr-card rounded-2xl p-5 text-center card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
              <div className="mb-2">
                <StationNumberIcon number={st.id} color={st.color} size={48} variant="gradient" />
              </div>
              <div className="text-[10px] font-semibold tracking-wider" style={{ color: st.color }}>ฐานที่ {st.id}</div>
              <div className="display-font text-lg font-bold">{st.name}</div>
              <div className="text-xs mt-1 mb-3" style={{ color: THEME.slate }}>สแกนเพื่อเช็คอิน</div>
              <div className="inline-block p-3 rounded-xl" style={{ background: '#fff', border: `1px solid ${st.color}40` }}>
                <img src={qrSrc} alt={`QR ฐาน ${st.id}`} className="w-40 h-40 sm:w-44 sm:h-44" />
              </div>
              <div className="mt-3 text-[10px] break-all font-mono" style={{ color: THEME.slate }}>{url}</div>
              <a href={qrSrc} download={`qr-station-${st.id}.png`}
                className="mt-3 inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full hover:bg-purple-50 no-print transition"
                style={{ border: `1px solid ${THEME.purple}40`, color: THEME.purple }}>
                <Download size={12} /> ดาวน์โหลด PNG
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DrawPrize({ eligible, drawWinners = [], onViewUser }) {
  const [winner, setWinner] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [saving, setSaving] = useState(false);

  // ✨ คำนวณ drawn IDs จาก Firestore data (real-time)
  const drawnIds = new Set(drawWinners.map(d => d.userId));
  const remaining = eligible.filter(u => !drawnIds.has(u.id));

  const draw = () => {
    if (remaining.length === 0 || spinning || saving) return;
    setSpinning(true);
    setWinner(null);
    let i = 0;
    const id = setInterval(() => {
      setWinner(remaining[Math.floor(Math.random() * remaining.length)]);
      i++;
      if (i > 25) {
        clearInterval(id);
        const final = remaining[Math.floor(Math.random() * remaining.length)];
        setWinner(final);
        setSpinning(false);
        // ✨ บันทึกลง Firestore - จะไม่หายแม้รีเฟรช
        setSaving(true);
        saveDrawWinner(final)
          .catch(e => {
            console.error('Save draw failed:', e);
            alert('บันทึกผลสุ่มไม่สำเร็จ: ' + e.message);
          })
          .finally(() => setSaving(false));
      }
    }, 80);
  };

  const reset = async () => {
    if (!confirm('ต้องการรีเซ็ตการสุ่มทั้งหมด?\n(จะลบประวัติการสุ่มออกจากระบบถาวร)')) return;
    try {
      await clearAllDraws();
      setWinner(null);
    } catch (e) {
      alert('รีเซ็ตไม่สำเร็จ: ' + e.message);
    }
  };

  if (eligible.length === 0) return <Empty msg="ยังไม่มีผู้มีสิทธิ์ลุ้นรางวัล (ต้องเช็คอินครบ 3 ฐาน)" />;

  const winnerMajor = winner ? MAJORS.find(m => m.code === winner.major) : null;
  const allDrawn = remaining.length === 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl sm:rounded-3xl p-5 sm:p-8 relative overflow-hidden card-shadow-purple"
        style={{ background: `linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #5B21B6 100%)` }}>

        <div className="relative z-10 flex items-start justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `linear-gradient(135deg, ${THEME.orange} 0%, ${THEME.amberDeep} 100%)` }}>
              <Gift size={22} className="text-white" />
            </div>
            <div>
              <div className="display-font text-base sm:text-xl font-extrabold text-white">สุ่มแจกของรางวัล</div>
              <div className="text-xs mt-0.5 opacity-80 text-white">บันทึกผลถาวร · ไม่สุ่มซ้ำ</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2 mb-5">
          <div className="rounded-xl p-2 sm:p-3 text-center text-white"
            style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
            <div className="text-[9px] sm:text-[10px] opacity-80 tracking-wider">ผู้มีสิทธิ์</div>
            <div className="display-font text-xl sm:text-2xl font-extrabold mt-0.5">{eligible.length}</div>
          </div>
          <div className="rounded-xl p-2 sm:p-3 text-center"
            style={{ background: 'rgba(251, 191, 36, 0.2)', border: `1px solid ${THEME.amber}60` }}>
            <div className="text-[9px] sm:text-[10px] opacity-90 tracking-wider" style={{ color: THEME.amber }}>เหลือลุ้น</div>
            <div className="display-font text-xl sm:text-2xl font-extrabold mt-0.5" style={{ color: THEME.amber }}>{remaining.length}</div>
          </div>
          <div className="rounded-xl p-2 sm:p-3 text-center text-white"
            style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div className="text-[9px] sm:text-[10px] opacity-80 tracking-wider">สุ่มไปแล้ว</div>
            <div className="display-font text-xl sm:text-2xl font-extrabold mt-0.5">{drawnIds.size}</div>
          </div>
        </div>

        <div className="relative z-10 rounded-2xl p-5 sm:p-8 mb-5 text-center"
          style={{ background: 'rgba(255, 255, 255, 0.1)', border: `1px solid rgba(255,255,255,0.15)`, backdropFilter: 'blur(12px)' }}>
          {winner ? (
            <>
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ background: `linear-gradient(135deg, ${THEME.orange} 0%, ${THEME.amberDeep} 100%)` }}>
                <Trophy size={22} className="text-white" />
              </div>
              <div className="text-xs tracking-wider mb-2 font-semibold" style={{ color: THEME.amber }}>
                {spinning ? '🎰 กำลังสุ่ม...' : saving ? '💾 กำลังบันทึก...' : 'ยินดีด้วย ผู้ได้รับรางวัลใหญ่!'}
              </div>
              <div className="display-font text-xl sm:text-3xl font-extrabold text-white mb-1 break-words">
                {getDisplayName(winner)}
              </div>
              <div className="text-xs sm:text-sm mb-3 text-white opacity-90 flex items-center justify-center gap-2 flex-wrap">
                <span>{getRoleEmoji(winner)} {getRoleLabel(winner)}</span>
                {winnerMajor && (<><span style={{ color: 'rgba(255,255,255,0.3)' }}>·</span><span>สาขา {winnerMajor.name}</span></>)}
              </div>
              <div className="inline-flex items-center gap-2 text-xs flex-wrap justify-center px-3 py-2 rounded-full text-white"
                style={{ background: 'rgba(255,255,255,0.1)' }}>
                <span className="font-mono opacity-80">{winner.id}</span>
                <span style={{ color: 'rgba(255,255,255,0.3)' }}>·</span>
                <Phone size={11} /><span>{winner.phone}</span>
              </div>
            </>
          ) : allDrawn ? (
            <>
              <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ background: `linear-gradient(135deg, ${THEME.emerald} 0%, #34D399 100%)` }}>
                <CheckCircle2 size={26} className="text-white" />
              </div>
              <div className="text-sm font-semibold text-white">สุ่มครบทุกคนแล้ว! 🎉</div>
            </>
          ) : (
            <>
              <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ background: 'rgba(255,255,255,0.1)' }}>
                <Gift size={26} style={{ color: 'rgba(255,255,255,0.6)' }} />
              </div>
              <div className="text-sm font-semibold text-white">พร้อมสำหรับสุ่มของรางวัล!</div>
              <div className="text-xs mt-1 text-white opacity-80">
                กดปุ่มด้านล่างเพื่อสุ่มจากผู้มีสิทธิ์ <span className="font-bold" style={{ color: THEME.amber }}>{remaining.length} คน</span>
              </div>
            </>
          )}
        </div>

        <div className="relative z-10 flex gap-2">
          <button onClick={draw} disabled={spinning || saving || allDrawn}
            className="flex-1 py-3.5 sm:py-4 rounded-2xl font-extrabold text-white text-sm sm:text-base hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: allDrawn ? 'rgba(255,255,255,0.15)' : `linear-gradient(135deg, ${THEME.orange} 0%, ${THEME.amberDeep} 100%)` }}>
            <Sparkles size={16} />
            {spinning ? 'กำลังสุ่ม...' : saving ? 'กำลังบันทึก...' : allDrawn ? 'สุ่มครบทุกคน' : `เริ่มสุ่ม (เหลือ ${remaining.length})`}
          </button>

          {drawnIds.size > 0 && (
            <button onClick={reset} disabled={spinning || saving}
              className="px-3 sm:px-4 py-3.5 sm:py-4 rounded-2xl font-semibold text-sm transition disabled:opacity-50 text-white hover:bg-white/10 flex items-center gap-1.5"
              style={{ background: 'rgba(255,255,255,0.1)' }}>
              <RotateCcw size={14} /><span className="hidden sm:inline">รีเซ็ต</span>
            </button>
          )}
        </div>
      </div>

      {drawWinners.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <ClipboardList size={14} style={{ color: THEME.purple }} />
              ประวัติการสุ่ม ({drawWinners.length})
            </h3>
            <div className="text-[10px] flex items-center gap-1" style={{ color: THEME.emerald }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              บันทึกถาวรในระบบ
            </div>
          </div>
          <div className="rounded-2xl card-shadow overflow-hidden" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
            {drawWinners.map((h, i) => {
              // ✨ Build user-like object จาก draw data
              const userObj = {
                id: h.userId,
                name: h.userName,
                phone: h.userPhone,
                role: h.userRole,
                major: h.userMajor,
                province: h.userProvince
              };
              return (
                <button key={h.id || i} onClick={() => onViewUser(userObj)}
                  className="w-full p-3 flex items-center justify-between text-sm hover:bg-purple-50/50 transition text-left"
                  style={{ borderTop: i > 0 ? `1px solid ${THEME.border}` : 'none' }}>
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ background: i === 0 ? `linear-gradient(135deg, ${THEME.orange} 0%, ${THEME.amberDeep} 100%)` : THEME.purpleBg,
                        color: i === 0 ? '#fff' : THEME.purple }}>
                      #{drawWinners.length - i}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate flex items-center gap-1.5">
                        <span>{h.userName}</span>
                        <span className="text-xs font-normal" style={{ color: THEME.slate }}>{getRoleEmoji(userObj)}</span>
                      </div>
                      <div className="text-xs truncate font-mono" style={{ color: THEME.slate }}>
                        {h.userId} · {h.userPhone}
                      </div>
                      <div className="text-[10px]" style={{ color: THEME.slateLight }}>
                        {h.time && new Date(h.time).toLocaleString('th-TH', {
                          day: '2-digit', month: 'short',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                  <Eye size={14} style={{ color: THEME.purple }} className="shrink-0 ml-2" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}