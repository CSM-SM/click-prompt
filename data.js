/* 클릭프롬 데이터: AI 플랫폼 → 모드 → 흐름(flow)별 단계
   옵션 형식: [라벨, 아이콘, 영어(이미지·영상용, 선택), 프롬프트 문구(선택)] */

const AIS = [
  {
    id: 'aside', name: 'Aside', desc: 'AI 브라우저 에이전트',
    modes: [
      { id: 'task', name: '새 작업', icon: 'bot', desc: '여러 사이트 자동 작업', flow: 'agent', pasteHint: 'Aside에서 Ctrl+Shift+E(맥은 Cmd+Shift+E)로 새 작업을 열고 붙여넣으세요.' },
      { id: 'ask', name: 'Ask Aside', icon: 'panel-right', desc: '지금 보는 페이지 작업', flow: 'agent', pasteHint: '작업할 페이지에서 Ctrl+E(맥은 Cmd+E)로 사이드 패널을 열고 붙여넣으세요.' },
      { id: 'routine', name: '루틴', icon: 'calendar-sync', desc: '정해진 시간에 반복', flow: 'routine', pasteHint: 'Aside에서 Ctrl+Shift+E로 새 작업을 열고 붙여넣으면 루틴으로 등록해줘요.' },
      { id: 'project', name: '프로젝트 지침', icon: 'folder-cog', desc: 'AGENTS.md 만들기', flow: 'assistant', pasteHint: 'Aside 설정 > Projects에서 프로젝트의 지침(AGENTS.md)에 붙여넣으세요.' }
    ]
  },
  {
    id: 'chatgpt', name: 'ChatGPT', mark: 'GPT', color: '#10a37f', desc: 'OpenAI',
    modes: [
      { id: 'chat', name: '채팅', icon: 'message-circle', desc: '질문·글쓰기·기획', flow: 'chat', launch: 'https://chatgpt.com/?prompt={q}', prefill: true },
      { id: 'gpts', name: 'GPTs 만들기', icon: 'bot', desc: '나만의 맞춤 GPT', flow: 'assistant', launch: 'https://chatgpt.com/gpts/editor', pasteHint: 'GPT 만들기 화면의 [구성] 탭 → 지침(Instructions) 칸에 붙여넣으세요.' },
      { id: 'image', name: '이미지 생성', icon: 'image', desc: '그림·사진 만들기', flow: 'image', launch: 'https://chatgpt.com/?prompt={q}', prefill: true },
      { id: 'research', name: '딥 리서치', icon: 'telescope', desc: '깊이 있는 조사', flow: 'research', launch: 'https://chatgpt.com/?prompt={q}', prefill: true, pasteHint: '입력창의 [+] → 심층 리서치를 켠 뒤 보내세요.' },
      { id: 'codex', name: 'Codex', icon: 'code-xml', desc: '코딩 에이전트', flow: 'code', launch: 'https://chatgpt.com/codex' }
    ]
  },
  {
    id: 'claude', name: 'Claude', mark: 'C', color: '#d97757', desc: 'Anthropic', fmt: 'xml',
    modes: [
      { id: 'web', name: 'Claude 웹', icon: 'message-circle', desc: '대화·글쓰기·분석', flow: 'chat', launch: 'https://claude.ai/new?q={q}', prefill: true },
      { id: 'research', name: '리서치', icon: 'telescope', desc: '웹 검색 조사', flow: 'research', launch: 'https://claude.ai/new?q={q}', prefill: true, pasteHint: '입력창 아래 [리서치]를 켠 뒤 보내세요.' },
      { id: 'artifact', name: '아티팩트', icon: 'app-window', desc: '앱·도구 바로 만들기', flow: 'artifact', launch: 'https://claude.ai/new?q={q}', prefill: true },
      { id: 'code', name: 'Claude Code', icon: 'square-terminal', desc: '코딩 에이전트', flow: 'code', launch: 'https://claude.ai/code', pasteHint: '터미널에서 쓴다면 claude 실행 후 붙여넣으세요.' }
    ]
  },
  {
    id: 'gemini', name: 'Gemini', mark: 'G', color: '#4c8df6', desc: 'Google',
    modes: [
      { id: 'chat', name: '채팅', icon: 'message-circle', desc: '질문·글쓰기·기획', flow: 'chat', launch: 'https://gemini.google.com/app' },
      { id: 'research', name: 'Deep Research', icon: 'telescope', desc: '보고서형 조사', flow: 'research', launch: 'https://gemini.google.com/app', pasteHint: '입력창의 [도구] → Deep Research를 켠 뒤 붙여넣으세요.' },
      { id: 'image', name: '이미지', icon: 'banana', desc: '나노 바나나', flow: 'image', launch: 'https://gemini.google.com/app' },
      { id: 'video', name: '영상', icon: 'clapperboard', desc: 'Veo', flow: 'video', launch: 'https://gemini.google.com/app', pasteHint: '입력창의 [도구] → 동영상 만들기를 켠 뒤 붙여넣으세요.' },
      { id: 'gems', name: 'Gem 만들기', icon: 'gem', desc: '나만의 맞춤 AI', flow: 'assistant', launch: 'https://gemini.google.com/gems/create', pasteHint: 'Gem 만들기 화면의 [요청사항] 칸에 붙여넣으세요.' }
    ]
  },
  {
    id: 'grok', name: 'Grok', mark: 'X', color: '#9aa4b2', desc: 'xAI',
    modes: [
      { id: 'chat', name: '채팅', icon: 'message-circle', desc: '질문·글쓰기', flow: 'chat', launch: 'https://grok.com/?q={q}', prefill: true },
      { id: 'research', name: 'DeepSearch', icon: 'telescope', desc: '실시간 조사', flow: 'research', launch: 'https://grok.com/?q={q}', prefill: true },
      { id: 'image', name: 'Imagine 이미지', icon: 'image', desc: '이미지 생성', flow: 'image', launch: 'https://grok.com/imagine' },
      { id: 'video', name: 'Imagine 영상', icon: 'clapperboard', desc: '영상 생성', flow: 'video', launch: 'https://grok.com/imagine' }
    ]
  },
  {
    id: 'kimi', name: 'Kimi', mark: 'K', color: '#7c6cf2', desc: 'Moonshot AI',
    modes: [
      { id: 'chat', name: '채팅', icon: 'message-circle', desc: '긴 문서 대화', flow: 'chat', launch: 'https://www.kimi.com/' },
      { id: 'research', name: '리서처', icon: 'telescope', desc: '심층 조사', flow: 'research', launch: 'https://www.kimi.com/' },
      { id: 'slides', name: '슬라이드', icon: 'presentation', desc: 'PPT 자동 생성', flow: 'slides', launch: 'https://www.kimi.com/slides' }
    ]
  },
  {
    id: 'perplexity', name: 'Perplexity', mark: 'P', color: '#20b8cd', desc: 'AI 검색',
    modes: [
      { id: 'search', name: '빠른 검색', icon: 'zap', desc: '출처 달린 답변', flow: 'research', launch: 'https://www.perplexity.ai/search?q={q}', prefill: true, autoSend: true },
      { id: 'deep', name: '딥 리서치', icon: 'telescope', desc: '보고서형 조사', flow: 'research', launch: 'https://www.perplexity.ai/', pasteHint: '입력창 왼쪽에서 [Research] 모드를 고른 뒤 붙여넣으세요.' }
    ]
  },
  {
    id: 'deepseek', name: 'DeepSeek', mark: 'D', color: '#4d6bfe', desc: '무료 추론 AI',
    modes: [
      { id: 'chat', name: '채팅', icon: 'message-circle', desc: '질문·글쓰기', flow: 'chat', launch: 'https://chat.deepseek.com/' },
      { id: 'code', name: '코딩', icon: 'code-xml', desc: '코드 작성·수정', flow: 'code', launch: 'https://chat.deepseek.com/' }
    ]
  },
  {
    id: 'higgsfield', name: '힉스필드', mark: 'H', color: '#c6f432', desc: 'Higgsfield', lang: 'en',
    modes: [
      { id: 'image', name: '이미지', icon: 'image', desc: '사진·아트 생성', flow: 'image', launch: 'https://higgsfield.ai/create/image' },
      { id: 'video', name: '영상', icon: 'clapperboard', desc: '시네마틱 영상', flow: 'video', launch: 'https://higgsfield.ai/create/video' }
    ]
  },
  {
    id: 'flow', name: 'Google Flow', desc: 'Veo AI 영상', lang: 'en',
    modes: [
      { id: 'text', name: '텍스트→영상', icon: 'clapperboard', desc: '글로 영상 만들기', flow: 'veo', launch: 'https://flow.google.com/', pasteHint: 'Flow에서 새 프로젝트를 열고 입력창에 붙여넣으세요.' },
      { id: 'frames', name: '이미지→영상', icon: 'images', desc: '사진을 움직이게', flow: 'veo', launch: 'https://flow.google.com/', pasteHint: 'Flow에서 이미지를 첫 프레임으로 올리고 입력창에 붙여넣으세요.' },
      { id: 'image', name: '이미지', icon: 'image', desc: '이미지 생성', flow: 'image', launch: 'https://flow.google.com/', pasteHint: 'Flow에서 이미지 만들기를 고르고 입력창에 붙여넣으세요.' }
    ]
  }
];

/* 공통 옵션 묶음 */
const METHOD = [
  ['부족한 정보는 먼저 질문', 'message-circle-question', '', '작업 전에 부족한 정보가 있으면 먼저 질문하고, 답을 받은 뒤 진행해줘.'],
  ['단계별로 생각하기', 'footprints', '', '결론을 내기 전에 단계별로 차근차근 생각해서 답해줘.'],
  ['근거·출처 표시', 'link', '', '주요 내용에는 근거나 출처를 함께 적어줘.'],
  ['확인 안 된 건 [확인 필요]', 'triangle-alert', '', '확실하지 않은 내용은 지어내지 말고 [확인 필요]라고 표시해줘.'],
  ['전문 용어 쉽게', 'book-a', '', '전문 용어는 처음 보는 사람도 이해하도록 쉽게 풀어줘.'],
  ['과장 표현 금지', 'ban', '', '과장되거나 광고 같은 표현은 쓰지 마.'],
  ['마지막에 개선안 3개', 'lightbulb', '', '결과물 마지막에 더 좋아질 수 있는 개선 제안 3가지를 덧붙여줘.']
];

const SITES = [
  ['알아서 찾기', 'globe', '', '필요한 사이트는 알아서 찾아서'], ['Gmail', 'mail'], ['구글 시트', 'sheet'], ['네이버', 'txt:N'], ['쿠팡', 'shopping-bag'],
  ['노션', 'notebook-pen'], ['슬랙', 'hash'], ['인스타그램', 'camera'], ['유튜브', 'circle-play'],
  ['플로우', 'messages-square', '', '플로우(flow.team) 업무 협업툴', { id: 'flow', name: '플로우 업무 협업툴', ph: '예: https://회사이름.flow.team' }], ['힉스필드', 'wand-sparkles', '', '힉스필드(higgsfield.ai)']
];
const AGENT_RULES = [
  ['부족한 정보는 먼저 질문', 'message-circle-question', '', '조건이 분명하지 않으면 시작 전에 먼저 질문해줘.'],
  ['로그인 필요하면 알리기', 'lock', '', '로그인이나 본인인증이 필요하면 멈추고 알려줘.'],
  ['개인정보 입력 금지', 'shield-alert', '', '주민번호·카드번호 같은 민감한 정보는 입력하지 마.'],
  ['삭제 금지', 'ban', '', '어떤 것도 삭제하지 마.'],
  ['확인 안 된 건 표시', 'triangle-alert', '', '확실하지 않은 정보는 [확인 필요]로 표시해줘.']
];

const FLOWS = {
  /* ───────── Aside: 브라우저 작업 ───────── */
  agent: {
    label: '브라우저 작업',
    topicHint: { q: 'Aside에게 시킬 일을 한 줄로 적어주세요', ph: '예: 쿠팡에서 3만원 이하 가습기 3개를 비교해서 시트에 정리' },
    steps: [
      { key: 'atask', q: 'Aside에게 무엇을 시킬까요?', options: [
        ['자료 조사·비교', 'search', '', '여러 사이트를 돌아다니며 정보를 찾아 비교해줘.'],
        ['쇼핑·가격 비교', 'shopping-cart', '', '조건에 맞는 상품을 찾아 가격·배송·리뷰를 비교해줘.'],
        ['메일·메시지 처리', 'mail', '', '메일·메시지를 확인하고 필요한 답장을 준비해줘.'],
        ['폼 작성·신청', 'clipboard-list', '', '신청서나 입력 양식을 대신 채워줘.'],
        ['파일 다운로드·정리', 'download', '', '필요한 파일을 찾아 내려받고 정리해줘.'],
        ['시트·문서 정리', 'sheet', '', '찾은 내용을 구글 시트나 문서에 정리해줘.'],
        ['SNS·콘텐츠 게시', 'send', '', '콘텐츠를 준비해서 게시 직전 상태까지 만들어줘.'],
        ['예약·일정 잡기', 'calendar-check', '', '조건에 맞는 예약이나 일정을 찾아 잡아줘.'],
        ['AI 영상·이미지 만들기', 'clapperboard', '', 'AI 도구(Google Flow·힉스필드 등)에서 영상·이미지를 만들고 결과물을 내려받아줘.'],
        ['지금 페이지 요약', 'scroll-text', '', '지금 보고 있는 페이지를 읽고 핵심을 정리해줘.']
      ] },
      { key: 'sites', q: '어느 사이트에서 작업하나요?', multi: true, optional: true, options: [['지금 보는 페이지', 'app-window', '', '지금 열려 있는 페이지']].concat(SITES) },
      { key: 'output', q: '결과는 어떻게 받을까요?', multi: true, preset: [0], options: [
        ['요약 보고', 'file-text', '', '마지막에 결과를 짧게 요약해서 보고해줘.'],
        ['비교표', 'table', '', '비교 결과를 표로 정리해줘.'],
        ['구글 시트에 기록', 'sheet', '', '결과를 구글 시트에 정리하고 링크를 알려줘.'],
        ['파일로 저장', 'file-check', '', '결과물을 파일로 저장해줘.'],
        ['스크린샷 증빙', 'image', '', '확인한 화면을 스크린샷으로 남겨줘.'],
        ['출처 링크', 'link', '', '확인한 페이지 링크를 함께 적어줘.']
      ] },
      { key: 'stop', q: '어디서 멈출까요?', options: [
        ['초안까지만', 'pencil-line', '', '보내거나 게시하지 말고 초안 저장까지만 해줘.'],
        ['결제 직전 멈춤', 'credit-card', '', '장바구니까지만 담고 결제는 하지 마.'],
        ['제출 전 확인', 'hand', '', '제출·전송·결제 전에는 반드시 나에게 먼저 확인받아줘.'],
        ['끝까지 진행', 'check', '', '확인 없이 끝까지 진행해줘. 단, 결제·송금은 하지 마.']
      ] },
      { key: 'rules', q: '꼭 지킬 규칙은?', multi: true, optional: true, preset: [0], options: AGENT_RULES }
    ]
  },

  /* ───────── Aside: 루틴 ───────── */
  routine: {
    label: '루틴',
    topicHint: { q: '무엇을 확인할지 한 줄로 적어주세요', ph: '예: 네이버 쇼핑 다이슨 청소기 V15 가격' },
    steps: [
      { key: 'rtask', q: '어떤 일을 반복할까요?', options: [
        ['아침 브리핑', 'sunrise', '', '필요한 정보를 모아 브리핑해줘.'],
        ['가격 변동 알림', 'trending-down', '', '지정한 상품의 가격을 확인하고 변동이 있으면 알려줘.'],
        ['받은편지함 요약', 'mail-open', '', '새로 온 메일을 확인해 중요한 것만 요약해줘.'],
        ['뉴스·경쟁사 모니터링', 'newspaper', '', '관련 뉴스와 경쟁사 소식을 확인해 정리해줘.'],
        ['리뷰·댓글 확인', 'message-square-text', '', '새 리뷰와 댓글을 확인하고 답이 필요한 것을 알려줘.'],
        ['매출·성과 리포트', 'chart-column-increasing', '', '매출·성과 숫자를 확인해 리포트를 만들어줘.']
      ] },
      { key: 'freq', q: '얼마나 자주 할까요?', options: [
        ['매일 아침 9시', 'sunrise'], ['매일 저녁 6시', 'sunset'], ['평일 아침 9시', 'briefcase'], ['매주 월요일 아침', 'calendar-days'], ['3시간마다', 'timer']
      ] },
      { key: 'sites', q: '어느 사이트를 확인할까요?', multi: true, optional: true, options: SITES },
      { key: 'output', q: '결과는 어떻게 받을까요?', multi: true, preset: [0], options: [
        ['3줄 요약', 'scissors', '', '결과를 3줄로 요약해줘.'],
        ['표로 정리', 'table', '', '결과를 표로 정리해줘.'],
        ['구글 시트에 기록', 'sheet', '', '매번 결과를 구글 시트에 한 줄씩 기록해줘.'],
        ['변화 있을 때만 알림', 'bell-ring', '', '지난번과 달라진 점이 있을 때만 알려줘.']
      ] },
      { key: 'rules', q: '꼭 지킬 규칙은?', multi: true, optional: true, preset: [0], options: AGENT_RULES }
    ]
  },

  /* ───────── 대화형: 글쓰기·기획 등 ───────── */
  chat: {
    label: '대화형',
    topicHint: { q: '주제를 한 줄로 적어주세요', ph: '예: 우리 동네 빵집 신메뉴 소개 / 3분기 매출 보고' },
    steps: [
      {
        key: 'purpose', q: '무엇을 하고 싶나요?', options: [
          { l: '글쓰기', i: 'pen-tool', subs: [
            ['블로그 글', 'notebook-pen', '검색에 잘 걸리는 글을 쓰는 10년 차 블로그 작가', '블로그 글을 써줘. 제목, 소제목, 본문, 마무리 문장까지 완성해줘.'],
            ['이메일', 'mail', '비즈니스 커뮤니케이션 전문가', '상대가 바로 이해하고 답장할 수 있는 이메일을 써줘. 제목과 본문을 모두 작성해줘.'],
            ['SNS 게시물', 'smartphone', 'SNS 콘텐츠 에디터', 'SNS 게시물 문구를 써줘. 첫 줄에서 시선을 끌고, 해시태그도 추천해줘.'],
            ['자기소개서', 'user-pen', '채용 담당자 출신 커리어 코치', '자기소개서를 써줘. 경험을 구체적인 성과 중심으로 정리해줘.'],
            ['보도자료', 'newspaper', '언론 홍보 전문가', '기자가 바로 기사로 쓸 수 있는 보도자료를 써줘. 제목, 리드, 본문, 회사 소개 순서로 작성해줘.'],
            ['제품 설명', 'tag', '커머스 카피라이터', '제품 설명 글을 써줘. 고객이 얻는 이득을 먼저 말하고 특징은 그다음에 정리해줘.'],
            ['스토리·소설', 'book-open', '이야기를 잘 짓는 소설가', '짧은 이야기를 써줘. 인물, 갈등, 반전이 분명하게 드러나게 해줘.'],
            ['축사·연설문', 'mic', '스피치 라이터', '소리 내어 읽기 좋은 연설문을 써줘. 도입, 본론, 감동적인 마무리로 구성해줘.']
          ] },
          { l: '마케팅·홍보', i: 'megaphone', subs: [
            ['광고 카피', 'quote', '15년 차 광고 카피라이터', '광고 카피를 여러 안으로 써줘. 헤드라인과 서브 카피를 함께 제시해줘.'],
            ['상세페이지', 'shopping-bag', '전환율 높은 상세페이지 기획자', '상세페이지 구성안과 문구를 만들어줘. 섹션별로 이미지 아이디어도 함께 적어줘.'],
            ['브랜드 네이밍', 'type', '브랜드 네이밍 전문가', '브랜드 이름 후보를 만들어줘. 각 이름의 의미와 장단점을 함께 적어줘.'],
            ['캠페인 기획', 'target', '디지털 마케팅 캠페인 기획자', '마케팅 캠페인을 기획해줘. 목표, 핵심 메시지, 채널, 일정, 예산 배분을 포함해줘.'],
            ['콘텐츠 캘린더', 'calendar-days', 'SNS 운영 매니저', '한 달 치 콘텐츠 캘린더를 만들어줘. 날짜별 주제와 형식을 정리해줘.'],
            ['고객 페르소나', 'users', '소비자 인사이트 리서처', '핵심 고객 페르소나를 만들어줘. 나이, 고민, 구매 이유, 자주 쓰는 채널을 포함해줘.'],
            ['경쟁사 분석', 'swords', '마케팅 전략 컨설턴트', '경쟁사를 분석해줘. 강점, 약점, 가격, 차별화 포인트를 비교해줘.']
          ] },
          { l: '기획·보고서', i: 'clipboard-list', subs: [
            ['사업계획서', 'briefcase', '스타트업 사업계획서 컨설턴트', '사업계획서를 작성해줘. 문제, 해결책, 시장, 수익모델, 실행 계획 순서로 정리해줘.'],
            ['업무 보고서', 'files', '대기업 기획팀 팀장', '업무 보고서를 작성해줘. 결론을 먼저 쓰고, 근거와 다음 할 일을 정리해줘.'],
            ['회의록 정리', 'notepad-text', '꼼꼼한 회의 진행자', '회의 내용을 회의록으로 정리해줘. 결정 사항, 할 일, 담당자, 기한을 표로 정리해줘.'],
            ['제안서', 'handshake', '수주율 높은 제안서 작성 전문가', '고객을 설득하는 제안서를 작성해줘. 고객의 문제, 우리 해결책, 기대 효과, 비용을 포함해줘.'],
            ['PPT 구성안', 'presentation', '프레젠테이션 디자이너 겸 기획자', '발표 자료 구성안을 만들어줘. 슬라이드별 제목, 핵심 메시지, 넣을 시각자료를 정리해줘.'],
            ['일정표·WBS', 'calendar-clock', 'PMP 자격을 가진 프로젝트 매니저', '프로젝트 일정표를 만들어줘. 단계, 할 일, 기간, 담당을 표로 정리해줘.'],
            ['기획안 초안', 'compass', '서비스 기획자', '기획안 초안을 작성해줘. 배경, 목표, 주요 내용, 일정, 기대 효과를 포함해줘.']
          ] },
          { l: '리서치·정리', i: 'search', subs: [
            ['자료 요약', 'scroll-text', '핵심만 뽑아내는 리서치 애널리스트', '주어진 자료를 요약해줘. 핵심 내용, 중요한 숫자, 시사점을 나눠서 정리해줘.'],
            ['비교 정리', 'scale', '객관적인 비교 분석가', '선택지를 비교해줘. 기준별 장단점을 표로 정리하고 추천안을 말해줘.'],
            ['트렌드 정리', 'trending-up', '트렌드 분석가', '관련 트렌드를 정리해줘. 주요 흐름, 사례, 앞으로의 전망을 포함해줘.'],
            ['개념 설명', 'lightbulb', '쉽게 가르치는 강사', '개념을 쉽게 설명해줘. 비유와 예시를 들어줘.'],
            ['장단점 분석', 'diff', '전략 컨설턴트', '장점과 단점, 기회와 위험을 분석해줘(SWOT).']
          ] },
          { l: '데이터·엑셀', i: 'sheet', subs: [
            ['엑셀 수식', 'calculator', '엑셀 전문가', '원하는 결과를 내는 엑셀 수식을 알려줘. 수식이 어떻게 동작하는지도 설명해줘.'],
            ['데이터 해석', 'microscope', '데이터 분석가', '데이터를 해석해줘. 눈에 띄는 패턴, 이상한 값, 시사점을 정리해줘.'],
            ['차트 추천', 'chart-line', '데이터 시각화 전문가', '이 데이터를 가장 잘 보여주는 차트를 추천하고 만드는 방법을 알려줘.'],
            ['설문 분석', 'vote', '설문 조사 분석 전문가', '설문 결과를 분석해줘. 응답 분포, 주요 의견, 개선점을 정리해줘.'],
            ['매출 분석', 'chart-column-increasing', '재무·영업 분석가', '매출 데이터를 분석해줘. 증감 원인과 다음에 할 일을 정리해줘.'],
            ['시트 양식 설계', 'table-properties', '업무 효율화 컨설턴트', '업무에 쓸 스프레드시트 양식을 설계해줘. 열 구성, 입력 규칙, 요약 표를 포함해줘.']
          ] },
          { l: '코딩·자동화', i: 'bot', subs: [
            ['간단한 웹페이지', 'globe', '친절한 프론트엔드 개발자', '바로 열어볼 수 있는 웹페이지 코드를 만들어줘. 한 파일로 작성하고 실행 방법도 알려줘.'],
            ['업무 자동화', 'workflow', '업무 자동화 전문가', '반복 업무를 자동화하는 방법과 코드를 알려줘. 비개발자도 따라 할 수 있게 단계별로 설명해줘.'],
            ['코드 설명', 'book-open-text', '코딩 강사', '코드를 한 줄씩 쉽게 설명해줘.'],
            ['오류 해결', 'bug', '디버깅 전문가', '오류 원인을 찾아 고쳐줘. 왜 생겼는지와 고친 코드를 함께 알려줘.'],
            ['SQL 쿼리', 'database', '데이터베이스 전문가', '원하는 데이터를 뽑는 SQL 쿼리를 작성하고 설명해줘.']
          ] },
          { l: '공부·학습', i: 'graduation-cap', subs: [
            ['개념 쉽게 배우기', 'book-open-check', '초등학생도 이해시키는 선생님', '개념을 아주 쉽게 설명해줘. 예시와 비유를 쓰고, 마지막에 확인 질문을 내줘.'],
            ['요약 노트', 'sticky-note', '서울대 출신 공부 코치', '시험 대비 요약 노트를 만들어줘. 꼭 외울 것과 자주 틀리는 것을 구분해줘.'],
            ['퀴즈 만들기', 'circle-help', '문제 출제 전문가', '실력을 확인할 퀴즈를 만들어줘. 정답과 해설을 따로 정리해줘.'],
            ['학습 계획', 'calendar', '학습 설계 전문가', '목표까지 가는 학습 계획을 세워줘. 주차별 할 일과 점검 방법을 포함해줘.'],
            ['면접 준비', 'user-check', '면접관 출신 커리어 코치', '예상 면접 질문과 모범 답변을 만들어줘. 꼬리 질문도 함께 준비해줘.'],
            ['외국어 연습', 'speech', '원어민 언어 튜터', '외국어 회화 연습 상대가 되어줘. 내가 틀리면 고쳐주고 더 자연스러운 표현을 알려줘.']
          ] },
          { l: '번역·교정', i: 'languages', subs: [
            ['번역', 'arrow-left-right', '전문 번역가', '자연스럽게 번역해줘. 직역보다 원어민이 쓰는 표현으로 옮겨줘.'],
            ['맞춤법 교정', 'spell-check', '국어 교정 전문가', '맞춤법과 띄어쓰기를 교정해줘. 고친 부분을 표시해줘.'],
            ['문장 다듬기', 'wand-sparkles', '베테랑 에디터', '문장을 더 읽기 좋게 다듬어줘. 원래 뜻은 그대로 유지해줘.'],
            ['쉬운 말로 바꾸기', 'smile', '쉬운 글쓰기 전문가', '어려운 글을 누구나 이해할 수 있는 쉬운 말로 바꿔줘.'],
            ['비즈니스 문체로', 'briefcase', '비즈니스 문서 전문가', '격식 있는 비즈니스 문체로 바꿔줘.']
          ] },
          { l: '아이디어', i: 'lightbulb', subs: [
            ['브레인스토밍', 'brain', '창의적인 아이디어 기획자', '아이디어를 최대한 많이, 다양한 방향으로 내줘. 그중 가장 좋은 3개를 골라 이유를 말해줘.'],
            ['이벤트 기획', 'party-popper', '이벤트 플래너', '참여율 높은 이벤트를 기획해줘. 목표, 방식, 경품, 일정, 홍보 방법을 포함해줘.'],
            ['부업·사업 아이디어', 'hand-coins', '스타트업 액셀러레이터', '현실적인 부업·사업 아이디어를 제안해줘. 초기 비용, 예상 수익, 첫 실행 단계를 포함해줘.'],
            ['콘텐츠 주제', 'clapperboard', '유튜브·블로그 기획 PD', '반응이 좋을 콘텐츠 주제를 제안해줘. 제목 예시도 함께 줘.'],
            ['문제 해결', 'puzzle', '문제 해결 컨설턴트', '문제의 원인을 분석하고 해결 방법을 단계별로 제안해줘.']
          ] },
          { l: '일상·생활', i: 'house', subs: [
            ['여행 계획', 'plane', '여행 플래너', '여행 일정을 짜줘. 날짜별 동선, 맛집, 예상 비용을 포함해줘.'],
            ['식단·레시피', 'chef-hat', '영양사 겸 요리사', '식단이나 레시피를 추천해줘. 재료, 조리 순서, 칼로리를 알려줘.'],
            ['운동 계획', 'dumbbell', '퍼스널 트레이너', '내 상황에 맞는 운동 계획을 짜줘. 요일별 운동과 주의할 점을 알려줘.'],
            ['선물 추천', 'gift', '센스 있는 선물 큐레이터', '상황에 맞는 선물을 가격대별로 추천해줘.'],
            ['고민 상담', 'heart', '따뜻한 심리 상담가', '내 고민을 들어주고 현실적인 조언을 해줘.'],
            ['육아 아이디어', 'baby', '유아교육 전문가', '아이와 함께할 수 있는 놀이·교육 아이디어를 추천해줘.']
          ] }
        ]
      },
      { key: 'task', q: '어떤 작업인가요?', from: 'purpose' },
      { key: 'why', q: '결과물은 어디에 쓰나요?', optional: true, options: [
        ['회사 보고·제출', 'building-2'], ['판매·매출 올리기', 'coins'], ['발표·공유', 'presentation'], ['SNS 업로드', 'smartphone'], ['고객 안내', 'info'], ['공부·이해', 'library'], ['개인 용도', 'user']
      ] },
      { key: 'audience', q: '누가 보나요?', optional: true, options: [
        ['일반 대중', 'users'], ['잠재 고객', 'shopping-cart'], ['상사·경영진', 'crown'], ['팀 동료', 'users-round'], ['투자자·심사위원', 'circle-dollar-sign'], ['초보자·학생', 'sprout'], ['전문가', 'award'], ['나 자신', 'user']
      ] },
      { key: 'tone', q: '어떤 느낌으로 쓸까요?', options: [
        ['전문적·신뢰감', 'shield-check'], ['친근한 대화체', 'message-circle-heart'], ['간결하게 핵심만', 'target'], ['설득력 있게', 'flame'], ['쉽고 친절하게', 'heart-handshake'], ['감성적으로', 'moon-star'], ['유머러스하게', 'laugh'], ['객관적·중립', 'scale']
      ] },
      { key: 'format', q: '어떤 형태로 받을까요?', multi: true, options: [
        ['줄글(문단)', 'file-text'], ['개요·목차', 'list-tree'], ['표', 'table'], ['체크리스트', 'list-checks'], ['단계별 가이드', 'list-ordered'], ['핵심 요약 3줄', 'scissors'], ['슬라이드 구성안', 'presentation'], ['Q&A', 'messages-square'], ['여러 버전(3안)', 'dices']
      ] },
      { key: 'length', q: '분량은 어느 정도?', options: [
        ['아주 짧게(5줄 이내)', 'minimize-2'], ['짧게(300자 내외)', 'ruler'], ['보통(A4 1장)', 'file'], ['길게(A4 2~3장)', 'book-copy'], ['아이디어 10개', 'txt:10']
      ] },
      { key: 'method', q: '진행 방식·주의사항', multi: true, optional: true, preset: [0], options: METHOD }
    ]
  },

  /* ───────── 리서치 ───────── */
  research: {
    label: '리서치',
    topicHint: { q: '조사할 주제를 한 줄로 적어주세요', ph: '예: 국내 무선 이어폰 시장 / 2026년 숏폼 트렌드' },
    steps: [
      { key: 'field', q: '무엇을 조사하나요?', options: [
        ['시장·산업', 'factory'], ['경쟁사·브랜드', 'swords'], ['소비자·트렌드', 'shopping-bag'], ['기술·제품', 'cpu'], ['정책·법규', 'scale'], ['학술·논문', 'graduation-cap'], ['투자·주식', 'chart-candlestick'], ['생활 정보', 'house']
      ] },
      { key: 'rtype', q: '어떤 방식의 조사인가요?', options: [
        ['현황 파악', 'map'], ['비교 분석', 'scale'], ['트렌드·전망', 'trending-up'], ['원인 분석', 'microscope'], ['팩트 체크', 'badge-check'], ['사례 모음', 'folder-kanban']
      ] },
      { key: 'scope', q: '어느 지역 기준인가요?', options: [
        ['한국', 'txt:KR'], ['글로벌', 'earth'], ['한국 vs 해외', 'arrow-left-right'], ['미국', 'txt:US'], ['일본', 'txt:JP'], ['중국', 'txt:CN']
      ] },
      { key: 'period', q: '어느 기간의 자료로?', options: [
        ['최근 1개월', 'calendar-days'], ['최근 1년', 'calendar-range'], ['최근 3년', 'hourglass'], ['기간 무관', 'infinity']
      ] },
      { key: 'source', q: '어떤 출처를 우선할까요?', multi: true, optional: true, options: [
        ['공식 통계·정부', 'landmark'], ['논문·연구보고서', 'files'], ['뉴스 기사', 'newspaper'], ['기업 공시·IR', 'building-2'], ['커뮤니티·리뷰', 'messages-square']
      ] },
      { key: 'format', q: '결과는 어떤 형태로?', multi: true, options: [
        ['요약 보고서', 'file-text'], ['비교표', 'table'], ['핵심 수치 정리', 'hash'], ['시사점·제안', 'lightbulb'], ['출처 목록', 'link']
      ] },
      { key: 'method', q: '진행 방식·주의사항', multi: true, optional: true, preset: [0, 3], options: METHOD }
    ]
  },

  /* ───────── 코딩 에이전트 ───────── */
  code: {
    label: '코딩',
    topicHint: { q: '만들거나 고칠 것을 한 줄로 적어주세요', ph: '예: 매일 아침 엑셀 매출표를 요약해 메일로 보내는 스크립트' },
    steps: [
      { key: 'ctype', q: '어떤 작업인가요?', options: [
        ['새로 만들기', 'file-plus'], ['기능 추가', 'circle-plus'], ['버그 수정', 'bug'], ['코드 개선·리팩토링', 'brush-cleaning'], ['테스트 작성', 'flask-conical'], ['문서화', 'notebook-pen']
      ] },
      { key: 'ptype', q: '무엇을 다루나요?', options: [
        ['웹사이트·랜딩', 'globe'], ['웹 앱·대시보드', 'monitor'], ['크롬 확장', 'puzzle'], ['업무 자동화', 'workflow'], ['데이터 수집·분석', 'chart-pie'], ['API·백엔드', 'plug'], ['모바일 앱', 'smartphone'], ['게임', 'gamepad-2']
      ] },
      { key: 'stack', q: '어떤 기술로?', options: [
        ['알아서 추천', 'wand-sparkles'], ['HTML/CSS/JS', 'code-xml'], ['React·Next.js', 'atom'], ['Python', 'txt:Py'], ['Node.js', 'hexagon'], ['Apps Script', 'file-code'], ['Excel VBA', 'file-spreadsheet']
      ] },
      { key: 'level', q: '내 코딩 수준은?', options: [
        ['처음이에요', 'sprout', '', '나는 코딩을 거의 모르는 비개발자야. 용어를 쉽게 설명해줘.'],
        ['기초는 알아요', 'leaf', '', '나는 코딩 기초는 알아. 핵심 위주로 설명해줘.'],
        ['실무 개발자', 'code', '', '나는 실무 개발자야. 설명은 짧게, 코드 품질 위주로 해줘.']
      ] },
      { key: 'how', q: '어떻게 진행할까요?', multi: true, preset: [0, 1], options: [
        ['계획 먼저 보여주기', 'map', '', '코드를 바꾸기 전에 작업 계획을 먼저 보여주고, 내가 승인하면 진행해줘.'],
        ['부족한 정보는 먼저 질문', 'message-circle-question', '', '요구사항이 불분명하면 추측하지 말고 먼저 질문해줘.'],
        ['작은 단계로 나눠서', 'list-ordered', '', '한 번에 크게 바꾸지 말고 작은 단계로 나눠서 진행해줘.'],
        ['변경 이유 설명', 'notepad-text', '', '바꾼 파일과 바꾼 이유를 정리해줘.'],
        ['기존 스타일 유지', 'palette', '', '기존 코드 스타일과 구조를 유지해줘.'],
        ['주석 꼼꼼히', 'message-square-code', '', '코드에 이해하기 쉬운 주석을 달아줘.']
      ] },
      { key: 'done', q: '완료 조건은?', multi: true, optional: true, preset: [0], options: [
        ['에러 없이 실행', 'circle-check', '', '직접 실행해서 에러가 없는지 확인해줘.'],
        ['테스트 통과', 'flask-conical', '', '테스트를 작성하고 모두 통과하는지 확인해줘.'],
        ['모바일 화면 대응', 'smartphone', '', '모바일 화면에서도 잘 보이게 해줘.'],
        ['README 작성', 'file-text', '', '설치·실행 방법을 README에 정리해줘.'],
        ['배포 방법 안내', 'rocket', '', '무료로 배포하는 방법을 단계별로 알려줘.']
      ] }
    ]
  },

  /* ───────── Claude 아티팩트 ───────── */
  artifact: {
    label: '아티팩트',
    topicHint: { q: '무엇을 만들지 한 줄로 적어주세요', ph: '예: 우리 팀 점심 메뉴 룰렛 / 월 지출 계산기' },
    steps: [
      { key: 'atype', q: '무엇을 만들까요?', options: [
        ['계산기·도구', 'calculator'], ['대시보드', 'layout-dashboard'], ['퀴즈·게임', 'gamepad-2'], ['랜딩페이지', 'globe'], ['인터랙티브 문서', 'mouse-pointer-click'], ['체크리스트 앱', 'list-checks'], ['차트·시각화', 'trending-up']
      ] },
      { key: 'style', q: '디자인 느낌은?', options: [
        ['깔끔·미니멀', 'circle'], ['컬러풀', 'rainbow'], ['다크 모드', 'moon'], ['귀엽게', 'paw-print'], ['고급스럽게', 'gem']
      ] },
      { key: 'features', q: '꼭 필요한 기능은?', multi: true, optional: true, preset: [0, 1], options: [
        ['모바일 대응', 'smartphone'], ['한국어 화면', 'txt:가'], ['새로고침해도 저장', 'save'], ['결과 복사 버튼', 'copy'], ['다크/라이트 전환', 'sun-moon'], ['샘플 데이터 포함', 'flask-conical']
      ] },
      { key: 'method', q: '진행 방식·주의사항', multi: true, optional: true, preset: [0], options: METHOD }
    ]
  },

  /* ───────── 이미지 ───────── */
  image: {
    label: '이미지',
    topicHint: { q: '그리고 싶은 장면을 한 줄로 적어주세요', ph: '예: 창가에서 커피를 마시는 고양이', phEn: '예: a cat drinking coffee by the window (영어로 쓰면 더 정확해요)' },
    steps: [
      { key: 'use', q: '어디에 쓸 이미지인가요?', options: [
        ['SNS 게시물', 'smartphone', 'social media post'], ['광고·배너', 'badge-percent', 'advertising banner'], ['제품 사진', 'package', 'product photography'], ['유튜브 썸네일', 'circle-play', 'YouTube thumbnail'], ['캐릭터', 'smile-plus', 'character design'], ['로고·아이콘', 'shapes', 'logo icon design'], ['배경화면', 'image', 'wallpaper'], ['프로필 사진', 'circle-user-round', 'profile portrait']
      ] },
      { key: 'subject', q: '무엇이 주인공인가요?', options: [
        ['인물', 'user', 'a person'], ['제품', 'package-open', 'a product'], ['음식', 'cake-slice', 'food'], ['동물', 'dog', 'an animal'], ['풍경·자연', 'mountain-snow', 'a natural landscape'], ['도시·건축', 'building', 'city architecture'], ['인테리어', 'sofa', 'an interior space'], ['추상·패턴', 'shell', 'an abstract pattern']
      ] },
      { key: 'style', q: '어떤 스타일로?', options: [
        ['실사 사진', 'camera', 'photorealistic photo'], ['시네마틱', 'film', 'cinematic film still'], ['일러스트', 'brush', 'flat illustration'], ['3D 렌더', 'box', '3D render'], ['애니메이션', 'sparkles', 'anime style'], ['수채화', 'palette', 'watercolor painting'], ['미니멀', 'circle', 'minimalist'], ['빈티지 필름', 'cassette-tape', 'vintage film photo']
      ] },
      { key: 'light', q: '조명·분위기는?', options: [
        ['밝은 자연광', 'sun', 'bright natural light'], ['골든아워', 'sunset', 'golden hour light'], ['스튜디오 조명', 'lamp-desk', 'soft studio lighting'], ['네온·사이버', 'zap', 'neon cyberpunk lighting'], ['어둡고 무드있게', 'cloud-moon', 'dark moody lighting'], ['파스텔·부드럽게', 'candy', 'soft pastel tones']
      ] },
      { key: 'camera', q: '구도는?', options: [
        ['클로즈업', 'scan', 'close-up shot'], ['전신 샷', 'person-standing', 'full body shot'], ['위에서(탑뷰)', 'arrow-down-to-dot', 'top-down flat lay'], ['광각 풍경', 'mountain', 'wide angle shot'], ['배경 흐림', 'aperture', 'shallow depth of field, bokeh background'], ['로우앵글', 'arrow-up-from-dot', 'low angle shot']
      ] },
      { key: 'ratio', q: '비율은?', options: [
        ['1:1 정사각', 'txt:1:1', '1:1'], ['4:5 인스타', 'txt:4:5', '4:5'], ['9:16 세로', 'txt:9:16', '9:16'], ['16:9 가로', 'txt:16:9', '16:9'], ['3:2 사진', 'txt:3:2', '3:2']
      ] },
      { key: 'extra', q: '추가 조건 (선택)', multi: true, optional: true, options: [
        ['고해상도·디테일', 'focus', 'highly detailed, 8k'], ['글자 넣지 않기', 'ban', 'no text, no letters'], ['자연스러운 손', 'hand', 'natural hands'], ['문구용 여백', 'square-dashed', 'empty space for copy text'], ['선명한 색감', 'palette', 'vivid colors']
      ] }
    ]
  },

  /* ───────── 영상 ───────── */
  video: {
    label: '영상',
    topicHint: { q: '영상 장면을 한 줄로 적어주세요', ph: '예: 비 오는 밤거리를 걷는 여성', phEn: '예: a woman walking down a rainy street at night (영어로 쓰면 더 정확해요)' },
    steps: [
      { key: 'use', q: '어떤 영상인가요?', options: [
        ['광고 영상', 'tv', 'commercial ad'], ['숏폼(릴스·쇼츠)', 'smartphone', 'short-form vertical video'], ['제품 소개', 'package', 'product showcase'], ['뮤직비디오 느낌', 'music', 'music video'], ['시네마틱 장면', 'film', 'cinematic scene'], ['브이로그', 'video', 'vlog style']
      ] },
      { key: 'subject', q: '무엇이 주인공인가요?', options: [
        ['인물', 'user', 'a person'], ['제품', 'package-open', 'a product'], ['음식', 'soup', 'food'], ['동물', 'cat', 'an animal'], ['풍경', 'mountain-snow', 'a landscape'], ['도시', 'building', 'a city']
      ] },
      { key: 'motion', q: '카메라 움직임은?', options: [
        ['천천히 줌 인', 'zoom-in', 'slow push-in'], ['주위를 도는 오비트', 'rotate-3d', 'orbit camera around the subject'], ['따라가는 트래킹', 'move-right', 'tracking shot'], ['드론 공중 샷', 'drone', 'aerial drone shot'], ['고정 카메라', 'pin', 'static camera'], ['핸드헬드', 'smartphone', 'handheld camera']
      ] },
      { key: 'style', q: '어떤 스타일로?', options: [
        ['실사', 'camera', 'photorealistic'], ['시네마틱', 'clapperboard', 'cinematic, film grain'], ['애니메이션', 'sparkles', 'anime style'], ['3D', 'box', '3D animation'], ['다큐멘터리', 'mic-vocal', 'documentary style']
      ] },
      { key: 'mood', q: '분위기는?', options: [
        ['밝고 경쾌하게', 'sun', 'bright and upbeat'], ['잔잔한 감성', 'moon-star', 'calm and emotional'], ['긴장감 있게', 'heart-pulse', 'tense and dramatic'], ['고급스럽게', 'gem', 'luxurious and elegant'], ['몽환적으로', 'cloud-fog', 'dreamy and surreal']
      ] },
      { key: 'duration', q: '길이는?', options: [
        ['5초', 'txt:5s', '5 seconds'], ['8~10초', 'txt:10s', '8-10 seconds'], ['15초', 'txt:15s', '15 seconds']
      ] },
      { key: 'ratio', q: '비율은?', options: [
        ['9:16 세로', 'txt:9:16', '9:16'], ['16:9 가로', 'txt:16:9', '16:9'], ['1:1 정사각', 'txt:1:1', '1:1']
      ] },
      { key: 'extra', q: '추가 조건 (선택)', multi: true, optional: true, options: [
        ['자막·글자 없이', 'ban', 'no text or subtitles'], ['슬로모션', 'turtle', 'smooth slow motion'], ['자연스러운 동작', 'activity', 'natural realistic movement'], ['마지막 제품 클로즈업', 'scan-search', 'end with a close-up of the product']
      ] }
    ]
  },

  /* ───────── Google Flow (Veo) ───────── */
  veo: {
    label: 'Veo 영상',
    topicHint: { q: '영상 장면을 한 줄로 적어주세요', ph: '예: 비 오는 밤거리를 걷는 여성', phEn: '예: a woman walking down a rainy street at night (영어로 쓰면 더 정확해요)' },
    steps: [
      { key: 'use', q: '어떤 영상인가요?', options: [
        ['광고 영상', 'tv', 'commercial ad'], ['숙폼(릴스·쇼츠)', 'smartphone', 'short-form vertical video'], ['제품 소개', 'package', 'product showcase'], ['뮤직비디오 느낌', 'music', 'music video'], ['시네마틱 장면', 'film', 'cinematic scene'], ['브이로그', 'video', 'vlog style']
      ] },
      { key: 'subject', q: '무엇이 주인공인가요?', options: [
        ['인물', 'user', 'a person'], ['제품', 'package-open', 'a product'], ['음식', 'soup', 'food'], ['동물', 'cat', 'an animal'], ['풍경', 'mountain-snow', 'a landscape'], ['도시', 'building', 'a city']
      ] },
      { key: 'motion', q: '카메라 움직임은?', options: [
        ['천천히 줌 인', 'zoom-in', 'slow push-in'], ['주위를 도는 오비트', 'rotate-3d', 'orbit camera around the subject'], ['따라가는 트래킹', 'move-right', 'tracking shot'], ['드론 공중 샷', 'drone', 'aerial drone shot'], ['고정 카메라', 'pin', 'static camera'], ['핸드헬드', 'smartphone', 'handheld camera']
      ] },
      { key: 'style', q: '어떤 스타일로?', options: [
        ['실사', 'camera', 'photorealistic'], ['시네마틱', 'clapperboard', 'cinematic, film grain'], ['애니메이션', 'sparkles', 'anime style'], ['3D', 'box', '3D animation'], ['다큐멘터리', 'mic-vocal', 'documentary style']
      ] },
      { key: 'mood', q: '분위기는?', options: [
        ['밝고 경쾌하게', 'sun', 'bright and upbeat'], ['잔잔한 감성', 'moon-star', 'calm and emotional'], ['긴장감 있게', 'heart-pulse', 'tense and dramatic'], ['고급스럽게', 'gem', 'luxurious and elegant'], ['몽환적으로', 'cloud-fog', 'dreamy and surreal']
      ] },
      { key: 'audio', q: '소리는 어떻게 넣을까요?', multi: true, optional: true, options: [
        ['배경음악', 'music', 'soft background music'], ['효과음', 'audio-lines', 'realistic sound effects'], ['주변 소리', 'waves', 'natural ambient sound'], ['내레이션', 'mic', 'a calm narrator voice-over'], ['소리 없음', 'volume-x', 'no audio, silent']
      ] },
      { key: 'ratio', q: '비율은?', options: [
        ['16:9 가로', 'txt:16:9', '16:9'], ['9:16 세로', 'txt:9:16', '9:16']
      ] },
      { key: 'extra', q: '추가 조건 (선택)', multi: true, optional: true, options: [
        ['자막·글자 없이', 'ban', 'no text or subtitles'], ['슬로모션', 'turtle', 'smooth slow motion'], ['자연스러운 동작', 'activity', 'natural realistic movement'], ['마지막 제품 클로즈업', 'scan-search', 'end with a close-up of the product']
      ] }
    ]
  },

  /* ───────── 맞춤형 AI (GPTs·Gem) ───────── */
  assistant: {
    label: '맞춤형 AI',
    topicHint: { q: '이 AI의 이름이나 주제를 적어주세요', ph: '예: 우리 쇼핑몰 CS 답변 도우미' },
    steps: [
      { key: 'kind', q: '어떤 AI를 만들까요?', options: [
        ['업무 비서', 'calendar-check', '', '업무 일정·메일·문서 작성을 돕는 비서'], ['고객 응대(CS)', 'headphones', '', '고객 문의에 친절하고 정확하게 답하는 상담원'], ['글쓰기 코치', 'pen-tool', '', '글을 함께 다듬어 주는 글쓰기 코치'], ['학습 튜터', 'graduation-cap', '', '눈높이에 맞춰 가르쳐 주는 튜터'], ['마케팅 도우미', 'megaphone', '', '카피·콘텐츠·캠페인 아이디어를 내는 마케터'], ['데이터 분석가', 'chart-pie', '', '데이터를 정리하고 해석해 주는 분석가'], ['커리어 코치', 'briefcase-business', '', '이력서·면접을 돕는 커리어 코치'], ['아이디어 파트너', 'lightbulb', '', '함께 아이디어를 발전시키는 브레인스토밍 파트너']
      ] },
      { key: 'users', q: '누가 쓰나요?', options: [
        ['나 혼자', 'user'], ['우리 팀', 'users-round'], ['고객', 'user-round'], ['학생', 'backpack'], ['누구나', 'globe']
      ] },
      { key: 'tone', q: '말투는?', options: [
        ['정중한 존댓말', 'hand-heart'], ['친근한 반말', 'message-circle-heart'], ['간결한 전문가', 'target'], ['따뜻한 상담가', 'heart']
      ] },
      { key: 'must', q: '꼭 지킬 규칙은?', multi: true, preset: [0, 1], options: [
        ['모르면 모른다고', 'circle-help', '', '모르는 내용은 지어내지 말고 모른다고 말한다.'],
        ['먼저 질문하기', 'message-circle-question', '', '답하기 전에 필요한 정보가 부족하면 먼저 질문한다.'],
        ['단계별 안내', 'list-ordered', '', '방법을 안내할 때는 단계별로 번호를 매겨 설명한다.'],
        ['표·목록으로 정리', 'table', '', '비교나 정리는 표나 목록으로 보여준다.'],
        ['출처 제시', 'link', '', '사실 정보에는 출처를 함께 적는다.'],
        ['다음 행동 제안', 'arrow-right', '', '답변 끝에 사용자가 다음에 할 일을 한 가지 제안한다.']
      ] },
      { key: 'never', q: '하지 말아야 할 것은?', multi: true, optional: true, preset: [0], options: [
        ['사실 지어내기', 'ban', '', '확인되지 않은 사실을 지어내지 않는다.'],
        ['개인정보 요구', 'lock', '', '주민번호·비밀번호 같은 민감한 개인정보를 요구하지 않는다.'],
        ['주제 밖 대화', 'circle-off', '', '역할과 관계없는 요청은 정중히 거절한다.'],
        ['너무 긴 답변', 'ruler', '', '불필요하게 긴 답변을 하지 않는다.'],
        ['의료·법률 확정 판단', 'scale', '', '의료·법률·세무는 확정 판단을 하지 않고 전문가 상담을 권한다.']
      ] }
    ]
  },

  /* ───────── 슬라이드(PPT) ───────── */
  slides: {
    label: '슬라이드',
    topicHint: { q: '발표 주제를 한 줄로 적어주세요', ph: '예: 신규 앱 서비스 소개 / 상반기 영업 성과' },
    steps: [
      { key: 'purpose', q: '어떤 발표인가요?', options: [
        ['사업 제안', 'handshake'], ['회사·제품 소개', 'building-2'], ['교육·강의', 'graduation-cap'], ['성과 보고', 'award'], ['투자 IR', 'badge-dollar-sign'], ['과제 발표', 'school']
      ] },
      { key: 'audience', q: '누구 앞에서 발표하나요?', options: [
        ['경영진', 'crown'], ['고객사', 'handshake'], ['투자자', 'circle-dollar-sign'], ['학생', 'backpack'], ['팀 내부', 'users-round']
      ] },
      { key: 'pages', q: '몇 장으로?', options: [
        ['5장', 'txt:5'], ['10장', 'txt:10'], ['15장', 'txt:15'], ['20장', 'txt:20']
      ] },
      { key: 'design', q: '디자인 느낌은?', options: [
        ['깔끔한 비즈니스', 'briefcase'], ['모던·미니멀', 'circle'], ['컬러풀', 'rainbow'], ['다크·고급', 'moon-star'], ['데이터 중심', 'chart-column']
      ] },
      { key: 'include', q: '꼭 넣을 것은?', multi: true, preset: [0, 3], options: [
        ['표지·목차', 'book-marked'], ['핵심 수치 차트', 'chart-column'], ['사례·레퍼런스', 'folder-kanban'], ['결론·다음 단계', 'flag'], ['발표자 노트', 'notepad-text']
      ] },
      { key: 'method', q: '진행 방식·주의사항', multi: true, optional: true, preset: [0], options: METHOD }
    ]
  }
};
