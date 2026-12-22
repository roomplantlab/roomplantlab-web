(() => {
  "use strict";
  const single = typeof RPL_PAGES !== "undefined",
    personal = ["plants", "community", "diagnose"];
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s)),
    by = (id) => document.getElementById(id);
  const { entries, plants, stories, chapters } = RPL_DATA;
  const addr = (k) =>
    single ? "#" + k : personal.includes(k) ? "garden.html#" + k : k + ".html";
  const temp = new Map();
  let t;
  function say(s) {
    by("toast").textContent = s;
    by("toast").hidden = false;
    clearTimeout(t);
    t = setTimeout(() => (by("toast").hidden = true), 2800);
  }
  function read(k, d) {
    try {
      return JSON.parse(localStorage.getItem("rpl-" + k)) ?? d;
    } catch {
      return temp.get(k) ?? d;
    }
  }
  function store(k, v) {
    temp.set(k, v);
    try {
      localStorage.setItem("rpl-" + k, JSON.stringify(v));
    } catch {
      say("브라우저 저장이 제한되어 이번 화면에서만 유지돼요.");
    }
  }
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function marks() {
    const saved = read("marks", []);
    all("[data-mark]").forEach((b) => {
      const active = saved.includes(b.dataset.mark),
        title = active ? "책갈피 해제" : "책갈피 저장";
      b.setAttribute("aria-pressed", active);
      b.title = title;
      b.setAttribute(
        "aria-label",
        entries.find((e) => e.key === b.dataset.mark)?.title + " " + title
      );
    });
  }
  function reading() {
    marks();
    const tasks = read("tasks", {}),
      chapter = $("[data-chapter]")?.dataset.chapter;
    if (chapter) store("last", chapter);
    all("[data-task]").forEach((b) => (b.checked = !!tasks[b.dataset.task]));
    if (by("read-total")) {
      let total = 0;
      all("[data-progress]").forEach((b) => {
        const n = [0, 1, 2].filter(
          (j) => tasks[b.dataset.progress + "-" + j]
        ).length;
        total += n;
        b.textContent = n === 3 ? "완료" : n + " / 3";
      });
      by("read-total").textContent = "실습 " + total + " / 15";
      const last = read("last", "");
      if (chapters.includes(last)) {
        const a = $(".continue");
        a.href = addr(last);
        a.firstChild.textContent = chapters.indexOf(last) + 1 + "장 이어 읽기 ";
      }
    }
  }
  const lookup = by("lookup");
  let savedOnly = false;
  // 현재 도감에서 읽는 이름·학명·별칭 350개 + 추가 검색어 650개.
  // 추가 데이터는 한 줄에 여러 항목을 | 구분자로 입력합니다.
  const clean = (q) =>
    q
      .normalize("NFC")
      .toLowerCase()
      .replace(/[\s·.?!,]+/g, "");
  const extraWords = `
잎 변색|분갈이|과습|물주기|노란잎|갈변|응애|뿌리파리
잎마름|잎처짐|뿌리썩음|노란잎사귀|깍지벌레|진딧물|총채벌레|곰팡이
물부족|영양제|찢잎|신엽|가지치기|수경재배|삽목|번식
흙배합|햇빛|병해충|냉해|잎말림|웃자람|저면관수|몬스테라 찢잎
몬스테라 분갈이|몬스테라 물주기|몬스테라 델리시오사|잎이 노래요|흰가루병|날파리|무름병|잎끝마름
물 주는 시기|단풍나무|소나무|해송|청상추|상추|깻잎|시금치
파프리카|고추|대파|오이|감자|고구마|당근|강낭콩
청경채|완두콩|케일|스투키 물주기|몬스테라 키우기|스킨답서스 키우기|나비란 키우기|나비란 번식
금전수 물주기|군자란 키우기|장미허브|라벤더 키우기|오렌지나무|레몬|블루베리|애플민트
딸기|방울토마토|토마토|망고|아보카도|석류나무|귤나무|라임
알보|무늬접란|포토스|보스턴펀|식물등|벌레|주방 허브|금귤
벚나무|잉글리쉬 라벤더|올리브나무 키우기|레몬버베나|허브|민트|박하|초코민트
오렌지민트|타이바질|루꼴라|페퍼민트|고수|딜|차이브|레몬그라스
월계수|바질트리|세이지|레몬타임|청포도|패션프루트|백향과|유자나무
사과나무|복숭아나무|체리나무|포도나무|레몬바질|캐모마일|미나리|생강
로메인|보석란|풍란|동양란|서양란|난초|석곡|조화
녹보수 키우기|수경식물|공기정화식물|식물 추천|몬스테라 알보|몬스테라 타이콘스텔레이션|몬스테라 보르시지아나|몬스테라 아우레아
몬스테라 두비아|몬스테라 실테페카나|몬스테라 오블리쿠아|몬스테라 페루|몬스테라 피나티파티다|몬스테라 스탠들리아나|몬스테라 민트|몬스테라 에스쿠엘레토
몬스테라 카스테니아넘|몬스테라 레클레리아나|몬스테라 코브라|몬스테라 알보 바리에가타|알보 몬스테라|타이콘|타이 컨스텔레이션|무늬 몬스테라
아단소니 알보|히메몬스테라 무늬|몬스테라 바리에가타|율마|안개꽃|스투키|미모사|수국
동백나무|고사리|무화과나무|로즈제라늄|튤립|스테비아|바오밥나무|시클라멘
필로덴드론|필로덴드론 버킨|버킨|필로덴드론 핑크 프린세스|핑크프린세스|필로덴드론 화이트 프린세스|화이트 위자드|화이트 나이트
필로덴드론 글로리오섬|글로리오섬|필로덴드론 멜라노크리섬|필로덴드론 미칸|필로덴드론 브라질|필로덴드론 플로리다 뷰티|필로덴드론 플로리다 고스트|필로덴드론 파라이소 베르데
필로덴드론 빌리에티에|필로덴드론 베루코섬|필로덴드론 실버소드|필로덴드론 콩고|레드콩고|그린콩고|필로덴드론 옥시카르디움|필로덴드론 문라이트
필로덴드론 라디아툼|필로덴드론 플로우마니|필로덴드론 소디로이|필로덴드론 자이언트|필로덴드론 마요이|필로덴드론 토텀|필로덴드론 스쿠아미페룸|필로덴드론 조에피
필로덴드론 파스타짜넘|필로덴드론 임페리얼 레드|필로덴드론 프린스 오브 오렌지|알로카시아|알로카시아 프라이덱|프라이덱|무늬 프라이덱|알로카시아 폴리
알로카시아 밤비노|알로카시아 쿠프레아|알로카시아 실버드래곤|알로카시아 드래곤스케일|알로카시아 블랙벨벳|알로카시아 잭클린|알로카시아 멜로|알로카시아 벨벳
알로카시아 아즈라니|알로카시아 비스마|알로카시아 왓소니아나|알로카시아 마크로리자|알로카시아 스팅레이|알로카시아 웬티|알로카시아 롱길로바|콜로카시아
블랙매직|타로|토란|칼라디움|칼라디움 스트로베리스타|칼라디움 화이트크리스마스|칼라디움 문라이트|싱고니움 알보
싱고니움 핑크|싱고니움 밀크컨페티|싱고니움 핑크스플래시|싱고니움 웬들란디|싱고니움 네온|싱고니움 모히또|무늬싱고니움|칼라데아
칼라데아 퓨전화이트|칼라데아 메달리온|칼라데아 오나타|칼라데아 뷰티스타|칼라데아 루피바르바|칼라데아 로제오픽타|칼라데아 화이트스타|칼라데아 제브리나
크테난테|크테난테 루베르시아나|마란타 레몬라임|안스리움 클라리네비움|안스리움 크리스탈리넘|안스리움 베이치|안스리움 와로쿠아넘|안스리움 매그니피컴
안스리움 후케리|형광스킨답서스|엔조이스킨답서스|스킨답서스 엔조이|마블퀸|스킨답서스 마블퀸|스킨답서스 실버리안|스킨답서스 트루비
스킨답서스 엑조티카|스킨답서스 오레우스|스킨답서스 문라이트|스킨답서스 네온|에피프레넘 피나텀|세부블루|만줄라|스노우퀸
스킨답서스 제이드|라피도포라 크립탄타|라피도포라 디커시바|라피도포라 하이|에스키난서스|립스틱플랜트|립살리스|립살리스 카스타
립살리스 쇼우|호야 콤팩타|호야 오보바타|호야 커티시|호야 리네아리스|호야 크림슨퀸|호야 크림슨프린세스|호야 벨라
호야 퍼블리칼릭스|호야 마틸드|호야 락쿠노사|호야 케리|디시디아 밀리언하트|디시디아 애플리프|디시디아 루스키폴리아|필레아 글라우카
필레아 문밸리|필레아 누물라리폴리아|페페로미아|페페로미아 호프|페페로미아 루비카스케이드|페페로미아 로쏘|페페로미아 프로스트|거북페페
홀리페페|아몬드페페|무늬페페|반딧불이머위|무늬아이비|아이비 제라늄|마삭줄|오색마삭줄
백화등|초설|푸미라|무늬푸미라|윌마|뮤렌베키아|트리안|소포라
코로키아|마오리 소포라|마오리 코로키아|타라|사랑초|옥살리스|자주잎사랑초|시서스
포도아이비|필로덴드론 라임|벤갈고무나무|수채화고무나무|루비고무나무|흑고무나무|고무나무 티네케|피쿠스 움베르타
피쿠스 벵갈렌시스|피쿠스 알티시마|피쿠스 아프리카나|피쿠스 벤자미나|무늬벤자민|팬더고무나무|녹보수|해피트리
행복나무|황칠나무|만냥금|천냥금|백량금|산호수|자금우|남천
돈나무|금전수 보석|보석금전수|블랙금전수|금전수 레이븐|오렌지자스민|오렌지재스민|아라우카리아
아레카팜|대나무야자|대왕야자|피닉스야자|카나리아야자|워싱턴야자|부채야자|코코넛야자
겐차야자|부겐빌레아|부겐베리아|소철|멕시코소철|자미아|알로카시아 쿠쿨라타|드라세나
드라세나 콤팩타|드라세나 맛상게아나|드라세나 와네키|드라세나 레몬라임|드라세나 산데리아나|드라세나 송오브인디아|드라세나 송오브자메이카|코르딜리네
아이치아카|산세베리아 문샤인|문샤인|산세베리아 하니|산세베리아 슈퍼바|산세베리아 로렌티|산세베리아 실린드리카|스투키 산세베리아
스파티필름 센세이션|아글라오네마 스노우사파이어|아글라오네마 시암오로라|아글라오네마 레드스타|아글라오네마 실버퀸|아글라오네마 엔젤|디펜바키아 마리안느|디펜바키아 트로픽스노우
칼라|천사의나팔|팔손이|무늬팔손이|파초|바나나나무|유칼립투스 폴리안|유칼립투스 블랙잭
유칼립투스 실버달러|아카시아|아카시아 미모사|은엽아카시아|브레이니아|아데니움|틸란드시아|틸란시아
이오난사|수염틸란드시아|수염틸란시아|틸란드시아 제로그라피카|틸란드시아 스트릭타|틸란드시아 카풋메두사|틸란드시아 코튼캔디|틸란드시아 불보사
에어플랜트|브로멜리아|브리세아|에크메아|파인애플|네오레겔리아|벌레잡이통풀|네펜데스
파리지옥|끈끈이주걱|사라세니아|벌레잡이제비꽃|코브라릴리|마리모|개운죽 수경재배|행운목 수경재배
스킨답서스 수경재배|몬스테라 수경재배|더피고사리|후마타고사리|다바나고사리|토끼발고사리|일엽초|넉줄고사리
봉의꼬리|아스플레니움 코브라|아스플레니움 크리스피웨이브|아스파라거스 메이리|아스파라거스 스프렝게리|아스파라거스 미리오클라두스|아스파라거스 마코와니|비단이끼
솔이끼|깃털이끼|물이끼|수태|애기눈물|천사의눈물|이끼|테라리움
제라늄|제라니움|페라고늄|제라늄 로즈버드|제라늄 엔젤|제라늄 리갈|장미|미니장미
덩굴장미|찔레꽃|카네이션|국화|소국|대국|구절초|쑥부쟁이
데이지|마가렛|샤스타데이지|아프리칸데이지|가자니아|거베라|백합|나리
참나리|수선화|히아신스|프리지아|무스카리|크로커스|아이리스|붓꽃
아마릴리스|알리움|글라디올러스|다알리아|달리아|라넌큘러스|아네모네|작약
모란|목단|연꽃|수련|부레옥잠|물상추|개구리밥|워터코인
워터코인 수경재배|물배추|행잉플랜트|베고니아|꽃베고니아|목베고니아|구근베고니아|베고니아 타마야
베고니아 소요카제|베고니아 윙|봉선화|임파첸스|뉴기니아 봉선화|페튜니아|피튜니아|밀리언벨
칼리브라코아|팬지|비올라|금어초|메리골드|금잔화|백일홍|천일홍
맨드라미|코스모스|해바라기|나팔꽃|꽃양귀비|양귀비|페리윙클|일일초
채송화|리시안셔스|델피늄|루피너스|라벤듈라|스톡|스타티스|카모마일
과꽃|수레국화|물망초|설유화|에리카|후리지아|보로니아|만데빌라
디플라데니아|시계꽃|클레마티스|자스민|재스민|별자스민|브룬펠시아|야래향
수국 엔들리스썸머|목수국|산수국|장미수국|치자꽃|동백꽃|매화|벚꽃
목련|라일락|철쭉|진달래|영산홍|아잘레아|무궁화|개나리
개양귀비|등나무|수국 핑크아나벨|금낭화|도라지꽃|도라지|금목서|은목서
꽃잔디|꽃기린 철화|베들레헴별|아스타|겹카랑코에|칼란디바|아악무|다육이
다육식물|선인장|리톱스|코노피튬|방울복랑|복랑|우주목|웅동자
흑법사|까라솔|을녀심|오로라 다육|홍옥|라울|백모단|흑왕자
정야|다육이 먼로|에케베리아|에케베리아 라우이|에케베리아 릴리시나|에케베리아 치와와엔시스|에케베리아 펄폰뉘른베르크|세덤
돌나물|바위솔|와송|용월|월토이|만손초|녹탑|리틀잼
오십령옥|벽어연|금전목|코틸레돈|아에오니움|하월시아 옵투사|옵투사|만상
알로에 아보레센스|알로에 사포나리아|아가베|아가베 아테누아타|아가베 빅토리아레지나|가스테리아|가스테랄로에|페어리캐슬
비모란|비화옥
`
    .trim()
    .split(/[|\n]/);
  const safeNames = new Map();
  const plantIndex = new Map();
  const catalogTerms = new Set();
  for (const p of plants) {
    const names = [p.name, p.latin, ...(p.alias || "").split(/[,·]/)];
    plantIndex.set("plant-" + p.id, clean(names.join(" ")));
    for (const name of names) {
      const key = clean(name);
      if (!key) continue;
      safeNames.set(key, p.name);
      catalogTerms.add(key);
    }
  }
  for (const p of plants) safeNames.set(clean(p.name), p.name);
  for (const word of extraWords) {
    const key = clean(word);
    if (key && !safeNames.has(key)) safeNames.set(key, word.trim());
  }

  // 두벌식 자판 역색인. 영문 학명과 별칭은 그대로 검색합니다.
  const initials = "rRseEfaqQtTdwWczxvg";
  const vowels = "k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" ");
  const finals =
    " r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g".split(
      " "
    );
  function keysFor(text) {
    return text.replace(/[가-힣]/g, (ch) => {
      const n = ch.charCodeAt(0) - 0xac00;
      return (
        initials[Math.floor(n / 588)] +
        vowels[Math.floor(n / 28) % 21] +
        finals[n % 28]
      );
    });
  }
  const keyboard = new Map(),
    fragments = new Map(),
    displayNames = new Map();
  function indexWord(word) {
    const term = clean(word);
    if (!/[가-힣]/.test(term)) return;
    keyboard.set(keysFor(term), term);
    displayNames.set(term, word.trim());
    // 도감의 부분 검색도 지원하되 한 글자 영문 검색은 보존합니다.
    if (catalogTerms.has(term)) {
      for (const part of term.match(/[가-힣]+/g) || []) {
        for (let i = 0; i < part.length; i++) {
          for (let j = i + 1; j <= part.length; j++) {
            const piece = part.slice(i, j);
            fragments.set(keysFor(piece), piece);
          }
        }
      }
    }
  }
  for (const word of extraWords) indexWord(word);
  for (const p of plants) {
    for (const name of [p.name, ...(p.alias || "").split(/[,·]/)])
      indexWord(name);
  }
  const latinTerms = [...catalogTerms].filter((x) => /[a-z]/.test(x));
  function searchKey(raw) {
    const key = clean(raw);
    if (!key || safeNames.has(key) || key.length > 100 || !/[a-z]/.test(key))
      return key;
    const typed = keysFor(
      raw
        .normalize("NFC")
        .replace(/[\s·.?!,]+/g, "")
        .replace(/[A-Z]/g, (c) => ("REQTWOP".includes(c) ? c : c.toLowerCase()))
    );
    if (keyboard.has(typed)) return keyboard.get(typed);
    if (latinTerms.some((x) => x.includes(key))) return key;
    return (
      keyboard.get(typed.toLowerCase()) ||
      fragments.get(typed) ||
      fragments.get(typed.toLowerCase()) ||
      key
    );
  }
  function showCorrection(input, raw) {
    const form = input?.closest("form");
    if (!form) return;
    const key = searchKey(raw);
    let note = form.nextElementSibling;
    if (!note?.classList.contains("rpl-correction")) {
      note = document.createElement("p");
      note.className = "rpl-correction";
      note.setAttribute("role", "status");
      note.style.cssText = "font-size:14px;color:#1b64da;margin:8px 0";
      form.after(note);
    }
    note.hidden = key === clean(raw);
    note.textContent = note.hidden
      ? ""
      : "한글 자판으로 보정한 검색어 · " + (displayNames.get(key) || key);
  }
  let lastQuery = "",
    started = false,
    finished = false;
  function reportSearch(q, n, source) {
    const v = searchKey(q);
    if (!v || savedOnly || lastQuery === v) return;
    lastQuery = v;
    const params = {
      rpl_query: safeNames.get(v) || "other",
      rpl_method: source,
      rpl_results: n,
    };
    window.rplTrack?.("plant_search", params);
    if (n === 0) window.rplTrack?.("search_no_result", params);
  }
  function results(q) {
    const saved = read("marks", []),
      v = searchKey(q),
      wrap = by("found");
    showCorrection($("#lookup input"), savedOnly ? "" : q);
    const items = entries.filter((a) =>
      savedOnly
        ? saved.includes(a.key)
        : clean(a.title + " " + a.group + " " + a.text).includes(v) ||
          plantIndex.get(a.key)?.includes(v)
    );
    if (!savedOnly && v)
      items.sort(
        (a, b) =>
          Number(clean(b.title).includes(v)) -
          Number(clean(a.title).includes(v))
      );
    wrap.replaceChildren();
    const count = document.createElement("p");
    count.className = "counter";
    count.textContent =
      (savedOnly ? "저장한 콘텐츠 " : v ? "검색 결과 " : "전체 콘텐츠 ") +
      items.length +
      "개";
    wrap.append(count);
    if (!items.length) {
      const p = document.createElement("p");
      p.textContent = savedOnly
        ? "도감이나 글에서 책갈피 아이콘을 누르면 여기에 모아 볼 수 있어요."
        : "검색어를 조금 줄여 보세요. 예를 들어 ‘분갈이’로 찾아보세요.";
      wrap.append(p);
    }
    for (const a of items) {
      const row = document.createElement("a");
      row.className = "resultrow";
      row.href = addr(a.key);
      const img = new Image();
      img.alt = "";
      img.src = single ? RPL_BUNDLE[a.img] : a.img;
      const col = document.createElement("div"),
        name = document.createElement("strong"),
        kind = document.createElement("small");
      name.textContent = a.title;
      kind.textContent = a.group;
      col.append(kind, name);
      row.append(img, col);
      wrap.append(row);
    }
    return items.length;
  }
  function search(q = "", only = false, source = "submit") {
    if (!lookup.open) lastQuery = "";
    savedOnly = only;
    by("lookup-title").textContent = only ? "내 책갈피" : "통합 검색";
    $(".query-area").hidden = only;
    const input = $("#lookup input");
    input.value = q;
    const n = results(q);
    reportSearch(q, n, source);
    if (!lookup.open) lookup.showModal();
    if (!only) input.focus();
    lookup.scrollTop = 0;
  }
  document.addEventListener("submit", (e) => {
    if (!e.target.matches(".qbar")) return;
    e.preventDefault();
    search(e.target.querySelector("input").value.trim());
  });
  $("#lookup input").addEventListener("input", (e) => {
    if (searchKey(e.target.value) !== lastQuery) lastQuery = "";
    results(e.target.value);
  });
  function finishLiveQuery(source) {
    if (!savedOnly)
      reportSearch(
        $("#lookup input").value,
        all("#found a.resultrow").length,
        source
      );
  }
  lookup.addEventListener("close", () => {
    finishLiveQuery("close");
    lastQuery = "";
  });
  function checkProgress() {
    if (!$("[data-done-count]")) return;
    const n = all(".question button[aria-pressed=true]").length;
    $("[data-done-count]").textContent =
      n + " / 3 확인" + (n === 3 ? " 완료" : "");
    $("progress").value = n;
  }
  document.addEventListener("change", (e) => {
    if (!e.target.matches("[data-task]")) return;
    const a = read("tasks", {});
    a[e.target.dataset.task] = e.target.checked;
    store("tasks", a);
  });
  const localQuery = $("#catalog-search input");

  if (localQuery) {
    let trackedTerm = "";

    localQuery.addEventListener("input", () => {
      if (searchKey(localQuery.value) !== trackedTerm) {
        trackedTerm = "";
      }

      catalogFilter(Number($('[data-cat][aria-pressed="true"]').dataset.cat));
    });

    // Enter 및 검색 버튼 중복 집계 방지
    localQuery.form.addEventListener("submit", () => {
      trackedTerm = searchKey(localQuery.value);
    });

    // 실시간 검색 후 식물 카드 클릭 추적
    function trackCard(e) {
      if (e.type === "auxclick" && e.button !== 1) {
        return;
      }

      const link = e.target.closest("[data-spec]:not([hidden]) a[href]");

      if (!link || lookup.open || e.defaultPrevented) {
        return;
      }

      const term = searchKey(localQuery.value);

      if (!term || term === trackedTerm) {
        return;
      }

      trackedTerm = term;

      window.rplTrack?.("plant_search", {
        rpl_query: safeNames.get(term) || "other",
        rpl_method: "catalog_card",
        rpl_results: all("[data-spec]:not([hidden])").length,
        rpl_content: "plant-" + link.closest("[data-spec]").dataset.spec,
      });
    }

    document.addEventListener("click", trackCard);
    document.addEventListener("auxclick", trackCard);
  }
  function catalogFilter(i) {
    const term = searchKey(localQuery?.value || "");
    if (localQuery) showCorrection(localQuery, localQuery.value);
    let n = 0;
    all("[data-cat]").forEach((b) =>
      b.setAttribute("aria-pressed", Number(b.dataset.cat) === i)
    );
    all("[data-spec]").forEach((el) => {
      const p = plants.find((p) => p.id === el.dataset.spec);
      el.hidden =
        !plantIndex.get("plant-" + p.id).includes(term) ||
        ![true, p.level === "쉬움", p.shade, p.dry][i];
      if (!el.hidden) n++;
    });
    by("plant-total").textContent =
      n === 0
        ? "일치하는 식물이 없어요. 다른 이름이나 전체 검색을 이용해 보세요."
        : (i === 0 && !term ? "전체 " : "조건에 맞는 식물 ") + n + "종";
  }
  const igProfile = "https://www.instagram.com/roomplantlab/";
  function validURL(value, type) {
    try {
      const u = new URL(value.trim());
      if (u.protocol !== "https:" || u.username || u.password || u.port)
        return "";
      const host = u.hostname.replace(/^(www|m)\./, "");
      if (type === "instagram")
        return host === "instagram.com" &&
          /^\/(reel|reels|p)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)
          ? "https://www.instagram.com" + u.pathname
          : "";
      if (type === "channel")
        return host === "youtube.com" &&
          /^\/(?:@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(?:\/shorts)?\/?$/.test(
            u.pathname
          )
          ? "https://www.youtube.com" + u.pathname
          : "";
      const id =
        host === "youtu.be"
          ? u.pathname.split("/")[1]
          : host === "youtube.com"
          ? u.pathname === "/watch"
            ? u.searchParams.get("v")
            : u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]
          : "";
      return /^[a-zA-Z0-9_-]{11}$/.test(id || "")
        ? "https://www.youtube.com/shorts/" + id
        : "";
    } catch {
      return "";
    }
  }
  function media() {
    return read("media", null) || window.ROOMPLANT_MEDIA;
  }
  function renderVideos() {
    const cfg = media(),
      yt = validURL(cfg.youtubeChannel, "channel");
    all("[data-channel]").forEach((a) => {
      a.hidden = !yt;
      if (yt) a.href = yt;
    });
    all("[data-links]").forEach((el) => {
      const video = cfg.stories?.[el.dataset.links] || {};
      const ig = validURL(video.instagram, "instagram"),
        short = validURL(video.youtube, "youtube");
      el.replaceChildren();
      for (const [url, name] of [
        [ig || igProfile, ig ? "Instagram 릴스" : "Instagram 채널"],
        [short || yt, short ? "YouTube 쇼츠" : "YouTube 채널"],
      ]) {
        if (!url) continue;
        const a = document.createElement("a");
        a.href = url;
        a.textContent = name + " ↗";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        el.append(a);
      }
    });
  }
  function openMedia() {
    const cfg = media();
    by("channel-url").value = cfg.youtubeChannel || "";
    const mount = by("films-fields");
    mount.replaceChildren();
    for (const [k, title] of Object.entries(stories)) {
      const card = document.createElement("fieldset");
      card.className = "stack";
      const l = document.createElement("legend");
      l.textContent = title;
      card.append(l);
      for (const [type, name] of [
        ["instagram", "Instagram 릴스"],
        ["youtube", "YouTube 쇼츠"],
      ]) {
        const label = document.createElement("label"),
          input = document.createElement("input");
        label.textContent = name;
        input.type = "url";
        input.id = k + "-" + type;
        input.placeholder = "https://…";
        input.value = cfg.stories?.[k]?.[type] || "";
        label.append(input);
        card.append(label);
      }
      mount.append(card);
    }
    by("films-error").textContent = "";
    by("films").showModal();
    by("films").scrollTop = 0;
  }
  by("films-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cfg = { stories: {}, youtubeChannel: "" };
    for (const [id, type] of [
      ["channel-url", "channel"],
      ...Object.keys(stories).flatMap((k) =>
        ["instagram", "youtube"].map((s) => [k + "-" + s, s])
      ),
    ]) {
      const input = by(id),
        v = input.value.trim(),
        url = validURL(v, type);
      if (v && !url) {
        by("films-error").textContent =
          "채널과 영상별 URL 형식을 확인해 주세요.";
        input.focus();
        return;
      }
      if (type === "channel") cfg.youtubeChannel = url;
      else {
        const k = id.split("-")[0];
        cfg.stories[k] ??= {};
        cfg.stories[k][type] = url;
      }
    }
    store("media", cfg);
    renderVideos();
    by("films").close();
    if (e.submitter?.value === "file") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob(
          ["window.ROOMPLANT_MEDIA = " + JSON.stringify(cfg, null, 2) + ";\n"],
          { type: "text/javascript" }
        )
      );
      a.download = "media.js";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } else say("이 기기에 영상 주소를 저장했어요.");
  });
  let toRegister = "";
  document.addEventListener("click", (e) => {
    const dest = e.target.closest("a");
    if (dest && lookup.open) {
      finishLiveQuery("result");
      lookup.close();
    }
    if (dest?.matches(".skip")) {
      e.preventDefault();
      by("main").focus();
      by("main").scrollIntoView();
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("dismiss" in d) {
      b.closest("dialog").close();
      return;
    }
    if ("mark" in d) {
      const a = new Set(read("marks", []));
      if (a.has(d.mark)) {
        a.delete(d.mark);
        say("책갈피를 해제했어요.");
      } else {
        a.add(d.mark);
        say("책갈피에 저장했어요.");
      }
      store("marks", [...a]);
      marks();
      if (a.has(d.mark) && read("marks", []).includes(d.mark))
        window.rplTrack?.("bookmark_add", { rpl_content: d.mark });
      return;
    }
    if ("register" in d) {
      if (single) {
        toRegister = d.register;
        location.hash = "plants";
      } else
        location.href =
          "garden.html?add=" + encodeURIComponent(d.register) + "#plants";
      return;
    }
    if ("privacy" in d) by("privacy").showModal();
    if (
      "resetReading" in d &&
      confirm("책갈피와 전자책 읽기 기록을 모두 지울까요?")
    ) {
      store("marks", []);
      store("tasks", {});
      store("last", "");
      location.reload();
      return;
    }
    if ("search" in d || "query" in d)
      search(d.query || "", false, d.query ? "suggestion" : "submit");
    if ("saved" in d) search("", true);
    if ("media" in d) openMedia();
    if ("default" in d) {
      store("media", null);
      by("films").close();
      renderVideos();
      say("기본 링크로 복원했어요.");
    }
    if ("print" in d) {
      document.body.classList.add("printmode");
      window.print();
      document.body.classList.remove("printmode");
    }
    if ("cat" in d) catalogFilter(Number(d.cat));
    if ("answer" in d) {
      const box = b.closest("fieldset");
      box
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      box
        .querySelectorAll("[data-response]")
        .forEach((x) => (x.hidden = x.dataset.response !== d.answer));
      checkProgress();
      const params = { rpl_content: document.body.dataset.page };
      if (!started) {
        started = true;
        window.rplTrack?.("symptom_start", params);
      }
      if (
        !finished &&
        all(".question button[aria-pressed=true]").length === 3
      ) {
        finished = true;
        window.rplTrack?.("symptom_complete", params);
      }
    }
    if ("resetCheck" in d) {
      started = false;
      finished = false;
      all("[data-answer]").forEach((x) =>
        x.setAttribute("aria-pressed", false)
      );
      all("[data-response]").forEach((x) => (x.hidden = true));
      checkProgress();
      $(".question button").focus();
      $(".question").scrollIntoView({ block: "center" });
    }
  });
  function route() {
    const hash = location.hash.slice(1);
    let active = document.body.dataset.page;
    if (!single && active !== "garden") {
      if (active === "index" && personal.includes(hash)) {
        location.replace(addr(hash));
        return;
      }
      if (
        active === "index" &&
        (entries.some((e) => e.key === hash) ||
          ["catalog", "guide", "lab", "book"].includes(hash))
      ) {
        location.replace(addr(hash));
        return;
      }
      reading();
      renderVideos();
      return;
    }
    const view = personal.includes(hash) ? hash : single ? "" : "plants";
    by("public").hidden = !!view;
    personal.forEach((k) => (by("view-" + k).hidden = k !== view));
    if (view) {
      active = view === "diagnose" ? "plants" : view;
      document.title =
        { plants: "내 식물", community: "커뮤니티", diagnose: "사진 기록" }[
          view
        ] + " | roomplantlab";
      const id =
        toRegister ||
        (!single ? new URLSearchParams(location.search).get("add") : "");
      const item = plants.find((p) => p.id === id);
      if (item && view === "plants") {
        if (!single)
          history.replaceState(null, "", location.pathname + "#plants");
        toRegister = "";
        window.prefillPlant(item.name, item.latin);
      }
    } else {
      const key = has(RPL_PAGES, hash) && hash !== "garden" ? hash : "index";
      const [html, parent, title] = RPL_PAGES[key];
      document.title = title + " | roomplantlab";
      active = parent;
      by("public").innerHTML = html.replace(
        /src="(assets\/[\w-]+\.webp)"/g,
        (_, src) => 'src="' + RPL_BUNDLE[src] + '"'
      );
    }
    all("[data-view]").forEach((a) => {
      if (a.dataset.view === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    renderVideos();
    reading();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("pageshow", () => {
    marks();
    renderVideos();
  });
  window.addEventListener("storage", () => {
    marks();
    renderVideos();
  });
  document.addEventListener("DOMContentLoaded", route);
})();
