// src/firestore.js
import {
  doc, setDoc, updateDoc, getDoc, addDoc, deleteDoc,
  collection, onSnapshot, query, where, getDocs, limit,
  runTransaction, serverTimestamp, orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { STATIONS } from './config';

async function getNextUserId() {
  const counterRef = doc(db, 'counters', 'users');
  const nextNum = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(counterRef);
    let current = 0;
    if (snap.exists()) current = snap.data().count || 0;
    const next = current + 1;
    transaction.set(counterRef, { count: next });
    return next;
  });
  return 'H-' + String(nextNum).padStart(5, '0');
}

export async function seedStationsIfNeeded() {
  let createdCount = 0;
  for (const st of STATIONS) {
    try {
      const ref = doc(db, 'stations', String(st.id));
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          id: st.id,
          name: st.name,
          color: st.color,
          icon: st.icon,
          desc: st.desc,
          totalCheckins: 0,
          avgRating: 0,
          ratingSum: 0,
          lastUpdated: new Date().toISOString()
        });
        createdCount++;
      }
    } catch (e) {
      console.error(`Failed to seed station ${st.id}:`, e);
    }
  }
  return createdCount;
}

export function subscribeToStations(callback) {
  return onSnapshot(collection(db, 'stations'), (snap) => {
    const stations = snap.docs
      .map(d => d.data())
      .sort((a, b) => a.id - b.id);
    callback(stations);
  });
}

export async function updateStation(stationId, updates) {
  const allowed = {};
  if (updates.name !== undefined) allowed.name = String(updates.name).trim();
  if (updates.icon !== undefined) allowed.icon = String(updates.icon).trim();
  if (updates.desc !== undefined) allowed.desc = String(updates.desc).trim();
  if (updates.color !== undefined) allowed.color = String(updates.color).trim();
  allowed.lastUpdated = new Date().toISOString();

  await updateDoc(doc(db, 'stations', String(stationId)), allowed);
}

export async function isPhoneRegistered(phone) {
  const cleanPhone = phone.replace(/-/g, '').trim();
  const q = query(collection(db, 'users'), where('phone', '==', cleanPhone), limit(1));
  const snap = await getDocs(q);
  return !snap.empty;
}

export async function registerUserToFirestore(data) {
  const exists = await isPhoneRegistered(data.phone);
  if (exists) throw new Error('PHONE_DUPLICATE');

  const userId = await getNextUserId();
  const userData = {
    ...data,
    id: userId,
    registeredAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'users', userId), userData);

  sessionStorage.setItem('currentUserId', userId);
  return userData;
}

export async function loadCurrentUser() {
  const userId = sessionStorage.getItem('currentUserId');
  if (!userId) return null;
  const snap = await getDoc(doc(db, 'users', userId));
  return snap.exists() ? snap.data() : null;
}

export async function loginByPhone(phone) {
  const cleanPhone = phone.replace(/-/g, '').trim();
  const q = query(collection(db, 'users'), where('phone', '==', cleanPhone), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const userData = snap.docs[0].data();

  sessionStorage.setItem('currentUserId', userData.id);
  return userData;
}

export function subscribeToUser(userId, callback) {
  return onSnapshot(doc(db, 'users', userId), (snap) => {
    if (snap.exists()) callback(snap.data());
  });
}

export function subscribeToAllUsers(callback) {
  return onSnapshot(collection(db, 'users'), (snap) => {
    callback(snap.docs.map(d => d.data()));
  });
}

export function logoutUser() {
  sessionStorage.removeItem('currentUserId');
  localStorage.removeItem('currentUserId');
}

export async function saveCheckinToFirestore(user, stationId, rating, comment = '') {
  const stationRef = doc(db, 'stations', String(stationId));

  const existingQ = query(
    collection(db, 'checkins'),
    where('userId', '==', user.id),
    where('stationId', '==', stationId),
    limit(1)
  );
  const existingSnap = await getDocs(existingQ);
  const existingDoc = existingSnap.docs[0];
  const isUpdate = !!existingDoc;
  const oldRating = isUpdate ? existingDoc.data().rating : 0;

  await runTransaction(db, async (transaction) => {
    const stationSnap = await transaction.get(stationRef);
    if (!stationSnap.exists()) {
      throw new Error('STATION_NOT_FOUND');
    }
    const station = stationSnap.data();

    let newCount, newSum;
    if (isUpdate) {
      newCount = station.totalCheckins;
      newSum = (station.ratingSum || 0) - oldRating + rating;
    } else {
      newCount = (station.totalCheckins || 0) + 1;
      newSum = (station.ratingSum || 0) + rating;
    }
    const newAvg = newCount > 0 ? newSum / newCount : 0;

    transaction.update(stationRef, {
      totalCheckins: newCount,
      ratingSum: newSum,
      avgRating: newAvg,
      lastUpdated: new Date().toISOString()
    });

    const checkinData = {
      userId: user.id,
      userName: user.name || '',
      userPhone: user.phone || '',
      userRole: user.role || '',
      stationId: stationId,
      stationName: station.name || '',
      rating: rating,
      comment: comment.trim(),
      time: new Date().toISOString()
    };

    if (isUpdate) {
      transaction.update(doc(db, 'checkins', existingDoc.id), {
        rating: rating,
        comment: comment.trim(),
        time: new Date().toISOString()
      });
    } else {
      const newCheckinRef = doc(collection(db, 'checkins'));
      transaction.set(newCheckinRef, { ...checkinData, id: newCheckinRef.id });
    }
  });
}

export function subscribeToUserCheckins(userId, callback) {
  const q = query(collection(db, 'checkins'), where('userId', '==', userId));
  return onSnapshot(q, (snap) => {
    const checkinsMap = {};
    snap.docs.forEach(d => {
      const c = d.data();
      checkinsMap[`station_${c.stationId}`] = {
        rating: c.rating,
        comment: c.comment,
        time: c.time,
        id: c.id
      };
    });
    callback(checkinsMap);
  });
}

export function subscribeToAllCheckins(callback) {
  return onSnapshot(collection(db, 'checkins'), (snap) => {
    callback(snap.docs.map(d => ({ ...d.data(), docId: d.id })));
  });
}

export async function recomputeStationStats(stationId) {
  const q = query(collection(db, 'checkins'), where('stationId', '==', stationId));
  const snap = await getDocs(q);

  const usersSnap = await getDocs(collection(db, 'users'));
  const validUserIds = new Set(usersSnap.docs.map(d => d.id));

  const validRatings = [];
  const orphanDocs = [];

  snap.docs.forEach(d => {
    const data = d.data();
    if (validUserIds.has(data.userId)) {
      validRatings.push(data.rating);
    } else {
      orphanDocs.push(d.ref);
    }
  });

  for (const ref of orphanDocs) {
    await deleteDoc(ref);
  }

  const count = validRatings.length;
  const sum = validRatings.reduce((a, b) => a + b, 0);
  const avg = count > 0 ? sum / count : 0;

  await updateDoc(doc(db, 'stations', String(stationId)), {
    totalCheckins: count,
    ratingSum: sum,
    avgRating: avg,
    lastUpdated: new Date().toISOString()
  });

  return { count, sum, avg, removedOrphans: orphanDocs.length };
}

// ============ ✨ DELETE USER - ลบ user + checkins ที่เกี่ยวข้อง ✨ ============

// ลบ user 1 คน พร้อม checkins ของเขา และปรับสถิติฐานให้ถูกต้อง
export async function deleteUser(userId) {
  // 1. หา checkins ทั้งหมดของ user นี้
  const q = query(collection(db, 'checkins'), where('userId', '==', userId));
  const snap = await getDocs(q);
  const affectedStations = new Set();

  // 2. ลบ checkins ทีละอัน
  for (const docSnap of snap.docs) {
    affectedStations.add(docSnap.data().stationId);
    await deleteDoc(docSnap.ref);
  }

  // 3. ลบตัว user
  await deleteDoc(doc(db, 'users', userId));

  // 4. คำนวณสถิติฐานที่ได้รับผลกระทบใหม่ (ตัด orphan checkin ออก)
  for (const stationId of affectedStations) {
    await recomputeStationStats(stationId);
  }

  return { removedCheckins: snap.docs.length };
}

// ลบ user ทั้งหมด + checkins ทั้งหมด (เคลียร์ข้อมูลก่อนใช้จริง)
export async function clearAllUsers() {
  // ลบ checkins ทั้งหมด
  const checkinsSnap = await getDocs(collection(db, 'checkins'));
  for (const docSnap of checkinsSnap.docs) {
    await deleteDoc(docSnap.ref);
  }

  // ลบ users ทั้งหมด
  const usersSnap = await getDocs(collection(db, 'users'));
  for (const docSnap of usersSnap.docs) {
    await deleteDoc(docSnap.ref);
  }

  // รีเซ็ตสถิติฐานทั้งหมดเป็น 0
  for (const st of STATIONS) {
    try {
      await updateDoc(doc(db, 'stations', String(st.id)), {
        totalCheckins: 0,
        ratingSum: 0,
        avgRating: 0,
        lastUpdated: new Date().toISOString()
      });
    } catch (e) {
      console.error(`Failed to reset station ${st.id}:`, e);
    }
  }

  // รีเซ็ตตัวนับ user ID กลับเป็น 0
  try {
    await setDoc(doc(db, 'counters', 'users'), { count: 0 });
  } catch (e) {
    console.error('Failed to reset user counter:', e);
  }

  return {
    removedUsers: usersSnap.docs.length,
    removedCheckins: checkinsSnap.docs.length
  };
}

// ============ ✨✨ DRAW WINNERS - บันทึกการสุ่มถาวร ✨✨ ============

// บันทึกผู้โชคดี 1 คนลง Firestore
export async function saveDrawWinner(user) {
  const drawData = {
    userId: user.id,
    userName: user.name || user.parentName || user.studentName || '',
    userPhone: user.phone || '',
    userRole: user.role || '',
    userRoleOther: user.roleOther || '',
    userMajor: user.major || '',
    userProvince: user.province || '',
    time: new Date().toISOString()
  };

  const newRef = doc(collection(db, 'draws'));
  await setDoc(newRef, { ...drawData, id: newRef.id });
  return drawData;
}

// ฟังการเปลี่ยนแปลงของผู้โชคดี (real-time)
export function subscribeToDraws(callback) {
  return onSnapshot(collection(db, 'draws'), (snap) => {
    const draws = snap.docs
      .map(d => d.data())
      .sort((a, b) => new Date(b.time) - new Date(a.time));  // ล่าสุดอยู่บน
    callback(draws);
  });
}

// ลบผู้โชคดีทั้งหมด (รีเซ็ตการสุ่ม)
export async function clearAllDraws() {
  const snap = await getDocs(collection(db, 'draws'));
  for (const docSnap of snap.docs) {
    await deleteDoc(docSnap.ref);
  }
  return snap.docs.length;
}