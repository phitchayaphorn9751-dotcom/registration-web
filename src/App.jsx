// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Camera, ChevronLeft, Sparkles, LogOut } from 'lucide-react';
import { THEME, STATIONS, MIN_STATIONS_FOR_PRIZE, EVENT_INFO } from './config';
import {
  registerUserToFirestore, loadCurrentUser, loginByPhone, logoutUser,
  subscribeToUser, subscribeToUserCheckins, subscribeToStations,
  saveCheckinToFirestore, seedStationsIfNeeded
} from './firestore';
import { GlobalStyles } from './ui';
import {
  WelcomeView, RegisterModal, LoginByPhoneModal, AdminLogin
} from './WelcomeAndAuth';
import {
  DashboardView, StationDetailModal, CheckinView, ScannerView
} from './Dashboard';
import { AdminView } from './Admin';

export default function App() {
  const [view, setView] = useState('welcome');
  const [user, setUser] = useState(null);
  const [checkins, setCheckins] = useState({});
  const [stations, setStations] = useState([]);
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showStationDetail, setShowStationDetail] = useState(null);
  const [currentStation, setCurrentStation] = useState(null);
  const [adminLogged, setAdminLogged] = useState(false);
  const [loading, setLoading] = useState(false);

  const mergedStations = STATIONS.map(configSt => {
    const dbSt = stations.find(s => s.id === configSt.id);
    return dbSt
      ? { ...configSt, ...dbSt }
      : configSt;
  });

  useEffect(() => {
    const init = async () => {
      const u = await loadCurrentUser();
      if (u) {
        setUser(u);
        setView('dashboard');
      }
    };
    init();

    seedStationsIfNeeded().catch(console.error);

    const unsubStations = subscribeToStations((s) => {
      setStations(s);
    });

    const params = new URLSearchParams(window.location.search);
    const stationParam = params.get('station');
    if (stationParam) {
      const stationId = parseInt(stationParam);
      const found = STATIONS.find(s => s.id === stationId);
      if (found) {
        sessionStorage.setItem('pendingStation', stationId);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    return () => unsubStations();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const unsubUser = subscribeToUser(user.id, setUser);
    const unsubCheckins = subscribeToUserCheckins(user.id, setCheckins);
    return () => {
      unsubUser();
      unsubCheckins();
    };
  }, [user?.id]);

  useEffect(() => {
    if (user && view === 'dashboard') {
      const pendingId = sessionStorage.getItem('pendingStation');
      if (pendingId) {
        const station = mergedStations.find(s => s.id === parseInt(pendingId));
        if (station) {
          sessionStorage.removeItem('pendingStation');
          setCurrentStation(station);
          setView('checkin');
        }
      }
    }
  }, [user, view, mergedStations]);

  const handleRegister = async (data) => {
    setLoading(true);
    try {
      const u = await registerUserToFirestore(data);
      setUser(u);
      setShowRegister(false);
      setView('dashboard');
    } catch (e) {
      if (e.message === 'PHONE_DUPLICATE') {
        alert('⚠ เบอร์โทรนี้ลงทะเบียนแล้ว!\nกรุณากดปุ่ม "เข้าสู่ระบบ" แทน');
      } else {
        alert('เกิดข้อผิดพลาด: ' + e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (phone) => {
    setLoading(true);
    try {
      const u = await loginByPhone(phone);
      if (u) {
        setUser(u);
        setShowLogin(false);
        setView('dashboard');
      } else {
        alert('ไม่พบเบอร์นี้ในระบบ\nกรุณาตรวจสอบ หรือลงทะเบียนใหม่');
      }
    } catch (e) {
      alert('เกิดข้อผิดพลาด: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setCheckins({});
    setView('welcome');
  };

  const openScanner = () => {
    setShowStationDetail(null);
    setView('scanner');
  };

  const handleScanDetect = (stationId) => {
    const station = mergedStations.find(s => s.id === stationId);
    if (station) {
      setCurrentStation(station);
      setView('checkin');
    }
  };

  const handleSubmitCheckin = async (rating, comment) => {
    if (!user || !currentStation) return;
    setLoading(true);
    try {
      await saveCheckinToFirestore(user, currentStation.id, rating, comment);
      setView('dashboard');
      setCurrentStation(null);
    } catch (e) {
      alert('เกิดข้อผิดพลาด: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // ✨ เช็คว่าตอนนี้แสดง CheckinView ไหม
  const isCheckinView = view === 'checkin' && user && currentStation;
  const stationColor = currentStation?.color || THEME.purple;

  return (
    <div style={{
      background: isCheckinView
        ? `linear-gradient(135deg, ${stationColor}25 0%, ${stationColor}10 50%, ${THEME.purpleBg} 100%)`
        : THEME.bg,
      minHeight: '100vh',
      color: THEME.charcoal,
      transition: 'background 0.4s ease'
    }}>
      <GlobalStyles />

      <header className="sticky top-0 z-40"
        style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${THEME.border}`
        }}>
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: `linear-gradient(135deg, ${THEME.purple} 0%, ${THEME.orange} 100%)`,
                boxShadow: `0 4px 12px ${THEME.purple}40`
              }}>
              <Sparkles size={16} className="text-white" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <div className="display-font font-extrabold text-base sm:text-lg truncate"
                style={{ color: THEME.charcoal }}>
                Exhibition Booth
              </div>
              <div className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider shrink-0"
                style={{ background: THEME.charcoal, color: '#fff' }}>
                2026
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {view !== 'welcome' && view !== 'dashboard' && view !== 'admin-login' && (
              <button onClick={() => {
                if (view === 'scanner' || view === 'checkin') {
                  setView('dashboard');
                  setCurrentStation(null);
                } else if (view === 'admin') {
                  setAdminLogged(false);
                  setView(user ? 'dashboard' : 'welcome');
                }
              }}
                className="flex items-center gap-0.5 text-xs font-semibold px-2 py-1.5 rounded-lg hover:bg-gray-100 transition"
                style={{ color: THEME.slate }}>
                <ChevronLeft size={14} /> กลับ
              </button>
            )}

            {user && view === 'dashboard' && (
              <button onClick={handleLogout}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition flex items-center gap-1 whitespace-nowrap"
                style={{ color: THEME.red }}>
                <LogOut size={11} /> ออก
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ✨ CheckinView → flex center / View อื่น → ปกติ */}
      {isCheckinView ? (
        <main className="max-w-3xl mx-auto px-3 sm:px-6"
          style={{
            minHeight: 'calc(100vh - 64px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '20px',
            paddingBottom: '20px'
          }}>
          <div className="w-full">
            <CheckinView
              station={currentStation}
              existing={checkins[`station_${currentStation.id}`]}
              onSubmit={handleSubmitCheckin}
              onCancel={() => {
                setView('dashboard');
                setCurrentStation(null);
              }}
              loading={loading}
            />
          </div>
        </main>
      ) : (
        <main className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
          {view === 'welcome' && !user && (
            <WelcomeView
              onRegister={() => setShowRegister(true)}
              onLogin={() => setShowLogin(true)}
            />
          )}

          {view === 'dashboard' && user && (
            <DashboardView
              user={user}
              checkins={checkins}
              stations={mergedStations}
              onOpenScanner={() => setView('scanner')}
              onShowStationDetail={(id) => {
                const st = mergedStations.find(s => s.id === id);
                if (st) setShowStationDetail(st);
              }}
            />
          )}

          {view === 'scanner' && user && (
            <ScannerView
              stations={mergedStations}
              onDetect={handleScanDetect}
              onCancel={() => setView('dashboard')}
            />
          )}

          {view === 'admin-login' && !adminLogged && (
            <AdminLogin onSuccess={() => {
              setAdminLogged(true);
              setView('admin');
            }} />
          )}

          {view === 'admin' && adminLogged && <AdminView />}
        </main>
      )}

      {/* Footer ซ่อนตอน CheckinView */}
      {!isCheckinView && (
        <footer className="max-w-3xl mx-auto px-3 sm:px-6 py-6 mt-4">
          <div className="text-center space-y-1.5"
            style={{ borderTop: `1px solid ${THEME.border}`, paddingTop: '16px' }}>
            <div className="text-xs font-medium" style={{ color: THEME.slate }}>
              ระบบลงทะเบียนเช็คอิน · Powered by Firebase
            </div>

            {view === 'welcome' && (
              <div className="text-[11px]" style={{ color: THEME.slateLight }}>
                สำหรับเจ้าหน้าที่ ·{' '}
                <button onClick={() => setView('admin-login')}
                  className="font-medium hover:underline transition"
                  style={{ color: THEME.slate }}>
                  เข้าสู่ระบบแอดมิน
                </button>
              </div>
            )}
          </div>
        </footer>
      )}

      {showRegister && (
        <RegisterModal
          onClose={() => setShowRegister(false)}
          onSubmit={handleRegister}
          loading={loading}
        />
      )}

      {showLogin && (
        <LoginByPhoneModal
          onClose={() => setShowLogin(false)}
          onSubmit={handleLogin}
          onSwitchToRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
          loading={loading}
        />
      )}

      {showStationDetail && (
        <StationDetailModal
          station={showStationDetail}
          done={checkins[`station_${showStationDetail.id}`]}
          onClose={() => setShowStationDetail(null)}
          onScan={openScanner}
        />
      )}
    </div>
  );
}