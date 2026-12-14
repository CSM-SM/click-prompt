/* 방문자 카운터: 오늘 접속자 · 동시 접속자 · 누적 접속자 (Firebase Realtime Database)
   - 오늘/누적: 같은 브라우저는 하루 1번만 셉니다 (한국 시간 기준).
   - 동시 접속: 지금 이 사이트를 열어 둔 창 수. 창을 닫으면 자동으로 빠집니다.
   - 저장하는 것은 숫자와 임의 ID뿐이며, 입력한 프롬프트나 파일은 전송하지 않습니다. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getDatabase, ref, onValue, set, remove, onDisconnect, runTransaction, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js';

const DB_URL = 'https://click-prompt-7156c-default-rtdb.asia-southeast1.firebasedatabase.app';
const BEAT = 60 * 1000;          // 접속 신호 주기
const STALE = 3 * 60 * 1000;     // 이보다 오래 신호가 없으면 접속 종료로 간주

const $ = (id) => document.getElementById(id);
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('ko-KR') : '-');
const kstDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());

function show(id, n) {
  const el = $(id);
  if (!el) return;
  const txt = fmt(n);
  if (el.textContent !== txt) {
    el.textContent = txt;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
}

try {
  const db = getDatabase(initializeApp({ databaseURL: DB_URL }));
  let day = kstDay();
  let offset = 0;
  onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });

  /* 1) 방문 수 기록: 브라우저당 하루 1번 */
  const KEY = 'cp_visit_day';
  let counted = null;
  try { counted = localStorage.getItem(KEY); } catch (e) {}
  const isDev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);  // 로컬 테스트는 방문 수에 안 셈
  if (counted !== day && !isDev) {
    Promise.all([
      runTransaction(ref(db, `stats/days/${day}`), (v) => (v || 0) + 1),
      runTransaction(ref(db, 'stats/total'), (v) => (v || 0) + 1)
    ]).then(() => { try { localStorage.setItem(KEY, day); } catch (e) {} })
      .catch((e) => console.warn('[stats] visit', e));
  }

  /* 2) 숫자 실시간 표시 */
  let offToday = null;
  const watchToday = () => {
    if (offToday) offToday();
    offToday = onValue(ref(db, `stats/days/${day}`), (s) => show('statToday', s.val() || 0));
  };
  watchToday();
  onValue(ref(db, 'stats/total'), (s) => show('statTotal', s.val() || 0));

  /* 3) 동시 접속: 창마다 임의 ID, 연결이 끊기면 서버가 자동 삭제 */
  const id = (Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9]/g, '').slice(0, 20);
  const me = ref(db, `online/${id}`);
  onValue(ref(db, '.info/connected'), (s) => {
    if (s.val() === true) onDisconnect(me).remove().then(() => set(me, serverTimestamp()));
  });
  setInterval(() => {
    set(me, serverTimestamp()).catch(() => {});
    const d = kstDay();
    if (d !== day) { day = d; watchToday(); }   // 자정 지나면 오늘 숫자 다시 연결
  }, BEAT);

  onValue(ref(db, 'online'), (s) => {
    const now = Date.now() + offset;
    let n = 0;
    s.forEach((c) => {
      const t = c.val();
      if (typeof t === 'number' && now - t < STALE) n++;
      else if (typeof t === 'number' && now - t > STALE * 5) remove(c.ref).catch(() => {}); // 비정상 종료 흔적 정리
    });
    show('statLive', Math.max(n, 1));
  });

  $('stats')?.classList.add('ready');
} catch (e) {
  console.warn('[stats] init', e);
}
