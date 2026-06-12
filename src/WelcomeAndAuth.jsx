// src/WelcomeAndAuth.jsx
// ============ Welcome + Modal ลงทะเบียน/Login ============
import React, { useState } from 'react';
import {
  Users, Phone, BookOpen, MapPin,
  UserPlus, ScanLine, Trophy, ArrowRight, X, LogIn,
  Search, User, Calendar, Clock, ChevronDown
} from 'lucide-react';
import { THEME, MAJORS, PROVINCES, ADMIN_PASSWORD, EVENT_INFO } from './config';
import { FormSection, FormField, Autocomplete, useModalScrollLock } from './ui';

// ============ Welcome View ============
export function WelcomeView({ onRegister, onLogin }) {
  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-12">
      <div className="text-center mb-6 sm:mb-8 px-2">
        {/* 1. Exhibition Booth - ใหญ่สุด */}
        <div className="display-font text-3xl sm:text-5xl font-extrabold tracking-wide mb-3"
          style={{ color: THEME.charcoal }}>
          {EVENT_INFO.section}
        </div>

        {/* 2. งานประชุมผู้ปกครอง และปฐมนิเทศนักศึกษา */}
        <h1 className="display-font text-xl sm:text-3xl font-extrabold leading-tight mb-3"
          style={{ color: THEME.orange }}>
          {EVENT_INFO.title1}<br />
          {EVENT_INFO.title2}
        </h1>

        {/* 3. College of Arts, Media and Technology */}
        <div className="text-sm sm:text-base font-medium mb-5"
          style={{ color: THEME.charcoal }}>
          {EVENT_INFO.english}
        </div>

        {/* 4. วัน + เวลา */}
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl flex-wrap justify-center"
          style={{
            border: `2px solid ${THEME.orange}`,
            background: THEME.surface
          }}>
          <div className="flex items-center gap-1.5">
            <Calendar size={16} style={{ color: THEME.orange }} />
            <span className="font-bold text-sm sm:text-base" style={{ color: THEME.charcoal }}>
              {EVENT_INFO.date}
            </span>
          </div>
          <div className="w-px h-5" style={{ background: THEME.border }} />
          <div className="flex items-center gap-1.5">
            <Clock size={14} style={{ color: THEME.orange }} />
            <span className="font-semibold text-sm" style={{ color: THEME.charcoal }}>
              {EVENT_INFO.time}
            </span>
          </div>
        </div>
      </div>

      {/* ✨ ปุ่มลงทะเบียน - เด่นสุด (พื้นทึบ charcoal) */}
      <button onClick={onRegister}
        className="w-full py-3.5 sm:py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition card-shadow text-sm sm:text-base mb-3"
        style={{ background: THEME.charcoal }}>
        ลงทะเบียนเข้างาน <ArrowRight size={18} />
      </button>

      {/* ✨ ปุ่มเข้าสู่ระบบ - ขนาดเท่ากัน แต่ใช้ขอบ outline สีม่วง (รองกว่า) */}
      <button onClick={onLogin}
        className="w-full py-3.5 sm:py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-purple-50 active:scale-[0.99] transition text-sm sm:text-base mb-6 sm:mb-8"
        style={{ background: THEME.surface, color: THEME.purple, border: `2px solid ${THEME.purple}` }}>
        <LogIn size={18} /> เข้าสู่ระบบ (เคยลงทะเบียนแล้ว)
      </button>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 sm:mt-8">
        {[
          { icon: <UserPlus size={20} />, step: '1', title: 'ลงทะเบียน', desc: 'กรอกข้อมูล + เลือกบทบาท', color: THEME.orange },
          { icon: <ScanLine size={20} />, step: '2', title: 'สแกน QR', desc: 'เช็คอินและให้ดาวฐานกิจกรรม', color: THEME.amberDeep },
          { icon: <Trophy size={20} />, step: '3', title: 'ลุ้นรางวัล', desc: 'เก็บครบ 3 ฐาน รับสิทธิ์ทันที', color: THEME.emerald },
        ].map(s => (
          <div key={s.step} className="rounded-2xl p-4 sm:p-5 text-center card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
            <div className="w-11 h-11 mx-auto rounded-xl flex items-center justify-center mb-2"
              style={{ background: s.color + '15', color: s.color }}>
              {s.icon}
            </div>
            <div className="text-[10px] font-semibold tracking-wider" style={{ color: s.color }}>STEP {s.step}</div>
            <div className="font-bold text-sm mt-1">{s.title}</div>
            <div className="text-xs mt-1" style={{ color: THEME.slate }}>{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ ✨ Custom Select Dropdown (ไม่ใช่ native select เพื่อกันปัญหา) ============
function MajorSelect({ value, onChange, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selected = MAJORS.find(m => m.code === value);

  return (
    <div ref={containerRef} className="relative">
      <button type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="form-input flex items-center justify-between cursor-pointer text-left"
        style={{ paddingRight: '32px' }}>
        <span style={{ color: selected ? THEME.charcoal : '#9CA3AF' }}>
          {selected ? `${selected.code} · ${selected.name}` : '-- เลือกสาขา --'}
        </span>
        <ChevronDown size={14}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 transition-transform"
          style={{
            color: THEME.slate,
            transform: `translateY(-50%) ${isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}`
          }} />
      </button>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 rounded-lg overflow-hidden card-shadow-lg max-h-60 overflow-y-auto"
          style={{
            background: THEME.surface,
            border: `1px solid ${THEME.border}`,
            top: '100%'
          }}>
          {MAJORS.map(m => (
            <button key={m.code} type="button"
              onClick={() => {
                onChange(m.code);
                setIsOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm transition hover:bg-purple-50"
              style={{
                background: value === m.code ? THEME.purpleBg : 'transparent',
                color: value === m.code ? THEME.purple : THEME.charcoal,
                fontWeight: value === m.code ? 600 : 400,
                borderBottom: `1px solid ${THEME.borderSoft}`
              }}>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs px-1.5 py-0.5 rounded shrink-0"
                  style={{
                    background: value === m.code ? THEME.purple : THEME.bgSoft,
                    color: value === m.code ? '#fff' : THEME.slate
                  }}>
                  {m.code}
                </span>
                <span className="text-xs">{m.name}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ Register Modal ============
export function RegisterModal({ onClose, onSubmit, loading }) {
  useModalScrollLock(true);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    role: '',
    roleOther: '',
    major: '',
    province: ''
  });
  const [errors, setErrors] = useState({});

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'กรุณากรอกชื่อ-นามสกุล';
    if (!form.phone.trim() || !/^[0-9]{9,10}$/.test(form.phone.replace(/-/g, ''))) e.phone = 'เบอร์ไม่ถูกต้อง';
    if (!form.role) e.role = 'กรุณาเลือกบทบาท';
    if (form.role === 'other' && !form.roleOther.trim()) e.roleOther = 'กรุณาระบุบทบาท';
    // ✨ บังคับสาขาเฉพาะ parent กับ student
    if (form.role !== 'other' && !form.major) e.major = 'กรุณาเลือกสาขา';
    if (!form.province.trim()) {
      e.province = 'กรุณาเลือกจังหวัด';
    } else if (!PROVINCES.includes(form.province.trim())) {
      e.province = 'กรุณาเลือกจังหวัดจากรายการที่ให้เลือก';
    }
    setErrors(e);
    if (Object.keys(e).length === 0) onSubmit(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>

        <div className="relative text-white shrink-0"
          style={{
            padding: '10px 12px',
            background: `linear-gradient(135deg, ${THEME.orangeDeep} 0%, ${THEME.orange} 100%)`
          }}>
          <button onClick={onClose}
            className="absolute top-1.5 right-1.5 hover:bg-white/20 rounded-md p-1 transition">
            <X size={14} />
          </button>
          <div className="flex items-center gap-2 pr-6">
            <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
              style={{ background: 'rgba(255,255,255,0.2)' }}>
              <UserPlus size={13} />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] tracking-wider opacity-80 leading-none">EXHIBITION BOOTH · 2569</div>
              <h2 className="display-font text-sm font-extrabold leading-tight mt-0.5">ลงทะเบียนเข้างาน</h2>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5"
          style={{ WebkitOverflowScrolling: 'touch' }}>

          <FormSection title="ข้อมูลส่วนตัว">
            <FormField label="ชื่อ-นามสกุล" icon={<User size={12} />} error={errors.name} required>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="form-input" placeholder="เช่น สมชาย ใจดี" />
            </FormField>

            <FormField label="เบอร์โทรศัพท์" icon={<Phone size={12} />} error={errors.phone} required>
              <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="form-input" placeholder="0XXXXXXXXX" />
            </FormField>

            <FormField label="บทบาท" icon={<Users size={12} />} error={errors.role} required>
              <div className="flex flex-wrap gap-4 pt-0.5">
                {[
                  { value: 'parent', label: 'ผู้ปกครอง' },
                  { value: 'student', label: 'นักศึกษา' },
                  { value: 'other', label: 'อื่นๆ' },
                ].map(r => (
                  <label key={r.value}
                    className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input type="radio"
                      name="role"
                      value={r.value}
                      checked={form.role === r.value}
                      onChange={() => setForm({...form, role: r.value})}
                      className="w-4 h-4 cursor-pointer"
                      style={{ accentColor: THEME.charcoal }}
                    />
                    <span className="text-sm">{r.label}</span>
                  </label>
                ))}
              </div>

              {/* ✨ ช่องระบุ "อื่นๆ" - แสดงเมื่อเลือก other */}
              {form.role === 'other' && (
                <input
                  value={form.roleOther}
                  onChange={e => setForm({...form, roleOther: e.target.value})}
                  className="form-input mt-2"
                  placeholder="โปรดระบุบทบาท เช่น ครู, พี่เลี้ยง, ญาติ"
                  maxLength={50}
                  style={{ fontSize: '13px' }}
                />
              )}
              {errors.roleOther && form.role === 'other' && (
                <p className="text-xs mt-1" style={{ color: THEME.red }}>⚠ {errors.roleOther}</p>
              )}
            </FormField>
          </FormSection>

          {/* ✨ ซ่อนสาขาเมื่อเลือก "อื่นๆ" */}
          {form.role !== 'other' && (
            <FormSection title="สาขา">
              <FormField label="สาขา" icon={<BookOpen size={12} />} error={errors.major} required>
                <MajorSelect
                  value={form.major}
                  onChange={(code) => setForm({...form, major: code})}
                  error={errors.major}
                />
              </FormField>
            </FormSection>
          )}

          <FormSection title="จังหวัด">
            <FormField label="จังหวัดที่อยู่" icon={<MapPin size={12} />} error={errors.province} required>
              <Autocomplete
                value={form.province}
                onChange={(v) => setForm({...form, province: v})}
                options={PROVINCES}
                placeholder="พิมพ์เพื่อค้นหาจังหวัด"
              />
            </FormField>
          </FormSection>

          {/* ✨ PDPA Consent - หมายเหตุการเก็บข้อมูล */}
          <div className="rounded-lg p-2.5 mt-2"
            style={{
              background: THEME.bgSoft,
              border: `1px dashed ${THEME.border}`
            }}>
            <div className="flex items-start gap-1.5">
              <span style={{ color: THEME.slate, fontSize: '11px' }}>🔒</span>
              <div className="text-[10px] leading-relaxed" style={{ color: THEME.slate }}>
                <span className="font-bold" style={{ color: THEME.charcoal }}>หมายเหตุ:</span>{' '}
                ระบบจะเก็บข้อมูลส่วนบุคคลของท่าน (ชื่อ, เบอร์โทร, สาขา, จังหวัด)
                เพื่อใช้ในการจัดกิจกรรมและประกาศผลรางวัลเท่านั้น
                ข้อมูลของท่านจะถูกเก็บเป็นความลับและไม่นำไปเผยแพร่
              </div>
            </div>
          </div>
        </div>

        <div className="p-2 flex gap-2 shrink-0"
          style={{ borderTop: `1px solid ${THEME.border}`, background: THEME.surface }}>
          <button onClick={onClose} disabled={loading}
            className="px-3 py-2 rounded-lg font-semibold text-xs transition disabled:opacity-50 hover:bg-gray-100"
            style={{ color: THEME.slate }}>
            ยกเลิก
          </button>
          <button onClick={submit} disabled={loading}
            className="flex-1 py-2 rounded-lg text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 card-shadow flex items-center justify-center gap-2"
            style={{ background: THEME.charcoal }}>
            {loading ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                กำลังบันทึก...
              </>
            ) : 'ยอมรับ & ลงทะเบียน →'}
          </button>
        </div>
      </div>

      {/* ✨ Loading overlay เมื่อกำลังลงทะเบียน */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl p-6 text-center card-shadow-lg max-w-xs mx-4">
            <div className="w-12 h-12 mx-auto mb-3">
              <svg className="animate-spin w-full h-full" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke={THEME.purple} strokeWidth="3" strokeOpacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10" stroke={THEME.purple} strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            <div className="font-bold text-base mb-1" style={{ color: THEME.charcoal }}>
              กำลังลงทะเบียน
            </div>
            <div className="text-xs" style={{ color: THEME.slate }}>
              กรุณารอสักครู่...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function LoginByPhoneModal({ onClose, onSubmit, onSwitchToRegister, loading }) {
  useModalScrollLock(true);

  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    const clean = phone.replace(/-/g, '').trim();
    if (!clean || !/^[0-9]{9,10}$/.test(clean)) {
      setError('กรุณากรอกเบอร์โทรให้ถูกต้อง');
      return;
    }
    await onSubmit(clean);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" style={{ maxWidth: '22rem' }} onClick={e => e.stopPropagation()}>
        <div className="p-4 text-center relative shrink-0"
          style={{ background: `linear-gradient(135deg, ${THEME.purpleDeep} 0%, ${THEME.purple} 100%)`, color: '#fff' }}>
          <button onClick={onClose}
            className="absolute top-2 right-2 hover:bg-white/20 rounded-md p-1 transition">
            <X size={16} />
          </button>
          <div className="w-11 h-11 mx-auto rounded-xl flex items-center justify-center mb-1.5"
            style={{ background: 'rgba(255,255,255,0.2)' }}>
            <LogIn size={18} />
          </div>
          <h2 className="display-font text-base font-bold">เข้าสู่ระบบ</h2>
          <p className="text-[10px] opacity-90 mt-0.5">สำหรับผู้ที่เคยลงทะเบียนแล้ว</p>
        </div>

        <div className="p-3 overflow-y-auto">
          <label className="flex items-center gap-1 text-xs font-semibold mb-1" style={{ color: THEME.charcoal }}>
            <Phone size={12} style={{ color: THEME.slate }} />
            เบอร์โทรศัพท์ที่ใช้ลงทะเบียน
          </label>
          <input type="tel" value={phone}
            onChange={e => { setPhone(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && submit()}
            className="form-input"
            placeholder="0XXXXXXXXX"
            autoFocus
          />
          {error && <p className="text-xs mt-1 flex items-center gap-1" style={{ color: THEME.red }}>⚠ {error}</p>}

          <button onClick={submit} disabled={loading}
            className="w-full mt-3 py-2.5 rounded-lg text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: THEME.purple }}>
            <Search size={14} />
            {loading ? 'กำลังค้นหา...' : 'เข้าสู่ระบบ'}
          </button>

          <div className="text-center mt-2 text-xs" style={{ color: THEME.slate }}>
            ยังไม่เคยลงทะเบียน?{' '}
            <button onClick={onSwitchToRegister}
              className="font-bold hover:underline"
              style={{ color: THEME.charcoal }}>
              ลงทะเบียนใหม่
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLogin({ onSuccess }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const tryLogin = () => pw === ADMIN_PASSWORD ? onSuccess() : setErr('รหัสไม่ถูกต้อง');

  return (
    <div className="max-w-sm mx-auto py-6 sm:py-10">
      <div className="rounded-3xl p-6 sm:p-8 card-shadow-lg" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-3 relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${THEME.purpleDeep} 0%, ${THEME.purple} 100%)`,
              boxShadow: `0 8px 24px ${THEME.purple}40`
            }}>
            <div className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
                backgroundSize: '12px 12px'
              }} />
            <div className="display-font font-extrabold text-3xl text-white relative z-10 tracking-tighter"
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.2)', letterSpacing: '-0.05em' }}>
              AD
            </div>
            <div className="absolute top-2 right-2 w-2 h-2 rounded-full"
              style={{ background: THEME.amber, boxShadow: `0 0 8px ${THEME.amber}` }} />
          </div>

          <h2 className="display-font text-2xl font-bold">Admin Login</h2>
          <p className="text-xs mt-1" style={{ color: THEME.slate }}>เฉพาะเจ้าหน้าที่</p>
        </div>
        <input type="password" value={pw} onChange={e => { setPw(e.target.value); setErr(''); }}
          onKeyDown={e => e.key === 'Enter' && tryLogin()}
          placeholder="รหัสผ่าน"
          className="form-input mb-2" />
        {err && <p className="text-xs mb-2" style={{ color: THEME.red }}>⚠ {err}</p>}
        <button onClick={tryLogin}
          className="w-full py-3 rounded-xl text-white font-bold text-sm hover:opacity-90 transition"
          style={{ background: THEME.charcoal }}>
          เข้าสู่ระบบ
        </button>
      </div>
    </div>
  );
}