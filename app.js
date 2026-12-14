/* 클릭프롬 앱 로직 */
(() => {
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), hub = $('#hub'), nodesEl = $('#nodes'), linksEl = $('#links'), panel = $('#panel');
  const PH_TOPIC = '[여기에 주제를 적어주세요]';

  const S = { ai: null, mode: null, ans: {}, idx: 0, topic: '', refs: '', result: null, edited: null };

  /* ---------- 옵션 정규화 ---------- */
  const norm = (o) => {
    if (!Array.isArray(o)) return o;
    return { l: o[0], i: o[1] || '', en: o[2] || '', p: o[3] || '' };
  };
  const normSub = (s) => (Array.isArray(s) ? { l: s[0], i: s[1], role: s[2], task: s[3] } : s);
  const v = (o) => (o ? (o.p || o.l) : '');

  /* ---------- 단계 구성 ---------- */
  function flow() { return S.mode ? FLOWS[S.mode.flow] : null; }
  function steps() {
    const list = [{ key: 'ai', kind: 'ai' }];
    if (S.ai) list.push({ key: 'mode', kind: 'mode' });
    if (S.mode) {
      flow().steps.forEach((st) => list.push({ ...st, kind: 'opt' }));
      list.push({ key: 'topic', kind: 'final' });
      list.push({ key: 'result', kind: 'result' });
    }
    return list;
  }
  function totalSteps() {
    // 아직 모드를 고르지 않았으면 평균적인 길이로 추정
    return S.mode ? steps().length - 1 : 10;
  }
  function optionsFor(st) {
    if (st.kind === 'ai') return AIS.map((a) => ({ l: a.name, mark: a.mark, c: a.color, cap: a.desc, ref: a }));
    if (st.kind === 'mode') return S.ai.modes.map((m) => ({ l: m.name, i: m.icon, cap: m.desc, c: S.ai.color, ref: m }));
    if (st.from) {
      const parent = S.ans[st.from];
      return parent && parent.subs ? parent.subs.map(normSub) : [];
    }
    return st.options.map(norm);
  }
  const isEn = () => S.ai && S.ai.lang === 'en';
  const isXml = () => S.ai && S.ai.fmt === 'xml';

  /* ---------- 프롬프트 생성 ---------- */
  function josaIya(word) {
    const ch = word.charCodeAt(word.length - 1);
    if (ch < 0xac00 || ch > 0xd7a3) return word + '야';
    return word + ((ch - 0xac00) % 28 ? '이야' : '야');
  }
  function josaEulReul(word) {
    const ch = word.charCodeAt(word.length - 1);
    if (ch < 0xac00 || ch > 0xd7a3) return word + '를';
    return word + ((ch - 0xac00) % 28 ? '을' : '를');
  }
  const bullets = (arr) => arr.filter(Boolean).map((x) => '- ' + x).join('\n');
  const many = (key) => (Array.isArray(S.ans[key]) ? S.ans[key] : []);
  const one = (key) => (S.ans[key] && !Array.isArray(S.ans[key]) ? S.ans[key] : null);
  const topic = () => (S.topic.trim() || PH_TOPIC);

  function assemble(sections) {
    const xml = isXml();
    return sections
      .filter((s) => s && s.c && s.c.trim())
      .map((s) => (xml ? `<${s.tag}>\n${s.c.trim()}\n</${s.tag}>` : `## ${s.t}\n${s.c.trim()}`))
      .join('\n\n');
  }
  function refsSection() {
    const r = S.refs.trim();
    return r ? { t: '참고자료·레퍼런스', tag: 'references', c: r + '\n(위 자료를 참고해서 결과물의 수준과 방향을 맞춰줘.)' } : null;
  }

  const BUILDERS = {
    chat() {
      const task = one('task'), why = one('why'), aud = one('audience'), tone = one('tone'), len = one('length');
      return assemble([
        task && { t: '역할', tag: 'role', c: `너는 ${josaIya(task.role)}.` },
        { t: '해야 할 일', tag: 'task', c: `${task ? task.task : '아래 주제로 작업해줘.'}\n- 주제: ${topic()}` },
        why && { t: '목적', tag: 'purpose', c: `이 결과물은 '${why.l}' 용도로 쓸 거야. 이 목적에 맞게 작성해줘.` },
        aud && { t: '대상', tag: 'audience', c: `이 결과물을 보는 사람은 '${aud.l}'이야. 그 눈높이에 맞춰줘.` },
        (tone || len) && { t: '요구사항', tag: 'requirements', c: bullets([tone && `톤: ${tone.l}`, len && `분량: ${len.l}`]) },
        many('format').length && { t: '결과물 형식', tag: 'output_format', c: '다음 형태로 정리해줘.\n' + bullets(many('format').map((f) => f.l)) },
        many('method').length && { t: '진행 방식·주의사항', tag: 'instructions', c: bullets(many('method').map(v)) },
        refsSection()
      ]);
    },
    research() {
      const f = one('field'), t = one('rtype'), sc = one('scope'), pe = one('period');
      return assemble([
        { t: '역할', tag: 'role', c: `너는 ${f ? f.l + ' 분야를' : ''} 깊이 조사하는 리서치 애널리스트야.` },
        { t: '조사 주제', tag: 'task', c: `'${topic()}'에 대해 ${t ? t.l + ' 중심으로' : ''} 조사해줘.` },
        (sc || pe) && { t: '조사 범위', tag: 'scope', c: bullets([sc && `지역: ${sc.l}`, pe && `기간: ${pe.l}`]) },
        many('source').length && { t: '출처 기준', tag: 'sources', c: `다음 출처를 우선해서 참고해줘: ${many('source').map((s) => s.l).join(', ')}\n출처가 불분명한 정보는 쓰지 마.` },
        many('format').length && { t: '결과물 형식', tag: 'output_format', c: bullets(many('format').map((s) => s.l)) },
        many('method').length && { t: '진행 방식·주의사항', tag: 'instructions', c: bullets(many('method').map(v)) },
        refsSection()
      ]);
    },
    code() {
      const ct = one('ctype'), pt = one('ptype'), st = one('stack'), lv = one('level');
      const stackTxt = !st ? '' : st.l === '알아서 추천' ? '가장 적합한 기술을 추천하고, 고른 이유를 먼저 알려줘.' : `${st.l}로 작업해줘.`;
      return assemble([
        { t: '목표', tag: 'goal', c: bullets([ct && `작업 종류: ${ct.l}`, pt && `대상: ${pt.l}`, `설명: ${topic()}`]) },
        lv && { t: '내 상황', tag: 'context', c: v(lv) },
        stackTxt && { t: '기술 스택', tag: 'stack', c: stackTxt },
        many('how').length && { t: '작업 방식', tag: 'workflow', c: bullets(many('how').map(v)) },
        many('done').length && { t: '완료 조건', tag: 'definition_of_done', c: bullets(many('done').map(v)) },
        refsSection()
      ]);
    },
    artifact() {
      const at = one('atype'), st = one('style');
      return assemble([
        { t: '역할', tag: 'role', c: '너는 누구나 쉽게 쓰는 웹 도구를 만드는 프론트엔드 개발자 겸 디자이너야.' },
        { t: '만들 것', tag: 'task', c: `아티팩트로 바로 실행되는 ${at ? at.l : '도구'}를 만들어줘.\n- 내용: ${topic()}` },
        st && { t: '디자인', tag: 'design', c: `${st.l} 느낌으로 디자인해줘.` },
        many('features').length && { t: '필수 기능', tag: 'features', c: bullets(many('features').map((x) => x.l)) },
        many('method').length && { t: '진행 방식·주의사항', tag: 'instructions', c: bullets(many('method').map(v)) },
        refsSection()
      ]);
    },
    image() {
      if (isEn()) {
        const parts = [S.topic.trim() || '[describe your scene]', ...['subject', 'use', 'style', 'light', 'camera'].map((k) => one(k) && one(k).en), ...many('extra').map((x) => x.en)].filter(Boolean);
        const r = one('ratio');
        return parts.join(', ') + (r ? `\n\nAspect ratio: ${r.en}` : '') + (S.refs.trim() ? `\nReference: ${S.refs.trim()}` : '');
      }
      const lines = [
        `장면: ${topic()}`,
        one('subject') && `주인공: ${one('subject').l}`,
        one('use') && `용도: ${one('use').l}`,
        one('style') && `스타일: ${one('style').l}`,
        one('light') && `조명·분위기: ${one('light').l}`,
        one('camera') && `구도: ${one('camera').l}`,
        one('ratio') && `비율: ${one('ratio').l}`,
        many('extra').length && `추가 조건: ${many('extra').map((x) => x.l).join(', ')}`,
        S.refs.trim() && `참고: ${S.refs.trim()}`
      ];
      return '아래 조건으로 이미지를 만들어줘.\n' + bullets(lines);
    },
    video() {
      if (isEn()) {
        const g = (k) => one(k) && one(k).en;
        const out = [
          `${S.topic.trim() || '[describe your scene]'}.`,
          [g('subject'), g('use')].filter(Boolean).join(', '),
          g('motion') && `Camera: ${g('motion')}.`,
          g('style') && `Style: ${g('style')}.`,
          g('mood') && `Mood: ${g('mood')}.`,
          many('extra').length && many('extra').map((x) => x.en).join(', ') + '.',
          g('duration') && `Duration: ${g('duration')}.`,
          g('ratio') && `Aspect ratio: ${g('ratio')}.`,
          S.refs.trim() && `Reference: ${S.refs.trim()}`
        ];
        return out.filter(Boolean).join('\n');
      }
      const lines = [
        `장면: ${topic()}`,
        one('subject') && `주인공: ${one('subject').l}`,
        one('use') && `영상 종류: ${one('use').l}`,
        one('motion') && `카메라 움직임: ${one('motion').l}`,
        one('style') && `스타일: ${one('style').l}`,
        one('mood') && `분위기: ${one('mood').l}`,
        one('duration') && `길이: ${one('duration').l}`,
        one('ratio') && `비율: ${one('ratio').l}`,
        many('extra').length && `추가 조건: ${many('extra').map((x) => x.l).join(', ')}`,
        S.refs.trim() && `참고: ${S.refs.trim()}`
      ];
      return '아래 조건으로 영상을 만들어줘.\n' + bullets(lines);
    },
    assistant() {
      const k = one('kind'), u = one('users'), t = one('tone');
      return assemble([
        { t: '역할', tag: 'role', c: `너는 ${k ? josaIya(v(k)) : '도우미야'}.\n- 이름·주제: ${topic()}` },
        u && { t: '사용자', tag: 'users', c: `주 사용자: ${u.l}` },
        t && { t: '말투', tag: 'tone', c: `항상 ${t.l}로 답한다.` },
        many('must').length && { t: '반드시 지킬 것', tag: 'rules', c: bullets(many('must').map(v)) },
        many('never').length && { t: '하지 말 것', tag: 'never', c: bullets(many('never').map(v)) },
        { t: '첫 대화', tag: 'opening', c: '대화를 시작하면 한 문장으로 자기소개를 하고, 무엇을 도와줄지 물어본다.' },
        refsSection()
      ]);
    },
    slides() {
      const p = one('purpose'), a = one('audience'), pg = one('pages'), d = one('design');
      return assemble([
        { t: '역할', tag: 'role', c: `너는 ${a ? a.l + ' 앞에서 ' : ''}발표할 자료를 만드는 프레젠테이션 전문가야.` },
        { t: '만들 것', tag: 'task', c: `'${topic()}' 주제로 ${p ? p.l + ' ' : ''}발표 슬라이드${pg ? ' ' + pg.l : ''}를 만들어줘.` },
        d && { t: '디자인', tag: 'design', c: `${d.l} 스타일로 통일해줘.` },
        many('include').length && { t: '꼭 넣을 것', tag: 'include', c: bullets(many('include').map((x) => x.l)) },
        many('method').length && { t: '진행 방식·주의사항', tag: 'instructions', c: bullets(many('method').map(v)) },
        refsSection()
      ]);
    }
  };

  function buildPrompt() {
    if (!S.mode) return '';
    return BUILDERS[S.mode.flow]();
  }
  function finalText() { return S.edited != null ? S.edited : buildPrompt(); }

  /* ---------- 렌더링 ---------- */
  function render() {
    const list = steps();
    if (S.idx >= list.length) S.idx = list.length - 1;
    const st = list[S.idx];
    renderTrail(list);
    renderProgress(list);
    renderPreview();
    linksEl.innerHTML = '';
    nodesEl.innerHTML = '';
    panel.className = 'panel';
    panel.innerHTML = '';
    hub.className = 'hub';

    const narrow = stage.clientWidth < 720;
    stage.classList.toggle('list', narrow || st.kind === 'final' || st.kind === 'result');

    if (st.kind === 'final') return renderFinal();
    if (st.kind === 'result') return renderResult();

    const opts = optionsFor(st);
    if (st.multi && S.ans[st.key] === undefined) S.ans[st.key] = (st.preset || []).map((i) => opts[i]).filter(Boolean);

    const stepNo = S.idx + 1;
    const title = st.kind === 'ai' ? '어떤 AI를 쓰나요?' : st.kind === 'mode' ? `${S.ai.name}에서 무엇을 할까요?` : st.q;
    const hint = st.multi ? '여러 개 고를 수 있어요' : st.kind === 'ai' ? '동그라미를 눌러 시작하세요' : '하나를 골라주세요';
    hub.innerHTML = `<div class="step">STEP ${stepNo}</div><div class="q">${title}</div><div class="hint">${hint}</div>`;
    if (st.multi) {
      const b = document.createElement('button');
      b.className = 'next'; b.type = 'button'; b.textContent = '다음 →';
      b.onclick = () => go(S.idx + 1);
      hub.appendChild(b);
    } else if (st.optional) {
      const b = document.createElement('button');
      b.className = 'skip'; b.type = 'button'; b.textContent = '건너뛰기';
      b.onclick = () => { S.ans[st.key] = null; S.edited = null; go(S.idx + 1); };
      hub.appendChild(b);
    }

    opts.forEach((o, i) => {
      const n = document.createElement('button');
      n.type = 'button';
      n.className = 'node' + (st.kind === 'ai' ? ' ai' : '');
      if (o.c) n.style.setProperty('--c', o.c);
      n.style.setProperty('--i', i);
      n.innerHTML = (o.mark ? `<span class="mark">${o.mark}</span>` : `<span class="ic">${o.i || '•'}</span>`) +
        `<span class="lb">${o.l}</span>` + (o.cap ? `<span class="cap">${o.cap}</span>` : '');
      if (isSelected(st, o)) n.classList.add('sel');
      n.onclick = () => choose(st, o, n);
      nodesEl.appendChild(n);
    });
    layout();
  }

  function isSelected(st, o) {
    const cur = st.kind === 'ai' ? S.ai : st.kind === 'mode' ? S.mode : S.ans[st.key];
    if (Array.isArray(cur)) return cur.some((x) => x && x.l === o.l);
    if (!cur) return false;
    return st.kind === 'ai' || st.kind === 'mode' ? cur === o.ref : cur.l === o.l;
  }

  function choose(st, o, el) {
    S.edited = null;
    if (st.multi) {
      const arr = S.ans[st.key] || [];
      const at = arr.findIndex((x) => x.l === o.l);
      if (at >= 0) arr.splice(at, 1); else arr.push(o);
      S.ans[st.key] = arr;
      el.classList.toggle('sel');
      linkHighlight();
      renderPreview();
      return;
    }
    if (st.kind === 'ai') {
      if (S.ai !== o.ref) { S.ai = o.ref; S.mode = null; S.ans = {}; }
    } else if (st.kind === 'mode') {
      if (S.mode !== o.ref) {
        const sameFlow = S.mode && S.mode.flow === o.ref.flow;
        S.mode = o.ref;
        if (!sameFlow) S.ans = {};
      }
    } else {
      const prev = S.ans[st.key];
      S.ans[st.key] = o;
      // 상위 선택이 바뀌면 그에 딸린 하위 선택은 초기화
      if (prev && prev.l !== o.l) flow().steps.filter((x) => x.from === st.key).forEach((x) => delete S.ans[x.key]);
    }
    el.classList.add('sel', 'picked');
    linkHighlight();
    setTimeout(() => go(S.idx + 1), 260);
  }

  function go(i) {
    S.idx = Math.max(0, Math.min(i, steps().length - 1));
    render();
    if (stage.classList.contains('list')) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* 원형 배치 */
  function layout() {
    const nodes = [...nodesEl.children];
    if (stage.classList.contains('list')) { linksEl.innerHTML = ''; return; }
    const W = stage.clientWidth, H = stage.clientHeight;
    const cx = W / 2, cy = H / 2;
    const nodeR = 62;
    const n = nodes.length;
    const rx = Math.min(W / 2 - nodeR - 8, n <= 4 ? 250 : 380);
    const ry = Math.min(H / 2 - nodeR - 22, n <= 4 ? 210 : 270);
    const start = n === 2 ? Math.PI : -Math.PI / 2 + (n % 2 === 0 ? Math.PI / n : 0);
    let svg = '';
    nodes.forEach((el, i) => {
      const a = start + (i * 2 * Math.PI) / n;
      const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.setProperty('--fx', (cx - x) + 'px');
      el.style.setProperty('--fy', (cy - y) + 'px');
      svg += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" data-i="${i}" style="animation-delay:${i * 35}ms"></line>`;
    });
    // 장식용 주변 점
    for (let k = 0; k < 14; k++) {
      const a = Math.random() * Math.PI * 2, r = 1.15 + Math.random() * 0.25;
      svg += `<circle cx="${cx + rx * r * Math.cos(a)}" cy="${cy + ry * r * Math.sin(a)}" r="${2 + Math.random() * 3}" fill="${['#f472b6', '#fbbf24', '#22d3ee', '#a78bfa', '#34d399'][k % 5]}" opacity=".35"></circle>`;
    }
    linksEl.innerHTML = svg;
    linkHighlight();
  }
  function linkHighlight() {
    const nodes = [...nodesEl.children];
    linksEl.querySelectorAll('line').forEach((ln) => {
      const el = nodes[+ln.dataset.i];
      ln.classList.toggle('on', !!(el && el.classList.contains('sel')));
    });
  }

  /* 마지막 단계: 주제 입력 */
  function renderFinal() {
    const hint = flow().topicHint;
    hub.innerHTML = `<div class="step">LAST STEP</div><div class="q">거의 다 왔어요!</div><div class="hint">주제만 적으면 끝</div>`;
    const ph = isEn() && hint.phEn ? hint.phEn : hint.ph;
    panel.innerHTML = `
      <div class="card">
        <div class="field">
          <label for="topicIn">${hint.q} <small>(비워두면 빈칸으로 들어가요)</small></label>
          <input id="topicIn" maxlength="300" placeholder="${ph}" value="${esc(S.topic)}" />
        </div>
        <div class="field">
          <label for="refsIn">참고자료·레퍼런스 <small>(선택 · 링크나 잘된 예시)</small></label>
          <textarea id="refsIn" rows="3" placeholder="예: 잘 만든 경쟁사 페이지 링크, 참고할 문서 주소 (한 줄에 하나)">${esc(S.refs)}</textarea>
          <p class="tip">💡 좋은 예시를 1~3개 넣을수록 결과물이 훨씬 좋아져요. 파일은 AI 채팅창에 직접 첨부하세요.</p>
        </div>
        <div class="go-row">
          <button type="button" class="go" id="goBtn"><span>✨</span>완성하고<br>${S.ai.name} 열기</button>
        </div>
      </div>`;
    panel.classList.add('show');
    const ti = $('#topicIn'), ri = $('#refsIn');
    ti.oninput = () => { S.topic = ti.value; S.edited = null; renderPreview(); };
    ri.oninput = () => { S.refs = ri.value; S.edited = null; renderPreview(); };
    ti.onkeydown = (e) => { if (e.key === 'Enter') $('#goBtn').click(); };
    $('#goBtn').onclick = () => { S.edited = null; launch(true); S.idx = steps().length - 1; render(); };
    setTimeout(() => ti.focus({ preventScroll: true }), 50);
  }

  /* 결과 화면 */
  function renderResult() {
    hub.classList.add('done');
    hub.innerHTML = `<div class="step">COMPLETE</div><div class="q">프롬프트 완성!</div><div class="hint">${S.ai.name} · ${S.mode.name}</div>`;
    const actions = [
      { l: '복사하기', i: '📋', fn: () => { copyText(finalText()); toast('프롬프트를 복사했어요.'); } },
      { l: `${S.ai.name} 열기`, i: '🚀', primary: true, fn: () => launch(false) },
      { l: '고쳐서 다시', i: '✏️', fn: () => go(steps().length - 2) },
      { l: '처음부터', i: '↺', fn: reset }
    ];
    actions.forEach((a, i) => {
      const n = document.createElement('button');
      n.type = 'button';
      n.className = 'node action' + (a.primary ? ' primary' : '');
      n.style.setProperty('--i', i);
      n.innerHTML = `<span class="ic">${a.i}</span><span class="lb">${a.l}</span>`;
      n.onclick = a.fn;
      nodesEl.appendChild(n);
    });
    const url = launchUrl(finalText());
    panel.innerHTML = `
      <div class="card">
        <label for="resultText">완성된 프롬프트 <small>(직접 고쳐도 돼요)</small></label>
        <textarea id="resultText" class="result-text">${esc(finalText())}</textarea>
        <p class="result-hint">${launchHint()}<br>새 창이 안 열렸다면 <a href="${url}" target="_blank" rel="noopener">여기를 눌러 ${S.ai.name} 열기</a></p>
      </div>`;
    panel.classList.add('show');
    const rt = $('#resultText');
    rt.oninput = () => { S.edited = rt.value; renderPreview(); };
  }

  function renderTrail(list) {
    const t = $('#trail');
    t.innerHTML = '';
    if (S.idx > 0) {
      const b = document.createElement('button');
      b.className = 'back'; b.type = 'button'; b.textContent = '← 이전';
      b.onclick = () => go(S.idx - 1);
      t.appendChild(b);
    }
    const items = [];
    list.forEach((st, i) => {
      if (i >= S.idx || st.kind === 'final' || st.kind === 'result') return;
      let label = '', icon = '', color = '';
      if (st.kind === 'ai') { label = S.ai && S.ai.name; icon = S.ai && S.ai.mark; color = S.ai && S.ai.color; }
      else if (st.kind === 'mode') { label = S.mode && S.mode.name; icon = S.mode && S.mode.icon; }
      else {
        const a = S.ans[st.key];
        if (Array.isArray(a)) { label = a.length ? a.map((x) => x.l).join(', ') : '선택 없음'; icon = st.multi ? '☑' : ''; }
        else if (a) { label = a.l; icon = a.i; }
        else label = '건너뜀';
      }
      if (!label) return;
      items.push({ i, label: label.length > 22 ? label.slice(0, 21) + '…' : label, icon, color });
    });
    items.forEach((it, k) => {
      if (k > 0) { const s = document.createElement('span'); s.className = 'crumb-sep'; t.appendChild(s); }
      const c = document.createElement('button');
      c.type = 'button'; c.className = 'crumb'; c.title = '이 단계로 돌아가기';
      c.innerHTML = `<span class="dot" style="${it.color ? `background:${it.color};color:#0b0f17;font-weight:800` : ''}">${it.icon || '•'}</span>${it.label}`;
      c.onclick = () => go(it.i);
      t.appendChild(c);
    });
  }

  function renderProgress(list) {
    const total = totalSteps();
    const cur = Math.min(S.idx + 1, total);
    const st = list[S.idx];
    $('#progressFill').style.width = (st.kind === 'result' ? 100 : Math.round((S.idx / total) * 100)) + '%';
    $('#progressText').textContent = st.kind === 'result' ? '완성' : S.mode ? `${cur} / ${total}단계` : `${cur}단계`;
  }

  function renderPreview() {
    const txt = S.mode ? finalText() : '';
    const pre = $('#previewText');
    if (!txt) {
      pre.textContent = S.ai ? `${S.ai.name}에서 할 일을 고르면 프롬프트가 만들어지기 시작해요.` : 'AI를 고르면 여기에서 프롬프트가 만들어지는 과정을 볼 수 있어요.';
    } else {
      pre.innerHTML = esc(txt).split(esc(PH_TOPIC)).join(`<span class="ph">${esc(PH_TOPIC)}</span>`);
    }
    $('#previewCount').textContent = txt.length + '자';
  }

  /* ---------- 실행·복사 ---------- */
  function launchUrl(text) {
    const m = S.mode;
    if (!m.prefill) return m.launch;
    const url = m.launch.replace('{q}', encodeURIComponent(text));
    return url.length > 12000 ? m.launch.replace(/\?.*$/, '') : url;
  }
  function launchHint() {
    const m = S.mode;
    let h = m.prefill
      ? (m.autoSend ? `${S.ai.name}에 프롬프트가 들어가고 바로 실행돼요.` : `${S.ai.name} 입력창에 프롬프트가 자동으로 들어가요. 확인 후 전송만 누르세요.`)
      : `${S.ai.name}은(는) 자동 입력을 지원하지 않아 프롬프트를 복사해 두었어요. 입력창에 Ctrl+V(붙여넣기) 하세요.`;
    if (m.pasteHint) h += ' ' + m.pasteHint;
    return h;
  }
  function launch(first) {
    const text = finalText();
    copyText(text);
    const w = window.open(launchUrl(text), '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* 무시 */ } }
    toast((w ? '' : '팝업이 막혔어요. 아래 링크를 눌러 여세요. ') + (first ? '프롬프트 완성! ' : '') + launchHint());
  }
  function copyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* 아래 방식으로 재시도 */ }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(() => {});
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4800);
  }
  function reset() {
    Object.assign(S, { ai: null, mode: null, ans: {}, idx: 0, topic: '', refs: '', edited: null });
    render();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- 기타 UI ---------- */
  $('#previewCopy').onclick = () => {
    const t = S.mode ? finalText() : '';
    if (!t) return toast('아직 만든 프롬프트가 없어요.');
    copyText(t); toast('지금까지 만든 프롬프트를 복사했어요.');
  };
  $('#previewToggle').onclick = () => $('#preview').classList.toggle('open');

  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(render, 150); });

  /* 배경: 별자리처럼 떠다니는 점 */
  (function bg() {
    const cv = $('#bg'), ctx = cv.getContext('2d');
    const colors = ['#f472b6', '#fb7185', '#fbbf24', '#22d3ee', '#a78bfa', '#34d399', '#64748b'];
    let pts = [], W, H;
    function size() {
      W = cv.width = innerWidth * devicePixelRatio; H = cv.height = innerHeight * devicePixelRatio;
      const n = Math.min(70, Math.round((innerWidth * innerHeight) / 22000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: (1.5 + Math.random() * 2.5) * devicePixelRatio, c: colors[(Math.random() * colors.length) | 0] }));
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      const lim = 140 * devicePixelRatio;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < lim) { ctx.strokeStyle = `rgba(148,163,184,${0.12 * (1 - d / lim)})`; ctx.lineWidth = devicePixelRatio; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.globalAlpha = .45; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);
    }
    size(); addEventListener('resize', size); tick();
  })();

  render();
  window.__clickprom = { S, buildPrompt, steps, go, render };
})();
