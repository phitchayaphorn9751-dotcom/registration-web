// src/Dashboard.jsx
// ============ Dashboard ผู้ใช้ ============
import React, { useState, useEffect, useRef } from 'react';
import {
  Star, Gift, CheckCircle2, QrCode, Phone, GraduationCap, Sparkles,
  Trophy, X, ChevronRight, Camera, ScanLine, MessageSquare,
  ArrowRight, RefreshCw, AlertCircle, CameraOff
} from 'lucide-react';
import { THEME, MAJORS, MIN_STATIONS_FOR_PRIZE } from './config';
import { StarProgress, useModalScrollLock, StationNumberIcon } from './ui';

function getDisplayName(user) {
  return user.name || user.parentName || user.studentName || 'ไม่ระบุ';
}
function getRoleLabel(user) {
  if (user.role === 'parent') return 'ผู้ปกครอง';
  if (user.role === 'student') return 'นักเรียน';
  if (user.parentName) return 'ผู้ปกครอง';
  if (user.studentName) return 'นักเรียน';
  return '';
}
function getRoleEmoji(user) {
  if (user.role === 'parent') return '👨‍👩‍👧';
  if (user.role === 'student') return '🎓';
  if (user.parentName) return '👨‍👩‍👧';
  return '🎓';
}

// ============ Dashboard View ============
export function DashboardView({ user, checkins = {}, stations, onOpenScanner, onShowStationDetail }) {
  const checkedCount = Object.keys(checkins).length;
  const eligible = checkedCount >= MIN_STATIONS_FOR_PRIZE;
  const remaining = MIN_STATIONS_FOR_PRIZE - checkedCount;
  const majorFull = MAJORS.find(m => m.code === user.major);
  const majorShort = majorFull ? majorFull.name : user.major;

  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user);
  const roleEmoji = getRoleEmoji(user);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl p-5 sm:p-6 card-shadow" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold"
            style={{ background: THEME.purpleBg, color: THEME.purple }}>
            <CheckCircle2 size={11} /> ผู้ลงทะเบียนแล้ว
          </div>
          {user.id && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold font-mono"
              style={{ background: THEME.bgSoft, color: THEME.slate, border: `1px solid ${THEME.border}` }}>
              ID: {user.id}
            </div>
          )}
        </div>

        <div className="display-font text-2xl sm:text-3xl font-extrabold leading-tight">{displayName}</div>
        <div className="text-xs mt-1 flex items-center gap-1.5" style={{ color: THEME.slate }}>
          <Phone size={11} />
          <span className="font-medium">{user.phone}</span>
          <span style={{ color: THEME.slateLight }}>·</span>
          <span className="flex items-center gap-1">
            <span>{roleEmoji}</span>
            {roleLabel}
          </span>
        </div>

        <div className="mt-3 pt-3 flex items-center gap-2 text-xs" style={{ borderTop: `1px dashed ${THEME.border}` }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: THEME.orangeBg, color: THEME.orange }}>
            <GraduationCap size={13} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-semibold tracking-wider" style={{ color: THEME.slate }}>สาขา</div>
            <div className="font-semibold truncate" style={{ color: THEME.charcoal }}>{majorShort}</div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden card-shadow-purple"
        style={{
          background: `linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #5B21B6 100%)`,
          color: '#fff'
        }}>
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-30 blob-anim"
          style={{ background: 'radial-gradient(circle, #FBBF24 0%, transparent 70%)' }} />
        <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full opacity-25 blob-anim"
          style={{ background: 'radial-gradient(circle, #EC4899 0%, transparent 70%)', animationDelay: '2s' }} />

        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)',
            backgroundSize: '24px 24px'
          }} />

        <div className="absolute -top-32 -right-32 w-80 h-80 spin-slow pointer-events-none opacity-20">
          <div className="w-full h-full rounded-full" style={{ border: '2px dashed rgba(255,255,255,0.4)' }} />
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] tracking-wider font-semibold mb-3"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            สวัสดี, {displayName}
          </div>

          <h2 className="display-font text-xl sm:text-2xl font-extrabold mb-1">
            {eligible
              ? <>🎉 ยินดีด้วย! ได้สิทธิ์ลุ้นรางวัล</>
              : <>เช็คอินครบ 3 ฐาน<br className="sm:hidden"/> มีสิทธิ์ลุ้นรับของรางวัล</>}
          </h2>
          <p className="text-sm opacity-80 mb-4">
            {eligible
              ? 'รอประกาศผลการจับฉลาก'
              : `เหลืออีก ${remaining} ฐาน เพื่อรับสิทธิ์`}
          </p>

          <StarProgress count={checkedCount} total={stations.length} dark />

          <p className="mt-4 text-sm opacity-90">
            ได้
            <span className="display-font text-5xl font-extrabold mx-2" style={{ color: THEME.amber, textShadow: '0 0 20px rgba(251, 191, 36, 0.5)' }}>{checkedCount}</span>
            จาก {stations.length} ดาว
          </p>

          {eligible && (
            <div className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold gradient-shift"
              style={{
                background: `linear-gradient(90deg, ${THEME.emerald}, #34D399, ${THEME.emerald})`,
                boxShadow: `0 4px 20px ${THEME.emerald}80`
              }}>
              <Trophy size={16} /> ได้รับสิทธิ์เข้าจับฉลาก
            </div>
          )}
        </div>
      </div>

      {!eligible ? (
        <div className="rounded-2xl p-4 flex items-center gap-3"
          style={{ background: THEME.bgSoft, border: `2px dashed ${THEME.border}` }}>
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: THEME.purpleBg, color: THEME.purple }}>
            <Gift size={20} />
          </div>
          <div className="flex-1">
            <div className="font-bold text-sm">ขาดอีก {remaining} ฐานเพื่อรับสิทธิ์!</div>
            <div className="text-xs mt-0.5" style={{ color: THEME.slate }}>
              กรุณาสแกนคิวอาร์โค้ดประจำฐานและทำแบบประเมินความพึงพอใจ
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4 flex items-center gap-3"
          style={{ background: THEME.emeraldBg + '80', border: `1px solid ${THEME.emerald}40` }}>
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: THEME.emerald, color: '#fff' }}>
            <Sparkles size={20} />
          </div>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: '#065F46' }}>✨ ยินดีด้วย! คุณได้รับสิทธิ์ลุ้นรางวัลแล้ว ✨</div>
            <div className="text-xs mt-0.5" style={{ color: '#047857' }}>
              ชื่อคุณเข้าไปอยู่ในระบบสำหรับแรนดอมสุ่มรางวัลใหญ่จากทางผู้บริหารเรียบร้อยแล้ว
            </div>
          </div>
        </div>
      )}

      <button onClick={onOpenScanner}
        className="w-full p-5 rounded-2xl flex items-center justify-center gap-3 text-white font-bold hover:opacity-95 active:scale-[0.99] transition card-shadow relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${THEME.orange} 0%, ${THEME.orangeDeep} 100%)` }}>
        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.2)' }}>
          <ScanLine size={22} />
        </div>
        <div className="text-left flex-1">
          <div className="text-base">สแกน QR ที่ฐานกิจกรรม</div>
          <div className="text-xs opacity-90 font-normal">เปิดกล้องเพื่อเช็คอิน + ให้ดาว</div>
        </div>
        <ChevronRight size={20} />
      </button>

      <div>
        <div className="flex items-baseline justify-between mb-3 px-1 flex-wrap gap-1">
          <h3 className="display-font text-lg font-extrabold">รายการฐานกิจกรรม</h3>
          <span className="text-xs" style={{ color: THEME.slate }}>แตะเพื่อดูรายละเอียด</span>
        </div>
        <div className="space-y-2">
          {stations.map(st => {
            const done = checkins[`station_${st.id}`];
            return (
              <button key={st.id} onClick={() => onShowStationDetail(st.id)}
                className="w-full text-left p-4 rounded-2xl hover:scale-[1.005] active:scale-[0.995] transition card-shadow group"
                style={{
                  background: done ? THEME.emeraldBg + '50' : THEME.surface,
                  border: `1px solid ${done ? THEME.emerald + '40' : THEME.border}`
                }}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: done ? THEME.emerald : (st.color || THEME.purple) + '15',
                      border: done ? 'none' : `1px solid ${(st.color || THEME.purple)}30`
                    }}>
                    {done ? (
                      <CheckCircle2 size={24} className="text-white" />
                    ) : (
                      <StationNumberIcon number={st.id} color={st.color || THEME.purple} size={28} variant="gradient" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: THEME.charcoal }}>
                      ฐานที่ {st.id}: {st.name}
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: THEME.slate }}>
                      {(st.desc || '').split(' ').slice(0, 6).join(' ')}...
                    </div>
                  </div>

                  <div className="shrink-0">
                    {done ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                        style={{ background: THEME.emerald, color: '#fff' }}>
                        ประเมินแล้ว ({done.rating} <Star size={10} fill="#fff" stroke="#fff" />)
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                        style={{ background: THEME.purpleBg, color: THEME.purple }}>
                        <QrCode size={12} /> สแกน
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============ Station Detail Modal ============
export function StationDetailModal({ station, done, onClose, onScan }) {
  useModalScrollLock(true);

  if (!station) return null;

  const stationColor = station.color || THEME.purple;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="relative shrink-0 overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${stationColor} 0%, ${stationColor}DD 50%, ${stationColor}99 100%)`,
            minHeight: '180px'
          }}>
          <button onClick={onClose}
            className="absolute top-2 right-2 hover:bg-white/20 rounded-lg p-1.5 transition z-20 text-white">
            <X size={18} />
          </button>

          <div className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1.5px, transparent 0)',
              backgroundSize: '20px 20px'
            }} />

          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-30 blob-anim"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)' }} />
          <div className="absolute -bottom-16 -left-12 w-40 h-40 rounded-full opacity-25 blob-anim"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)', animationDelay: '2s' }} />

          <div className="absolute top-5 right-12 text-white opacity-50 float-anim text-sm">✨</div>
          <div className="absolute bottom-6 right-8 text-white opacity-40 float-slow text-xs" style={{ animationDelay: '1s' }}>⭐</div>
          <div className="absolute top-10 left-8 text-white opacity-40 float-anim text-xs" style={{ animationDelay: '0.5s' }}>💫</div>

          <div className="relative z-10 flex flex-col items-center justify-center py-6 px-4">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-2 relative"
              style={{
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(12px)',
                border: '3px solid rgba(255,255,255,0.4)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
              }}>
              <div style={{
                fontSize: '60px',
                fontFamily: '"Manrope", "Prompt", sans-serif',
                fontWeight: 900,
                color: '#fff',
                letterSpacing: '-0.05em',
                textShadow: '0 4px 12px rgba(0,0,0,0.25)',
                lineHeight: 1
              }}>
                {station.id}
              </div>
            </div>

            <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest px-3 py-1 rounded-full text-white"
              style={{ background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(8px)' }}>
              STATION {station.id}
            </div>

            <h2 className="display-font text-xl sm:text-2xl font-extrabold mt-2 text-white text-center"
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
              {station.name}
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div>
            <div className="text-[10px] font-bold tracking-widest mb-1.5 flex items-center gap-1.5"
              style={{ color: stationColor }}>
              <Sparkles size={11} /> เกี่ยวกับฐานนี้
            </div>
            <p className="text-sm leading-relaxed" style={{ color: THEME.charcoal }}>
              {station.desc || 'รายละเอียดฐาน'}
            </p>
          </div>

          {done ? (
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={18} style={{ color: THEME.emerald }} />
                <span className="font-bold text-base" style={{ color: THEME.emerald }}>
                  เช็คอินแล้ว
                </span>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="flex">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={18}
                      fill={i <= done.rating ? THEME.amber : 'none'}
                      stroke={THEME.amber} strokeWidth={1.5} />
                  ))}
                </span>
                <span className="text-sm font-semibold" style={{ color: THEME.charcoal }}>
                  ({done.rating}/5)
                </span>
              </div>

              {done.comment && (
                <div className="text-sm italic mt-1" style={{ color: THEME.charcoal }}>
                  💬 "{done.comment}"
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl p-3"
              style={{
                background: `linear-gradient(135deg, ${stationColor}15 0%, ${stationColor}08 100%)`,
                border: `1px solid ${stationColor}30`
              }}>
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: stationColor }}>
                  <QrCode size={14} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm" style={{ color: stationColor }}>
                    ยังไม่ได้เช็คอิน
                  </div>
                  <div className="text-[11px] mt-0.5" style={{ color: THEME.slate }}>
                    ไปที่ฐานและสแกน QR Code เพื่อเช็คอินและให้คะแนน
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-2.5 flex gap-2 shrink-0"
          style={{ borderTop: `1px solid ${THEME.border}`, background: THEME.surface }}>
          <button onClick={onClose}
            className="px-4 py-2.5 rounded-xl font-semibold text-xs hover:bg-gray-100 transition"
            style={{ color: THEME.slate }}>
            ปิด
          </button>
          <button onClick={onScan}
            className="flex-1 py-2.5 rounded-xl text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition card-shadow flex items-center justify-center gap-2"
            style={{
              background: `linear-gradient(135deg, ${stationColor} 0%, ${stationColor}DD 100%)`,
              boxShadow: `0 4px 14px ${stationColor}50`
            }}>
            <ScanLine size={15} />
            {done ? 'สแกน QR เพื่อแก้ไข' : 'สแกน QR เพื่อเช็คอิน'}
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ ✨✨ Check-in View - Fit in screen, no scroll ✨✨ ============
export function CheckinView({ station, existing, onSubmit, onCancel, loading }) {
  const [rating, setRating] = useState(existing?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(existing?.comment || '');
  const [scanning, setScanning] = useState(!existing);

  useEffect(() => {
    if (scanning) {
      const t = setTimeout(() => setScanning(false), 1200);
      return () => clearTimeout(t);
    }
  }, [scanning]);

  if (scanning) {
    return (
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl p-10 text-center card-shadow-lg" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
          <div className="w-48 h-48 mx-auto rounded-3xl flex items-center justify-center relative overflow-hidden mb-4"
            style={{ background: THEME.purpleBg, border: `2px dashed ${THEME.purple}40` }}>
            <QrCode size={80} style={{ color: THEME.purple, opacity: 0.4 }} />
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-0 right-0 h-0.5 animate-pulse" style={{ background: THEME.purple, top: '50%', boxShadow: `0 0 12px ${THEME.purple}` }} />
            </div>
          </div>
          <div className="text-sm" style={{ color: THEME.slate }}>กำลังโหลดข้อมูลฐาน...</div>
        </div>
      </div>
    );
  }

  const ratingData = [
    { label: '', emoji: '' },
    { label: 'แย่มาก', emoji: '😞' },
    { label: 'พอใช้', emoji: '😐' },
    { label: 'ปานกลาง', emoji: '🙂' },
    { label: 'ดีมาก', emoji: '😊' },
    { label: 'ยอดเยี่ยม', emoji: '🤩' },
  ];

  const currentRating = ratingData[hover || rating];

  // ✨ Layout ใหม่ - compact + fit in screen
  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-2xl overflow-hidden card-shadow-lg" style={{ background: THEME.surface }}>

        {/* ===== Compact Header ===== */}
        <div className="p-4 text-white text-center relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${station.color || THEME.purpleDeep} 0%, ${station.color || THEME.purple} 100%)` }}>
          <div className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
              backgroundSize: '16px 16px'
            }} />

          <div className="relative z-10 flex items-center justify-center gap-3">
            {/* ตัวเลขใหญ่ */}
            <div style={{
              fontSize: '40px',
              fontFamily: '"Manrope", "Prompt", sans-serif',
              fontWeight: 900,
              letterSpacing: '-0.05em',
              color: '#fff',
              textShadow: '0 2px 8px rgba(0,0,0,0.3)',
              lineHeight: 1
            }}>
              {station.id}
            </div>

            <div className="text-left flex-1 min-w-0">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold mb-1"
                style={{ background: 'rgba(255, 255, 255, 0.2)', backdropFilter: 'blur(8px)' }}>
                <CheckCircle2 size={9} /> เช็คอินสำเร็จ
              </div>
              <h2 className="display-font text-base font-extrabold leading-tight truncate">
                ฐานที่ {station.id}: {station.name}
              </h2>
            </div>
          </div>
        </div>

        {/* ===== Compact Content ===== */}
        <div className="p-4">

          {/* คำถาม + Stars */}
          <div className="text-center mb-2">
            <div className="text-sm font-semibold mb-2" style={{ color: THEME.charcoal }}>
              คุณพึงพอใจกับกิจกรรมฐานนี้ในระดับใด?
            </div>

            <div className="flex justify-center gap-1.5 mb-2">
              {[1,2,3,4,5].map(i => (
                <button key={i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setRating(i)}
                  className="transition-transform active:scale-95 p-1">
                  <Star size={36}
                    fill={i <= (hover || rating) ? THEME.amber : 'none'}
                    stroke={i <= (hover || rating) ? THEME.amber : '#D1D5DB'}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>

            <div className="h-5 flex items-center justify-center gap-2">
              {currentRating.emoji && (
                <>
                  <span className="text-base">{currentRating.emoji}</span>
                  <span className="text-sm font-semibold" style={{ color: THEME.purple }}>
                    {currentRating.label}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Comment */}
          <div className="mb-3">
            <label className="flex items-center gap-1 text-[11px] font-semibold mb-1" style={{ color: THEME.charcoal }}>
              <MessageSquare size={11} style={{ color: THEME.slate }} />
              ความคิดเห็น <span className="font-normal" style={{ color: THEME.slate }}>(ไม่บังคับ)</span>
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={2}
              maxLength={300}
              className="form-input resize-none"
              placeholder="เช่น สนุกมาก ได้ความรู้ดี"
              style={{ fontSize: '13px', padding: '8px 10px' }}
            />
            <div className="text-[9px] mt-0.5 text-right" style={{ color: THEME.slateLight }}>
              {comment.length}/300
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button onClick={onCancel} disabled={loading}
              className="px-4 py-2.5 rounded-xl font-semibold text-xs transition disabled:opacity-50 hover:bg-gray-100"
              style={{ background: THEME.bgSoft, color: THEME.slate, border: `1px solid ${THEME.border}` }}>
              ยกเลิก
            </button>
            <button onClick={() => rating > 0 && onSubmit(rating, comment)}
              disabled={rating === 0 || loading}
              className="flex-1 py-2.5 rounded-xl text-white font-bold text-sm disabled:opacity-40 card-shadow flex items-center justify-center gap-1.5"
              style={{ background: THEME.purple, boxShadow: `0 4px 12px ${THEME.purple}40` }}>
              {loading ? 'กำลังบันทึก...' : (
                <>
                  <Sparkles size={13} />
                  ส่งความพึงพอใจ
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ QR Scanner ============
export function ScannerView({ stations, onDetect, onCancel }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const detectorRef = useRef(null);
  const stoppedRef = useRef(false);

  const [state, setState] = useState('initial');
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const startCamera = async () => {
    setState('requesting');
    setStatusMessage('กำลังเปิดกล้อง...');
    setErrorMessage('');
    stoppedRef.current = false;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setState('unsupported');
        setErrorMessage('เบราว์เซอร์นี้ไม่รองรับการใช้กล้อง\n· ลองใช้ Chrome หรือ Safari');
        return;
      }

      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        setState('error');
        setErrorMessage('ต้องใช้ผ่าน HTTPS เท่านั้น');
        return;
      }

      if ('BarcodeDetector' in window) {
        try {
          detectorRef.current = new window.BarcodeDetector({ formats: ['qr_code'] });
        } catch (e) {
          console.warn('BarcodeDetector init failed:', e);
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current && !stoppedRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.setAttribute('muted', 'true');

        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.error('Video play error:', playErr);
        }

        setState('active');
        setStatusMessage(detectorRef.current
          ? 'ส่อง QR Code ของฐานในกรอบ'
          : 'กล้องเปิดแล้ว · ใช้ QR scanner');

        if (detectorRef.current) {
          scanLoop();
        }
      }
    } catch (e) {
      console.error('Camera error:', e.name, e.message);

      if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
        setState('denied');
        setErrorMessage('คุณไม่ได้อนุญาตให้ใช้กล้อง');
      } else if (e.name === 'NotFoundError' || e.name === 'DevicesNotFoundError') {
        setState('error');
        setErrorMessage('ไม่พบกล้องในอุปกรณ์นี้');
      } else if (e.name === 'NotReadableError' || e.name === 'TrackStartError') {
        setState('error');
        setErrorMessage('กล้องถูกใช้งานโดยแอปอื่นอยู่\n· กรุณาปิดแอปกล้องอื่นแล้วลองใหม่');
      } else if (e.name === 'OverconstrainedError') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
          streamRef.current = stream;
          if (videoRef.current && !stoppedRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            setState('active');
            setStatusMessage('ส่อง QR Code ของฐานในกรอบ');
            if (detectorRef.current) scanLoop();
          }
          return;
        } catch (e2) {
          setState('error');
          setErrorMessage('ไม่สามารถเปิดกล้องได้: ' + e2.message);
        }
      } else {
        setState('error');
        setErrorMessage(`ไม่สามารถเปิดกล้องได้\n· ${e.message || e.name}`);
      }
    }
  };

  const scanLoop = async () => {
    if (stoppedRef.current || !videoRef.current) return;
    try {
      if (detectorRef.current && videoRef.current.readyState === 4) {
        const codes = await detectorRef.current.detect(videoRef.current);
        if (codes.length > 0) {
          handleResult(codes[0].rawValue);
          return;
        }
      }
    } catch (e) {
      console.warn('detect error:', e);
    }
    rafRef.current = requestAnimationFrame(scanLoop);
  };

  const handleResult = (text) => {
    stoppedRef.current = true;
    try {
      const url = new URL(text);
      const stationId = parseInt(url.searchParams.get('station'));
      if (stationId && stations.find(s => s.id === stationId)) {
        onDetect(stationId);
        return;
      }
    } catch {}
    const num = parseInt(text);
    if (num && stations.find(s => s.id === num)) {
      onDetect(num);
      return;
    }
    setStatusMessage('QR Code นี้ไม่ใช่ของฐานกิจกรรม · กำลังสแกนต่อ...');
    stoppedRef.current = false;
    scanLoop();
  };

  const cleanup = () => {
    stoppedRef.current = true;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    startCamera();
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-md mx-auto">
      <div className="rounded-3xl overflow-hidden card-shadow-lg" style={{ background: THEME.surface, border: `1px solid ${THEME.border}` }}>
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${THEME.border}` }}>
          <div className="flex items-center gap-2">
            <Camera size={18} />
            <span className="font-bold text-sm">สแกน QR Code</span>
          </div>
          <button onClick={onCancel} className="hover:bg-gray-100 rounded-lg p-1">
            <X size={20} />
          </button>
        </div>

        {state === 'denied' && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-4"
              style={{ background: THEME.orangeBg, color: THEME.orange }}>
              <CameraOff size={36} />
            </div>
            <h3 className="font-bold text-lg mb-2">ไม่ได้รับอนุญาตใช้กล้อง</h3>
            <p className="text-xs mb-4" style={{ color: THEME.slate }}>
              กรุณาเปิดสิทธิ์ใช้งานกล้องก่อน
            </p>
            <div className="rounded-xl p-3 mb-4 text-left"
              style={{ background: THEME.bgSoft, border: `1px solid ${THEME.border}` }}>
              <div className="text-xs font-bold mb-2 flex items-center gap-1" style={{ color: THEME.purple }}>
                <AlertCircle size={12} /> วิธีเปิดสิทธิ์กล้อง
              </div>
              <ol className="text-[11px] space-y-1.5 list-decimal ml-4" style={{ color: THEME.slate }}>
                <li>กดที่ <span className="font-bold">🔒</span> ซ้าย URL</li>
                <li>เลือก <span className="font-bold">Permissions</span></li>
                <li>เปิด <span className="font-bold">Camera</span> = <span className="font-bold" style={{ color: THEME.emerald }}>Allow</span></li>
                <li>กด <span className="font-bold">ลองอีกครั้ง</span></li>
              </ol>
            </div>
            <button onClick={startCamera}
              className="w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
              style={{ background: THEME.purple }}>
              <RefreshCw size={14} /> ลองอีกครั้ง
            </button>
          </div>
        )}

        {(state === 'error' || state === 'unsupported') && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-4"
              style={{ background: '#FEE2E2', color: THEME.red }}>
              <AlertCircle size={36} />
            </div>
            <h3 className="font-bold text-lg mb-2">ไม่สามารถเปิดกล้องได้</h3>
            <p className="text-xs mb-4 whitespace-pre-line" style={{ color: THEME.slate }}>
              {errorMessage}
            </p>
            <button onClick={startCamera}
              className="w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
              style={{ background: THEME.purple }}>
              <RefreshCw size={14} /> ลองอีกครั้ง
            </button>
          </div>
        )}

        {(state === 'requesting' || state === 'active') && (
          <>
            <div className="relative bg-black aspect-square">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted autoPlay />

              {state === 'active' && (
                <div className="absolute inset-8 rounded-2xl pointer-events-none" style={{ border: `2px solid rgba(255,255,255,0.5)` }}>
                  <div className="absolute -top-0.5 -left-0.5 w-8 h-8 border-t-[3px] border-l-[3px] rounded-tl-2xl" style={{ borderColor: THEME.purple }} />
                  <div className="absolute -top-0.5 -right-0.5 w-8 h-8 border-t-[3px] border-r-[3px] rounded-tr-2xl" style={{ borderColor: THEME.purple }} />
                  <div className="absolute -bottom-0.5 -left-0.5 w-8 h-8 border-b-[3px] border-l-[3px] rounded-bl-2xl" style={{ borderColor: THEME.purple }} />
                  <div className="absolute -bottom-0.5 -right-0.5 w-8 h-8 border-b-[3px] border-r-[3px] rounded-br-2xl" style={{ borderColor: THEME.purple }} />
                  <div className="absolute left-2 right-2 h-0.5 animate-pulse" style={{ background: THEME.purple, top: '50%', boxShadow: `0 0 12px ${THEME.purple}` }} />
                </div>
              )}

              {state === 'requesting' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <div className="text-center text-white">
                    <RefreshCw size={32} className="mx-auto mb-2 animate-spin" />
                    <div className="text-sm font-semibold">{statusMessage}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 text-center">
              <div className="text-sm" style={{ color: THEME.slate }}>
                {statusMessage}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}