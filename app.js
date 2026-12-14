/* 클릭프롬 v2: 3D 구체 + 가운데로 확대되는 단계 전환 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const stage = $('#stage'), headEl = $('#head'), hubEl = $('#hub'), nodesEl = $('#nodes'), linksEl = $('#links'), panel = $('#panel');
  const PH_TOPIC = '[여기에 주제를 적어주세요]';

  /* 브랜드 구체 색상 (로고는 icons.js의 LOGOS) */
  const BRAND = {
    aside: { c: '#0a9bff', c2: '#0558c9', ink: '#fff' },
    chatgpt: { c: '#10a37f', ink: '#fff' },
    claude: { c: '#d97757', ink: '#fff' },
    gemini: { c: '#4f7ef5', c2: '#9b5de5', ink: '#fff' },
    grok: { c: '#d5dae1', c2: '#7d8592', ink: '#0b0d12' },
    kimi: { c: '#2a2b36', c2: '#050507', ink: '#fff' },
    perplexity: { c: '#1f9aa8', ink: '#fff' },
    deepseek: { c: '#4d6bfe', ink: '#fff' },
    higgsfield: { c: '#d2f53c', c2: '#7f9a12', ink: '#0b0d12' },
    flow: { c: '#2c3142', c2: '#050608', ink: '#fff' },
    custom: { c: '#6b7385', ink: '#fff' }
  };
  const ACCENT = { aside: '#0a9bff', chatgpt: '#10a37f', claude: '#d97757', gemini: '#6d7cf2', perplexity: '#1f9aa8', deepseek: '#4d6bfe', higgsfield: '#c6e83a', flow: '#8b7bff' };

  const S = { ai: null, mode: null, ans: {}, custom: {}, idx: 0, topic: '', refs: '', files: [], edited: null };
  let busy = false;

  /* ---------- 아이콘·구체 HTML ---------- */
  const svgIcon = (name, cls = 'ic') => {
    const body = ICONS[name] || ICONS.circle;
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };
  const iconHTML = (name) => {
    if (!name) return svgIcon('circle');
    if (name.startsWith('txt:')) { const t = name.slice(4); return `<span class="tx" data-len="${t.length}">${esc(t)}</span>`; }
    return svgIcon(name);
  };
  const logoHTML = (id, name) => {
    const L = LOGOS[id];
    if (!L) return `<span class="ini">${esc((name || '?').slice(0, 1).toUpperCase())}</span>`;
    return `<svg class="logo" viewBox="${L.vb}" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${L.body}</svg>`;
  };
  /* item: {type:'ai'|'opt'|'start'|'custom', ...} */
  function orbHTML(item, extra = '') {
    if (item.type === 'ai') {
      const b = BRAND[item.ai.id] || BRAND.custom;
      return `<div class="orb brand" style="--c:${b.c};--c2:${b.c2 || b.c};--ink:${b.ink}">${logoHTML(item.ai.id, item.ai.name)}${extra}</div>`;
    }
    if (item.type === 'custom') return `<div class="orb glass dashed"><span class="ring-dash"></span>${svgIcon('pencil-line')}${extra}</div>`;
    if (item.type === 'start') return `<div class="orb glass">${svgIcon('sparkles')}${extra}</div>`;
    return `<div class="orb glass">${iconHTML(item.i)}${extra}</div>`;
  }
  const badge = () => `<span class="badge">${svgIcon('check', 'ck')}</span>`;

  /* ---------- 옵션 정규화 ---------- */
  const norm = (o) => (Array.isArray(o) ? { l: o[0], i: o[1] || '', en: o[2] || '', p: o[3] || '', ws: o[4] || null } : o);
  const normSub = (s) => (Array.isArray(s) ? { l: s[0], i: s[1], role: s[2], task: s[3] } : s);
  const v = (o) => (o ? (o.p || o.l) : '');

  function makeCustomAI(name) {
    return {
      id: 'custom', name, desc: '직접 입력한 AI', custom: true,
      modes: [
        { id: 'chat', name: '채팅', icon: 'message-circle', desc: '질문·글쓰기·기획', flow: 'chat' },
        { id: 'research', name: '리서치', icon: 'telescope', desc: '자료 조사', flow: 'research' },
        { id: 'image', name: '이미지', icon: 'image', desc: '이미지 생성', flow: 'image' },
        { id: 'video', name: '영상', icon: 'clapperboard', desc: '영상 생성', flow: 'video' },
        { id: 'code', name: '코딩', icon: 'code-xml', desc: '코드 작성', flow: 'code' }
      ]
    };
  }

  /* ---------- 단계 구성 ---------- */
  const flow = () => (S.mode ? FLOWS[S.mode.flow] : null);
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
  function optionsFor(st) {
    if (st.kind === 'ai') return AIS.map((a) => ({ type: 'ai', l: a.name, cap: a.desc, ai: a, ref: a }));
    if (st.kind === 'mode') return S.ai.modes.map((m) => ({ type: 'opt', l: m.name, i: m.icon, cap: m.desc, ref: m }));
    let base = [];
    if (st.from) { const parent = S.ans[st.from]; base = parent && parent.subs ? parent.subs.map(normSub) : []; }
    else base = st.options.map(norm);
    base = base.map((o) => ({ ...o, type: 'opt' }));
    return base.concat((S.custom[st.key] || []).map((o) => ({ ...o, type: 'opt' })));
  }
  const isEn = () => S.ai && S.ai.lang === 'en';
  const isXml = () => S.ai && S.ai.fmt === 'xml';

  /* 지금까지 마지막으로 고른 하나(허브에 크게 보일 항목) */
  function hubItem(list) {
    let item = { type: 'start', l: '시작' };
    for (let i = 0; i < S.idx && i < list.length; i++) {
      const st = list[i];
      if (st.kind === 'ai' && S.ai) item = { type: 'ai', ai: S.ai, l: S.ai.name };
      else if (st.kind === 'mode' && S.mode) item = { type: 'opt', i: S.mode.icon, l: S.mode.name };
      else if (st.kind === 'opt') { const a = S.ans[st.key]; if (a && !Array.isArray(a)) item = { type: 'opt', i: a.i, l: a.l }; }
    }
    return item;
  }

  /* ---------- 프롬프트 생성 ---------- */
  function josaIya(word) {
    const ch = word.charCodeAt(word.length - 1);
    if (ch < 0xac00 || ch > 0xd7a3) return word + '야';
    return word + ((ch - 0xac00) % 28 ? '이야' : '야');
  }
  const bullets = (arr) => arr.filter(Boolean).map((x) => '- ' + x).join('\n');
  const many = (key) => (Array.isArray(S.ans[key]) ? S.ans[key] : []);
  const one = (key) => (S.ans[key] && !Array.isArray(S.ans[key]) ? S.ans[key] : null);
  const topic = () => (S.topic.trim() || PH_TOPIC);
  const fileNames = () => S.files.map((f) => f.name);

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
  function filesSection() {
    if (!S.files.length) return null;
    return { t: '첨부파일', tag: 'attachments', c: '아래 파일을 이 대화에 첨부했어. 파일 내용을 먼저 확인하고, 그 내용을 근거로 작업해줘.\n' + bullets(fileNames()) };
  }

  const BUILDERS = {
    agent() {
      const at = one('atask'), stop = one('stop');
      const page = S.mode && S.mode.id === 'ask';
      return assemble([
        { t: '목표', tag: 'goal', c: `${at ? v(at) : '아래 작업을 해줘.'}\n- 해야 할 일: ${topic()}${page ? '\n- 기준: 지금 열려 있는 페이지' : ''}` },
        many('sites').length && { t: '작업할 사이트', tag: 'sites', c: bullets(many('sites').map(v)) + '\n(이미 로그인된 계정을 그대로 사용해줘.)' },
        many('output').length && { t: '결과물', tag: 'output', c: bullets(many('output').map(v)) },
        stop && { t: '멈출 지점', tag: 'stop', c: v(stop) },
        many('rules').length && { t: '규칙', tag: 'rules', c: bullets(many('rules').map(v)) },
        filesSection(), refsSection()
      ]);
    },
    routine() {
      const rt = one('rtask'), fq = one('freq');
      return assemble([
        { t: '루틴 등록', tag: 'routine', c: `아래 작업을 루틴으로 등록하고 ${fq ? (fq.l.endsWith('마다') ? fq.l : fq.l + '에') : '정해진 시간마다'} 실행해줘.` },
        { t: '매번 할 일', tag: 'task', c: `${rt ? v(rt) : '아래 내용을 확인해줘.'}\n- 대상: ${topic()}` },
        many('sites').length && { t: '확인할 사이트', tag: 'sites', c: bullets(many('sites').map(v)) },
        many('output').length && { t: '결과 전달', tag: 'output', c: bullets(many('output').map(v)) },
        many('rules').length && { t: '규칙', tag: 'rules', c: bullets(many('rules').map(v)) },
        filesSection(), refsSection()
      ]);
    },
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
        filesSection(), refsSection()
      ]);
    },
    research() {
      const f = one('field'), t = one('rtype'), sc = one('scope'), pe = one('period');
      return assemble([
        { t: '역할', tag: 'role', c: `너는 ${f ? f.l + ' 분야를 ' : ''}깊이 조사하는 리서치 애널리스트야.` },
        { t: '조사 주제', tag: 'task', c: `'${topic()}'에 대해 ${t ? t.l + ' 중심으로 ' : ''}조사해줘.` },
        (sc || pe) && { t: '조사 범위', tag: 'scope', c: bullets([sc && `지역: ${sc.l}`, pe && `기간: ${pe.l}`]) },
        many('source').length && { t: '출처 기준', tag: 'sources', c: `다음 출처를 우선해서 참고해줘: ${many('source').map((s) => s.l).join(', ')}\n출처가 불분명한 정보는 쓰지 마.` },
        many('format').length && { t: '결과물 형식', tag: 'output_format', c: bullets(many('format').map((s) => s.l)) },
        many('method').length && { t: '진행 방식·주의사항', tag: 'instructions', c: bullets(many('method').map(v)) },
        filesSection(), refsSection()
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
        filesSection(), refsSection()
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
        filesSection(), refsSection()
      ]);
    },
    image() {
      if (isEn()) {
        const parts = [S.topic.trim() || '[describe your scene]', ...['subject', 'use', 'style', 'light', 'camera'].map((k) => one(k) && (one(k).en || one(k).l)), ...many('extra').map((x) => x.en || x.l)].filter(Boolean);
        const r = one('ratio');
        return parts.join(', ') + (r ? `\n\nAspect ratio: ${r.en || r.l}` : '') + (S.files.length ? `\nReference images attached: ${fileNames().join(', ')}` : '') + (S.refs.trim() ? `\nReference: ${S.refs.trim()}` : '');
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
        S.files.length && `참고 파일(첨부함): ${fileNames().join(', ')}`,
        S.refs.trim() && `참고: ${S.refs.trim()}`
      ];
      return '아래 조건으로 이미지를 만들어줘.\n' + bullets(lines);
    },
    veo() {
      const g = (k) => one(k) && (one(k).en || one(k).l);
      const frames = S.mode && S.mode.id === 'frames';
      const audio = many('audio').map((x) => x.en || x.l);
      return [
        frames && 'Use the uploaded image as the first frame and bring it to life.',
        `${S.topic.trim() || '[describe your scene]'}.`,
        [g('subject'), g('use')].filter(Boolean).join(', '),
        g('motion') && `Camera: ${g('motion')}.`,
        g('style') && `Style: ${g('style')}.`,
        g('mood') && `Mood: ${g('mood')}.`,
        audio.length && `Audio: ${audio.join(', ')}.`,
        many('extra').length && many('extra').map((x) => x.en || x.l).join(', ') + '.',
        g('ratio') && `Aspect ratio: ${g('ratio')}.`,
        S.files.length && `${frames ? 'First frame image' : 'Reference files'}: ${fileNames().join(', ')}`,
        S.refs.trim() && `Reference: ${S.refs.trim()}`
      ].filter(Boolean).join('\n');
    },
    video() {
      if (isEn()) {
        const g = (k) => one(k) && (one(k).en || one(k).l);
        return [
          `${S.topic.trim() || '[describe your scene]'}.`,
          [g('subject'), g('use')].filter(Boolean).join(', '),
          g('motion') && `Camera: ${g('motion')}.`,
          g('style') && `Style: ${g('style')}.`,
          g('mood') && `Mood: ${g('mood')}.`,
          many('extra').length && many('extra').map((x) => x.en || x.l).join(', ') + '.',
          g('duration') && `Duration: ${g('duration')}.`,
          g('ratio') && `Aspect ratio: ${g('ratio')}.`,
          S.files.length && `Reference files attached: ${fileNames().join(', ')}`,
          S.refs.trim() && `Reference: ${S.refs.trim()}`
        ].filter(Boolean).join('\n');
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
        S.files.length && `참고 파일(첨부함): ${fileNames().join(', ')}`,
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
        S.files.length && { t: '지식 파일', tag: 'knowledge', c: '업로드한 지식 파일을 우선 참고해서 답한다.\n' + bullets(fileNames()) },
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
        filesSection(), refsSection()
      ]);
    }
  };
  const buildPrompt = () => (S.mode ? BUILDERS[S.mode.flow]() : '');
  const finalText = () => (S.edited != null ? S.edited : buildPrompt());

  /* ---------- 렌더링 ---------- */
  function render(opts = {}) {
    const list = steps();
    if (S.idx >= list.length) S.idx = list.length - 1;
    const st = list[S.idx];
    document.documentElement.style.setProperty('--accent', (S.ai && ACCENT[S.ai.id]) || '#e2c48a');
    renderTop(list);
    renderTrail(list);
    renderPreview();
    stage.classList.remove('leaving');
    linksEl.innerHTML = '';
    linksEl.classList.toggle('still', !!opts.still);
    nodesEl.innerHTML = '';
    nodesEl.classList.toggle('still', !!opts.still);
    panel.className = 'panel';
    panel.innerHTML = '';

    const narrow = stage.clientWidth < 760;
    stage.classList.toggle('list', narrow || st.kind === 'final' || st.kind === 'result');

    // 허브: 직전에 고른 항목이 가운데에 크게
    const hi = st.kind === 'result' ? { type: 'ai', ai: S.ai, l: S.ai.name } : hubItem(list);
    hubEl.className = 'hub' + (opts.arrive || opts.still ? '' : ' enter');
    hubEl.innerHTML = `<span class="halo-ring"></span>${orbHTML(hi, st.kind === 'result' ? badge() : '')}<div class="hub-lb">${esc(hi.l)}</div>`;
    if (!opts.arrive && !opts.still) setTimeout(() => { const o = $('.orb', hubEl); if (o) o.classList.add('breath'); }, 900);
    else $('.orb', hubEl).classList.add('breath');

    headEl.className = 'head' + (opts.still ? '' : ' enter');
    if (st.kind === 'final') return renderFinal();
    if (st.kind === 'result') return renderResult();

    const optsList = optionsFor(st);
    if (st.multi && S.ans[st.key] === undefined) S.ans[st.key] = (st.preset || []).map((i) => optsList[i]).filter(Boolean);

    const total = steps().length - 1;
    const title = st.kind === 'ai' ? '어떤 AI를 쓰나요?' : st.kind === 'mode' ? `${S.ai.name}에서 무엇을 할까요?` : st.q;
    const hint = st.multi ? '여러 개를 고를 수 있어요' : st.kind === 'ai' ? '동그라미를 눌러 시작하세요' : '하나를 골라주세요';
    headEl.innerHTML = `<div class="step">STEP ${S.idx + 1}${S.mode ? ' / ' + total : ''}</div><h2>${esc(title)}</h2><p>${hint} · 원하는 게 없으면 <b style="color:var(--gold);font-weight:600">직접 입력</b></p>`;
    if (st.multi || st.optional) {
      const row = document.createElement('div');
      row.className = 'head-actions';
      if (st.optional && !st.multi) row.innerHTML = `<button type="button" class="btn ghost" data-act="skip">건너뛰기</button>`;
      if (st.multi) row.innerHTML = `<button type="button" class="btn primary" data-act="next">다음 단계 ${svgIcon('chevron-right', '')}</button>`;
      headEl.appendChild(row);
      row.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.act === 'skip') S.ans[st.key] = null;
        S.edited = null;
        softGo(S.idx + 1);
      };
    }

    optsList.forEach((o, i) => nodesEl.appendChild(makeNode(o, i, st)));
    // 직접 입력
    const cu = makeNode({ type: 'custom', l: '직접 입력', cap: st.kind === 'ai' ? '다른 AI' : '' }, optsList.length, st);
    cu.onclick = () => openCustom(st, cu);
    nodesEl.appendChild(cu);
    layout(!!opts.still);
  }

  function makeNode(o, i, st) {
    const n = document.createElement('button');
    n.type = 'button';
    n.className = 'node';
    n.style.setProperty('--i', i);
    n.innerHTML = `<span class="halo"></span>${orbHTML(o, o.type === 'custom' ? '' : badge())}<span class="lb">${esc(o.l)}</span>${o.cap ? `<span class="cap">${esc(o.cap)}</span>` : ''}`;
    if (o.type !== 'custom') {
      if (isSelected(st, o)) n.classList.add('sel');
      n.onclick = () => choose(st, o, n);
    }
    return n;
  }

  function isSelected(st, o) {
    const cur = st.kind === 'ai' ? S.ai : st.kind === 'mode' ? S.mode : S.ans[st.key];
    if (Array.isArray(cur)) return cur.some((x) => x && x.l === o.l);
    if (!cur) return false;
    return st.kind === 'ai' || st.kind === 'mode' ? cur === o.ref || (cur.custom && cur.name === o.l) : cur.l === o.l;
  }

  function choose(st, o, el) {
    if (busy) return;
    S.edited = null;
    ripple(el);
    if (st.multi) {
      const arr = S.ans[st.key] || [];
      const at = arr.findIndex((x) => x.l === o.l);
      if (at < 0 && o.ws) return openWs(st, o, el);   // 회사 전용 주소가 있는 사이트(예: 플로우)
      if (at >= 0) arr.splice(at, 1); else arr.push(o);
      S.ans[st.key] = arr;
      el.classList.toggle('sel');
      linkHighlight();
      renderPreview();
      renderTrail(steps());
      return;
    }
    applySingle(st, o);
    el.classList.add('sel');
    linkHighlight();
    flyAndGo(el, S.idx + 1);
  }

  function applySingle(st, o) {
    if (st.kind === 'ai') {
      if (S.ai !== o.ref) { S.ai = o.ref; S.mode = null; S.ans = {}; S.custom = {}; }
    } else if (st.kind === 'mode') {
      if (S.mode !== o.ref) {
        const same = S.mode && S.mode.flow === o.ref.flow;
        S.mode = o.ref;
        if (!same) { S.ans = {}; S.custom = {}; }
      }
    } else {
      const prev = S.ans[st.key];
      S.ans[st.key] = o;
      if (prev && prev.l !== o.l) flow().steps.filter((x) => x.from === st.key).forEach((x) => { delete S.ans[x.key]; delete S.custom[x.key]; });
    }
  }

  /* ---------- 직접 입력 ---------- */
  const dlg = $('#dlg'), dlgInput = $('#dlgInput');
  let dlgCtx = null;
  function openCustom(st, nodeEl) {
    if (busy) return;
    dlgCtx = { st, nodeEl };
    const isAI = st.kind === 'ai';
    $('#dlgTitle').textContent = isAI ? '다른 AI 직접 입력' : '직접 입력';
    $('#dlgDesc').textContent = isAI ? '목록에 없는 AI 이름을 적어주세요. (완성 후 프롬프트를 복사해 붙여넣으면 돼요)' : st.kind === 'mode' ? '하고 싶은 작업을 적어주세요.' : `「${st.q || ''}」 원하는 항목을 적어주세요.`;
    dlgInput.placeholder = isAI ? '예: Copilot, 뤼튼, Midjourney' : '예: ' + exampleFor(st);
    dlgInput.value = '';
    dlgInput.maxLength = 60;
    $('.dlg-orb', dlg).innerHTML = orbHTML({ type: 'custom' });
    dlg.hidden = false;
    setTimeout(() => dlgInput.focus(), 60);
  }
  function exampleFor(st) {
    const ex = { purpose: '여행 콘텐츠 기획', task: '유튜브 대본', why: '사내 교육 자료', audience: '시니어 고객', tone: '차분하고 따뜻하게', format: '카드뉴스 문구', length: '1분 분량', method: '이모지 사용 금지', mode: '보고서 요약' };
    return ex[st.key] || '원하는 내용을 짧게';
  }
  /* 회사 워크스페이스 주소: 이 브라우저(localStorage)에만 저장 */
  const wsKey = (o) => 'cp_ws_' + o.ws.id;
  function openWs(st, o, nodeEl) {
    if (busy) return;
    dlgCtx = { ws: true, st, o, nodeEl };
    $('#dlgTitle').textContent = `${o.l} 주소 (선택)`;
    $('#dlgDesc').textContent = `회사 전용 ${o.l} 주소가 있으면 붙여넣으세요. 이 브라우저에만 저장되고 서버로 보내지 않아요. 없으면 비워두고 선택하기를 누르세요.`;
    dlgInput.placeholder = o.ws.ph;
    dlgInput.maxLength = 300;
    let saved = '';
    try { saved = localStorage.getItem(wsKey(o)) || ''; } catch (e) { /* 무시 */ }
    dlgInput.value = saved;
    $('.dlg-orb', dlg).innerHTML = orbHTML({ type: 'opt', i: o.i, l: o.l });
    dlg.hidden = false;
    setTimeout(() => { dlgInput.focus(); dlgInput.select(); }, 60);
  }
  function normUrl(val) {
    if (!val) return '';
    try { const u = new URL(/^https?:\/\//i.test(val) ? val : 'https://' + val); return u.origin; } catch (e) { return ''; }
  }
  function confirmWs() {
    const { st, o, nodeEl } = dlgCtx;
    const url = normUrl(dlgInput.value.trim());
    if (dlgInput.value.trim() && !url) return dlgInput.focus();
    closeCustom();
    try { if (url) localStorage.setItem(wsKey(o), url); else localStorage.removeItem(wsKey(o)); } catch (e) { /* 무시 */ }
    const picked = url ? { ...o, p: `${o.ws.name} (회사 주소: ${url})` } : o;
    S.ans[st.key] = (S.ans[st.key] || []).concat(picked);
    nodeEl.classList.add('sel');
    linkHighlight();
    renderPreview();
    renderTrail(steps());
  }
  function closeCustom() { dlg.hidden = true; dlgCtx = null; }
  function confirmCustom() {
    if (dlgCtx && dlgCtx.ws) return confirmWs();
    const val = dlgInput.value.trim();
    if (!val || !dlgCtx) return dlgInput.focus();
    const { st, nodeEl } = dlgCtx;
    closeCustom();
    S.edited = null;
    if (st.kind === 'ai') {
      const ai = makeCustomAI(val);
      S.ai = ai; S.mode = null; S.ans = {}; S.custom = {};
      return flyAndGo(nodeEl, S.idx + 1);
    }
    if (st.kind === 'mode') {
      const m = { id: 'custom', name: val, icon: 'pencil-line', desc: '직접 입력', flow: 'chat', custom: true };
      const same = S.mode && S.mode.flow === 'chat';
      S.mode = m; if (!same) { S.ans = {}; S.custom = {}; }
      return flyAndGo(nodeEl, S.idx + 1);
    }
    const o = st.from
      ? { l: val, i: 'pencil-line', role: `${val} 분야의 전문가`, task: `${val} 작업을 해줘. 결과물을 바로 쓸 수 있게 완성도 있게 만들어줘.`, custom: true }
      : { l: val, i: 'pencil-line', en: val, p: val, custom: true };
    (S.custom[st.key] = S.custom[st.key] || []).push(o);
    if (st.multi) {
      S.ans[st.key] = (S.ans[st.key] || []).concat(o);
      render({ still: true });
      return;
    }
    applySingle(st, o);
    flyAndGo(nodeEl, S.idx + 1);
  }
  $('#dlgOk').onclick = confirmCustom;
  $('#dlgCancel').onclick = closeCustom;
  dlg.onclick = (e) => { if (e.target === dlg) closeCustom(); };
  dlgInput.onkeydown = (e) => { if (e.key === 'Enter') confirmCustom(); if (e.key === 'Escape') closeCustom(); };

  /* ---------- 전환 효과 ---------- */
  function ripple(el) {
    const r = document.createElement('span');
    r.className = 'ripple';
    el.appendChild(r);
    setTimeout(() => r.remove(), 950);
  }
  /* 고른 구체가 가운데로 날아가 커지고, 다음 가지가 그 구체에서 뻗어 나옴 */
  async function flyAndGo(nodeEl, nextIdx) {
    if (busy) return;
    busy = true;
    const src = $('.orb', nodeEl);
    const hubOrb = $('.orb', hubEl);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!src || !hubOrb || reduce) { busy = false; return go(nextIdx); }
    const r = src.getBoundingClientRect();
    const h = hubOrb.getBoundingClientRect();
    const fly = src.cloneNode(true);
    fly.classList.add('flyer');
    Object.assign(fly.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const b = $('.badge', fly); if (b) b.remove();
    document.body.appendChild(fly);
    src.style.visibility = 'hidden';
    nodeEl.classList.add('flying-src');
    await wait(140);
    stage.classList.add('leaving');
    const k = h.width / r.width;
    const dx = (h.left + h.width / 2) - (r.left + r.width / 2);
    const dy = (h.top + h.height / 2) - (r.top + r.height / 2);
    const anim = fly.animate(
      [
        { transform: 'translate(0,0) scale(1)', filter: 'brightness(1)' },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 14}px) scale(${1 + (k - 1) * 0.45})`, filter: 'brightness(1.25)', offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, filter: 'brightness(1)' }
      ],
      { duration: 820, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }
    );
    await Promise.race([anim.finished, wait(1100)]);
    go(nextIdx, { arrive: true });
    // 새 허브 위치로 살짝 맞춘 뒤 사라짐
    const nh = $('.orb', hubEl).getBoundingClientRect();
    const cur = fly.getBoundingClientRect();
    const ddx = (nh.left + nh.width / 2) - (cur.left + cur.width / 2), ddy = (nh.top + nh.height / 2) - (cur.top + cur.height / 2);
    const k2 = nh.width / r.width;
    const a2 = fly.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 1 }, { transform: `translate(${dx + ddx}px, ${dy + ddy}px) scale(${k2})`, opacity: 0 }],
      { duration: Math.abs(ddy) + Math.abs(ddx) > 4 ? 520 : 260, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
    );
    await Promise.race([a2.finished, wait(700)]);
    fly.remove();
    busy = false;
  }
  async function softGo(i) {
    if (busy) return;
    busy = true;
    stage.classList.add('leaving');
    await wait(360);
    busy = false;
    go(i);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function go(i, opts = {}) {
    S.idx = Math.max(0, Math.min(i, steps().length - 1));
    render(opts);
    if (stage.classList.contains('list')) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* 원형 배치 */
  function layout(still) {
    const nodes = [...nodesEl.children];
    const list = stage.classList.contains('list');
    if (list) {
      // 세로 배치: 허브에서 뻗어 나오는 느낌만 주기
      requestAnimationFrame(() => {
        const hr = $('.orb', hubEl).getBoundingClientRect();
        nodes.forEach((el) => {
          const o = $('.orb', el).getBoundingClientRect();
          el.style.setProperty('--fx', (hr.left + hr.width / 2 - (o.left + o.width / 2)) + 'px');
          el.style.setProperty('--fy', (hr.top + hr.height / 2 - (o.top + o.height / 2)) + 'px');
        });
      });
      return;
    }
    const W = stage.clientWidth, H = stage.clientHeight;
    const headH = headEl.offsetHeight + 24;
    const cx = W / 2, cy = headH + (H - headH) / 2;
    const nodeS = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--node-s')) || 86;
    const hubS = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hub-s')) || 150;
    hubEl.style.left = cx + 'px';
    hubEl.style.top = cy + 'px';
    const n = nodes.length;
    const rx = Math.min(W / 2 - 70, n <= 4 ? 270 : n <= 7 ? 340 : 410);
    const ry = Math.min((H - headH) / 2 - nodeS / 2 - 34, n <= 4 ? 210 : 255);
    const start = n === 2 ? Math.PI : -Math.PI / 2 + (n % 2 === 0 ? Math.PI / n : 0);
    let svg = '';
    nodes.forEach((el, i) => {
      const a = start + (i * 2 * Math.PI) / n;
      const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.setProperty('--fx', (cx - x) + 'px');
      el.style.setProperty('--fy', (cy - y) + 'px');
      // 선은 구체 가장자리에서 가장자리까지
      const d = Math.hypot(x - cx, y - cy);
      const ux = (x - cx) / d, uy = (y - cy) / d;
      const x1 = cx + ux * (hubS / 2 + 22), y1 = cy + uy * (hubS / 2 + 22);
      const x2 = x - ux * (nodeS / 2 + 10), y2 = y - uy * (nodeS / 2 + 10);
      const len = Math.hypot(x2 - x1, y2 - y1);
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" data-i="${i}" style="--len:${len};--i:${i}"></line>`;
    });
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

  /* ---------- 마지막 단계: 주제 + 파일 ---------- */
  function renderFinal() {
    const hint = flow().topicHint;
    const total = steps().length - 1;
    headEl.innerHTML = `<div class="step">LAST STEP · ${S.idx + 1} / ${total}</div><h2>마지막으로 주제를 알려주세요</h2><p>주제 한 줄과 참고 자료만 넣으면 프롬프트가 완성돼요</p>`;
    const ph = isEn() && hint.phEn ? hint.phEn : hint.ph;
    const b = BRAND[S.ai.id] || BRAND.custom;
    const canOpen = !!S.mode.launch;
    panel.innerHTML = `
      <div class="card">
        <div class="field">
          <label for="topicIn">${esc(hint.q)} <small>비워두면 빈칸으로 들어가요</small></label>
          <input id="topicIn" maxlength="300" placeholder="${esc(ph)}" value="${esc(S.topic)}" />
        </div>
        <div class="field">
          <label for="refsIn">참고자료·레퍼런스 <small>선택 · 링크나 잘된 예시</small></label>
          <textarea id="refsIn" rows="2" placeholder="예: 잘 만든 경쟁사 페이지 링크, 참고할 문서 주소 (한 줄에 하나)">${esc(S.refs)}</textarea>
        </div>
        <div class="field">
          <label>첨부파일 <small>선택 · 여러 개 가능</small></label>
          <div class="dz" id="dz" tabindex="0" role="button" aria-label="파일 첨부">
            ${orbHTML({ type: 'opt', i: 'cloud-upload' })}
            <strong>파일을 여기로 끌어다 놓거나 클릭해서 선택</strong>
            <span>PDF·엑셀·이미지·문서 등 무엇이든 괜찮아요</span>
          </div>
          <input type="file" id="fileIn" multiple hidden />
          <ul class="files" id="fileList"></ul>
          <p class="tip">${svgIcon('paperclip', '')}<span>파일은 사이트에 올라가지 않고 <b>파일명만</b> 프롬프트에 들어가요. AI 채팅창이 열리면 같은 파일을 직접 끌어다 놓아 첨부해주세요.</span></p>
        </div>
        <div class="go-row">
          <button type="button" class="go" id="goBtn">
            <div class="orb brand" style="--c:${b.c};--c2:${b.c2 || b.c};--ink:${b.ink}">${logoHTML(S.ai.id, S.ai.name)}</div>
            <span class="go-lb">완성하고 ${canOpen ? esc(S.ai.name) + ' 열기' : '복사하기'}</span>
            <span class="go-cap">${canOpen ? '프롬프트 복사 + 사이트 자동 실행' : esc(S.mode.pasteHint || '복사한 프롬프트를 사용하는 AI에 붙여넣으세요')}</span>
          </button>
        </div>
      </div>`;
    panel.classList.add('show');
    const ti = $('#topicIn'), ri = $('#refsIn');
    ti.oninput = () => { S.topic = ti.value; S.edited = null; renderPreview(); };
    ri.oninput = () => { S.refs = ri.value; S.edited = null; renderPreview(); };
    ti.onkeydown = (e) => { if (e.key === 'Enter') $('#goBtn').click(); };
    setupDropzone();
    $('#goBtn').onclick = () => {
      S.edited = null;
      launch(true);
      softGo(steps().length - 1);
    };
    layout();
    setTimeout(() => ti.focus({ preventScroll: true }), 80);
  }

  function setupDropzone() {
    const dz = $('#dz'), fi = $('#fileIn');
    dz.onclick = () => fi.click();
    dz.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } };
    fi.onchange = () => { addFiles(fi.files); fi.value = ''; };
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
    renderFiles();
  }
  function addFiles(list) {
    [...(list || [])].forEach((f) => {
      if (!S.files.some((x) => x.name === f.name && x.size === f.size)) S.files.push({ name: f.name, size: f.size, type: f.type });
    });
    S.edited = null;
    renderFiles();
    renderPreview();
  }
  function fileIcon(f) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (/^(png|jpe?g|gif|webp|heic|svg|bmp)$/.test(ext)) return 'file-image';
    if (/^(xlsx?|csv|tsv|numbers)$/.test(ext)) return 'file-spreadsheet';
    if (/^(mp4|mov|avi|webm|mkv)$/.test(ext)) return 'file-video';
    if (/^(zip|rar|7z)$/.test(ext)) return 'file-archive';
    if (/^(pptx?|key)$/.test(ext)) return 'presentation';
    if (/^(pdf|docx?|txt|md|hwp|hwpx|rtf)$/.test(ext)) return 'file-text';
    return 'file';
  }
  const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB');
  function renderFiles() {
    const ul = $('#fileList');
    if (!ul) return;
    ul.innerHTML = S.files.map((f, i) => `<li>${svgIcon(fileIcon(f), '')}<span class="nm">${esc(f.name)}</span><span class="sz">${fmtSize(f.size)}</span><button type="button" data-i="${i}" aria-label="삭제">${svgIcon('x', '')}</button></li>`).join('');
    ul.querySelectorAll('button').forEach((b) => (b.onclick = () => { S.files.splice(+b.dataset.i, 1); S.edited = null; renderFiles(); renderPreview(); }));
  }

  /* ---------- 결과 화면 ---------- */
  function renderResult() {
    headEl.innerHTML = `<div class="step">COMPLETE</div><h2>프롬프트가 완성됐어요</h2><p>${esc(S.ai.name)} · ${esc(S.mode.name)}</p>`;
    const canOpen = !!S.mode.launch;
    const actions = [
      { l: '복사하기', o: { type: 'opt', i: 'copy' }, fn: () => { copyText(finalText()); toast('프롬프트를 복사했어요.'); } },
      canOpen && { l: `${S.ai.name} 열기`, o: { type: 'ai', ai: S.ai }, fn: () => launch(false) },
      { l: '고쳐서 다시', o: { type: 'opt', i: 'pencil-line' }, fn: () => softGo(steps().length - 2) },
      { l: '홈으로', o: { type: 'opt', i: 'house' }, fn: goHome }
    ].filter(Boolean);
    actions.forEach((a, i) => {
      const n = document.createElement('button');
      n.type = 'button';
      n.className = 'node';
      n.style.setProperty('--i', i);
      n.innerHTML = `<span class="halo"></span>${orbHTML(a.o)}<span class="lb">${esc(a.l)}</span>`;
      n.onclick = () => { ripple(n); a.fn(); };
      nodesEl.appendChild(n);
    });
    const url = canOpen ? launchUrl(finalText()) : '';
    panel.innerHTML = `
      <div class="card">
        <label for="resultText">완성된 프롬프트 <small>직접 고쳐도 돼요</small></label>
        <textarea id="resultText" class="result-text">${esc(finalText())}</textarea>
        ${S.files.length ? `<div class="result-files">${svgIcon('paperclip', '')}<span>첨부할 파일 ${S.files.length}개: ${esc(fileNames().join(', '))}<br>열린 AI 채팅창에 이 파일들을 직접 끌어다 놓아 주세요.</span></div>` : ''}
        <p class="result-hint">${esc(launchHint())}${canOpen ? `<br>새 창이 안 열렸다면 <a href="${url}" target="_blank" rel="noopener">여기를 눌러 ${esc(S.ai.name)} 열기</a>` : ''}</p>
      </div>`;
    panel.classList.add('show');
    const rt = $('#resultText');
    rt.oninput = () => { S.edited = rt.value; renderPreview(); };
    layout();
  }

  /* ---------- 상단·경로·미리보기 ---------- */
  function renderTop(list) {
    const st = list[S.idx];
    const total = S.mode ? list.length - 1 : 10;
    $('#progressFill').style.width = (st.kind === 'result' ? 100 : Math.round((S.idx / total) * 100)) + '%';
    $('#progressText').textContent = st.kind === 'result' ? 'COMPLETE' : `STEP ${S.idx + 1}${S.mode ? ' / ' + total : ''}`;
    const hb = $('#homeBtn');
    hb.hidden = S.idx === 0;
    hb.innerHTML = `${svgIcon('house', '')}<span>처음으로</span>`;
  }
  function renderTrail(list) {
    const t = $('#trail');
    t.innerHTML = '';
    if (S.idx > 0) {
      const b = document.createElement('button');
      b.className = 'pill'; b.type = 'button';
      b.innerHTML = `${svgIcon('arrow-left', '')}<span>이전</span>`;
      b.onclick = () => softGo(S.idx - 1);
      t.appendChild(b);
    }
    const items = [];
    list.forEach((st, i) => {
      if (i >= S.idx || st.kind === 'final' || st.kind === 'result') return;
      let label = '', orb = null;
      if (st.kind === 'ai') { label = S.ai && S.ai.name; orb = S.ai && { type: 'ai', ai: S.ai }; }
      else if (st.kind === 'mode') { label = S.mode && S.mode.name; orb = S.mode && { type: 'opt', i: S.mode.icon }; }
      else {
        const a = S.ans[st.key];
        if (Array.isArray(a)) { label = a.length ? a.map((x) => x.l).join(', ') : '선택 없음'; orb = { type: 'opt', i: 'list-checks' }; }
        else if (a) { label = a.l; orb = { type: 'opt', i: a.i }; }
        else { label = '건너뜀'; orb = { type: 'opt', i: 'minus' }; }
      }
      if (!label) return;
      items.push({ i, label: label.length > 22 ? label.slice(0, 21) + '…' : label, orb });
    });
    items.forEach((it, k) => {
      if (k > 0 || S.idx > 0) { const s = document.createElement('span'); s.className = 'crumb-sep'; t.appendChild(s); }
      const c = document.createElement('button');
      c.type = 'button'; c.className = 'crumb'; c.title = '이 단계로 돌아가기';
      c.innerHTML = `${orbHTML(it.orb)}<span>${esc(it.label)}</span>`;
      c.onclick = () => softGo(it.i);
      t.appendChild(c);
    });
  }
  function renderPreview() {
    const txt = S.mode ? finalText() : '';
    const pre = $('#previewText');
    if (!txt) pre.textContent = S.ai ? `${S.ai.name}에서 할 일을 고르면 프롬프트가 만들어지기 시작해요.` : 'AI를 고르면 여기에서 프롬프트가 만들어지는 과정을 볼 수 있어요.';
    else pre.innerHTML = esc(txt).split(esc(PH_TOPIC)).join(`<span class="ph">${esc(PH_TOPIC)}</span>`);
    $('#previewCount').textContent = txt.length + '자';
  }

  /* ---------- 실행·복사 ---------- */
  function launchUrl(text) {
    const m = S.mode;
    if (!m.launch) return '';
    if (!m.prefill) return m.launch;
    const url = m.launch.replace('{q}', encodeURIComponent(text));
    return url.length > 12000 ? m.launch.replace(/\?.*$/, '') : url;
  }
  function launchHint() {
    const m = S.mode;
    if (!m.launch) return '프롬프트를 복사해 두었어요. ' + (m.pasteHint || '사용하는 AI의 입력창에 Ctrl+V(붙여넣기) 하세요.');
    let h = m.prefill
      ? (m.autoSend ? `${S.ai.name}에 프롬프트가 들어가고 바로 실행돼요.` : `${S.ai.name} 입력창에 프롬프트가 자동으로 들어가요. 확인 후 전송만 누르세요.`)
      : `${S.ai.name}은(는) 자동 입력을 지원하지 않아 프롬프트를 복사해 두었어요. ` + (m.pasteHint || '입력창에 Ctrl+V(붙여넣기) 하세요.');
    if (m.prefill && m.pasteHint) h += ' ' + m.pasteHint;
    return h;
  }
  function launch(first) {
    const text = finalText();
    copyText(text);
    const url = launchUrl(text);
    let w = null;
    if (url) { w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch (e) { /* 무시 */ } } }
    const fileNote = S.files.length ? ` 파일 ${S.files.length}개는 채팅창에 직접 끌어다 놓아 주세요.` : '';
    toast((url && !w ? '팝업이 막혔어요. 아래 링크를 눌러 여세요. ' : '') + (first ? '프롬프트 완성. ' : '') + launchHint() + fileNote);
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
    toastTimer = setTimeout(() => t.classList.remove('show'), 5200);
  }
  function goHome() {
    Object.assign(S, { ai: null, mode: null, ans: {}, custom: {}, idx: 0, topic: '', refs: '', files: [], edited: null });
    softGo(0);
  }
  function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- 기타 ---------- */
  $('#homeBtn').onclick = goHome;
  $('#previewCopy').onclick = () => {
    const t = S.mode ? finalText() : '';
    if (!t) return toast('아직 만든 프롬프트가 없어요.');
    copyText(t); toast('지금까지 만든 프롬프트를 복사했어요.');
  };
  $('#previewToggle').onclick = () => $('#preview').classList.toggle('open');
  // 드롭존 밖에 파일을 떨어뜨려도 페이지가 바뀌지 않게
  ['dragover', 'drop'].forEach((ev) => window.addEventListener(ev, (e) => { if (!e.target.closest || !e.target.closest('#dz')) e.preventDefault(); }));
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (!busy) render({ still: true }); }, 160); });

  /* 배경: 은은하게 떠다니는 별자리 */
  (function bg() {
    const cv = $('#bg'), ctx = cv.getContext('2d');
    const colors = ['#e2c48a', '#f6e2b5', '#8fa3c7', '#c9a35f', '#6f7c96'];
    let pts = [], W, H;
    function size() {
      const dpr = devicePixelRatio || 1;
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      const n = Math.min(60, Math.round((innerWidth * innerHeight) / 26000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16, r: (0.8 + Math.random() * 1.8) * dpr, c: colors[(Math.random() * colors.length) | 0], a: 0.25 + Math.random() * 0.45 }));
    }
    function tick() {
      const dpr = devicePixelRatio || 1;
      ctx.clearRect(0, 0, W, H);
      const lim = 150 * dpr;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < lim) { ctx.strokeStyle = `rgba(226,196,138,${0.07 * (1 - d / lim)})`; ctx.lineWidth = dpr * 0.8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);
    }
    size(); addEventListener('resize', size); tick();
  })();

  render();
  window.__clickprom = { S, buildPrompt, steps, go, render };
})();
