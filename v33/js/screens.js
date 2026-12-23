    
    const { entries, plants, care, questions, credits, photos } = window.rplData;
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
    const herbIds = new Set([
      "basil",
      "mint",
      "rosemary",
      "thyme",
      "lavender",
      "oregano",
      "parsley",
      "balm",
    ]);
    const herbs = plants.flatMap((p, i) => (herbIds.has(p.id) ? [i] : []));
    const categories = [
      [
        "관엽식물",
        "관엽|관엽류|잎식물|foliage",
        "monstera pothos rubber snake peace zz spider palm areca kentia lady bird whitebird traveller bengal lyrata benjamin microcarpa schefflera pachira eucalyptus coffee aralia aspidistra corn margin lucky yucca nolina croton aglaonema dieff adanson mini silver heart pink selloum xanadu syngo alocasia amazon zebrina anthurium orbifolia peacock rattle maranta triostar fittonia pilea peperomia melon wrinkle hoya hoyakerrii ivy dischidia tradescantia string boston asplenium maiden stag bluefern asparagus begonia rex guzmania",
      ],
      [
        "다육식물",
        "다육|다육이|다육류|succulent|succulents",
        "snake nolina hoyakerrii string kalanchoe schlum aloe jade echeveria haworthia pearl donkey agave barrel bunny crown desert",
      ],
      [
        "야자류",
        "야자|야자수|야자나무|야자식물|palm|palms",
        "palm areca kentia lady",
      ],
      [
        "고사리류",
        "고사리|양치식물|양치류|fern|ferns",
        "boston asplenium maiden stag bluefern",
      ],
      [
        "꽃식물",
        "꽃|꽃나무|꽃피는식물|화훼|관화식물|꽃화분|flower|flowers",
        "peace bird anthurium hoya begonia violet orchid dendro guzmania clivia jasmine gardenia hibiscus poinsettia kalanchoe schlum crown desert lavender lemon coffee olive",
      ],
      [
        "과실수",
        "과수|과일나무|열매식물|과수나무|유실수|fruit|fruittree|fruittrees",
        "olive lemon coffee",
      ],
      [
        "허브",
        "허브류|허브식물|허브종류|허브도감|herb|herbs",
        [...herbIds].join(" "),
      ],
    ].map(([label, aliases, ids]) => ({
      label,
      terms: [label, ...aliases.split("|")],
      ids: new Set(ids.split(" ")),
    }));
    const categoryIndex = new Map(
      categories.flatMap((c) => c.terms.map((t) => [t, c]))
    );
    const groupFor = (k) => categoryIndex.get(k);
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
    const vowels = "k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(
      " "
    );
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
    for (const term of categoryIndex.keys()) indexWord(term);
    function searchKey(raw) {
      const key = clean(raw);
      if (!key || safeNames.has(key) || key.length > 100 || !/[a-z]/.test(key))
        return key;
      const typed = keysFor(
        raw
          .normalize("NFC")
          .replace(/[\s·.?!,]+/g, "")
          .replace(/[A-Z]/g, (c) =>
            "REQTWOP".includes(c) ? c : c.toLowerCase()
          )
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

    const $ = (id) => document.getElementById(id),
      pics = [
        "images/monstera.webp",
        "images/pothos.webp",
        "images/rubber.webp",
        "images/snake.webp",
        "images/peace.webp",
        "images/zz.webp",
        "images/spider.webp",
        "images/palm.webp",
        "images/lab-1.webp",
        "images/lab-2.webp",
        "images/lab-3.webp",
        "images/lab-4.webp",
      ],
      likes = new Set(),
      mine = new Set(),
      done = new Set(),
      logs = [];
    const nameAt = (i) => plants[i]?.name || entries[i].title.split(" |")[0],
      thumb = (i) =>
        i < 100
          ? '<img alt="" class="thumb" src="' +
            (i < 8 ? pics[i] : photos[i - 8]) +
            '">'
          : "",
      home = () => go("home");
    function line(i) {
      return (
        '<button class="line" onclick="view(' +
        i +
        ')">' +
        thumb(i) +
        "<span>" +
        (i >= 150 && i < 155
          ? "<b>" + (i - 149) + "장</b>　" + nameAt(i)
          : nameAt(i) +
            (entries[i].group === "증상 가이드" || (i >= 155 && i <= 158)
              ? ""
              : "<small>" +
                (plants[i]?.latin || entries[i].group) +
                "</small>")) +
        '</span><svg aria-hidden="true" class="lucide lucide-chevron-right"   xmlns="http://www.w3.org/2000/svg"   width="24"   height="24"   viewBox="0 0 24 24"   fill="none"   stroke="currentColor"   stroke-width="2"   stroke-linecap="round"   stroke-linejoin="round" >   <path d="m9 18 6-6-6-6" /> </svg></button>'
      );
    }
    function draw() {
      featured.innerHTML = [1, 3, 5, 6]
        .map(
          (i) =>
            '<div class="card"><button onclick="view(' +
            i +
            ')"><img alt="" src="' +
            pics[i] +
            '">' +
            nameAt(i) +
            "<small>" +
            plants[i].latin +
            '</small></button><button class="heart" aria-label="' +
            nameAt(i) +
            ' 저장" aria-pressed="' +
            likes.has(i) +
            '" onclick="like(' +
            i +
            ')"><svg aria-hidden="true" class="lucide lucide-heart"   xmlns="http://www.w3.org/2000/svg"   width="24"   height="24"   viewBox="0 0 24 24"   fill="none"   stroke="currentColor"   stroke-width="2"   stroke-linecap="round"   stroke-linejoin="round" >   <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /> </svg></button></div>'
        )
        .join("");
      today.innerHTML = mine.size
        ? '<button class="banner" style="margin-bottom:32px" onclick="garden()"><svg aria-hidden="true" class="lucide lucide-flower-2"   xmlns="http://www.w3.org/2000/svg"   width="24"   height="24"   viewBox="0 0 24 24"   fill="none"   stroke="currentColor"   stroke-width="2"   stroke-linecap="round"   stroke-linejoin="round" >   <path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" />   <circle cx="12" cy="8" r="2" />   <path d="M12 10v12" />   <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5" />   <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5" /> </svg><span>오늘의 내 식물 · ' +
          done.size +
          " / " +
          mine.size +
          " 확인<small>" +
          (done.size === mine.size
            ? "오늘 점검을 모두 마쳤어요"
            : nameAt([...mine].find((i) => !done.has(i))) +
              "의 흙 상태를 살펴보세요") +
          '</small></span><svg aria-hidden="true" class="lucide lucide-arrow-right"   xmlns="http://www.w3.org/2000/svg"   width="24"   height="24"   viewBox="0 0 24 24"   fill="none"   stroke="currentColor"   stroke-width="2"   stroke-linecap="round"   stroke-linejoin="round" >   <path d="M5 12h14" />   <path d="m12 5 7 7-7 7" /> </svg></button>'
        : "";
    }
    draw();
    const labTopics = [
      "성장 기록",
      "증상과 진단",
      "분갈이",
      "물 주기",
      "번식·파종",
      "꽃과 열매",
      "기타",
    ];
    const labState = {
      type: "all",
      plant: "",
      topic: "",
      series: "",
      sort: "series",
    };
    const labSamples = [155, 156, 157, 158].map((n, j) => ({
      id: "sample" + j,
      n,
      plant: 0,
      kind: "LAB ORIGINAL",
      author: "roomplantlab",
      title: nameAt(n),
      pic: pics[8 + j],
      series: "몬스테라 2년 성장기",
      episode: j + 1,
      topic: labTopics[[0, 1, 1, 2][j]],
      guide: [123, 100, 103, 103][j],
      views: [2200, 2800, 12000, 1800][j],
    }));
    function labItems() {
      return [
        ...db.videos
          .filter((v) => v.live)
          .map((v) => ({ ...v, topic: v.topic || "기타" })),
        ...labSamples,
      ];
    }
    function labKind(v) {
      return v.kind === "LAB PICK" ? "외부 추천" : "직접 제작";
    }
    function labCard(v) {
      const origin = labKind(v),
        platform = [v.yt ? "YouTube" : "", v.ig ? "Instagram" : ""]
          .filter(Boolean)
          .join(" · ");
      return `<button class="labCard" data-video="${esc(
        v.id
      )}" onclick="openLabCard(this.dataset.video)">
 <span class="labCover"><img alt="" src="${
   v.pic || img(v.plant)
 }"><span class="labBadge">${v.n ? "예시" : origin}</span>
 <span class="labCaption"><span>${
   v.episode ? "EP. " + String(v.episode).padStart(2, "0") + " · " : ""
 }${esc(v.topic)}</span><strong>${esc(v.title)}</strong></span></span>
 <span class="labMeta">${esc(nameAt(v.plant))} · ${origin}</span><small>${
        v.n
          ? "조회 " + v.views.toLocaleString("ko-KR") + "회"
          : esc(v.author) + " · " + platform
      }</small></button>`;
    }
    function openLabCard(id) {
      const v = labItems().find((x) => x.id === id);
      if (v) v.n ? view(v.n) : go("film-" + id);
    }
    function labPage() {
      show(
        "성장 연구소",
        `<div class="labTabs" role="group" aria-label="영상 구분"></div><div class="labFilters"></div><div class="labBar"><b id="labCount" role="status"></b><div id="labOrder"></div></div><div class="labGrid" id="labItems"></div><small id="labInfo"></small><button class="soft wide" onclick="go('studio')">영상 관리 연습실</button>`
      );
      renderLab();
    }
    function resetLab() {
      Object.assign(labState, { plant: "", topic: "", series: "" });
      renderLab();
    }

    const chipMeasure = document.createElement("canvas").getContext("2d");
    function fitChips() {
      for (const el of document.querySelectorAll(
        "#body select.field:not([hidden])"
      )) {
        const text = el.selectedOptions[0]?.text || "";
        const css = getComputedStyle(el);
        chipMeasure.font =
          css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
        el.style.setProperty(
          "--chipWidth",
          Math.ceil(chipMeasure.measureText(text).width) + 50 + "px"
        );
        el.title = text;
        el.classList.toggle(
          "hasFilter",
          /^(part[01]|cult)$/.test(el.id) && el.value !== ""
        );
      }
    }
    new MutationObserver(fitChips).observe($("body"), {
      childList: true,
      subtree: true,
    });
    document.addEventListener("change", fitChips);
    document.fonts.ready.then(fitChips);
    function renderLab() {
      const items = labItems(),
        s = labState;
      const rows = items.filter((v) => s.type === "all" || v.kind === s.type);
      const tabs = document.querySelector(".labTabs");
      tabs.innerHTML = [
        ["all", "전체"],
        ["LAB ORIGINAL", "직접 제작"],
        ["LAB PICK", "외부 추천"],
      ]
        .map(
          ([id, label]) =>
            `<button data-tab="${id}" aria-pressed="${
              s.type === id
            }">${label} <span>${
              items.filter((x) => id === "all" || x.kind === id).length
            }</span></button>`
        )
        .join("");
      tabs.querySelectorAll("button").forEach(
        (btn) =>
          (btn.onclick = () => {
            s.type = btn.dataset.tab;
            resetLab();
            tabs
              .querySelector("[aria-pressed=true]")
              .focus({ preventScroll: true });
          })
      );
      const filters = document.querySelector(".labFilters");
      filters.innerHTML = "";
      for (const [key, title] of [
        ["plant", "모든 식물"],
        ["topic", "모든 주제"],
        ["series", "모든 시리즈"],
        ["sort", "정렬"],
      ]) {
        let options =
          key === "sort"
            ? [
                ["series", "시리즈순"],
                ["new", "최신 등록순"],
                ["hot", "인기순"],
              ]
            : [
                ["", title],
                ...Array.from(
                  new Set(
                    rows
                      .map((v) => v[key])
                      .filter((v) => v !== undefined && v !== "")
                  )
                ).map((t) => [String(t), key === "plant" ? nameAt(t) : t]),
              ];
        if (!options.some(([v]) => v === s[key])) s[key] = "";
        let el = document.createElement("select");
        el.setAttribute("aria-label", title);
        el.id = "lab" + key;
        options.forEach(([v, t]) => el.add(new Option(t, v)));
        el.value = s[key];
        const wrap = document.createElement("label"),
          txt = document.createElement("span");
        wrap.className = "vFilter";
        wrap.append(txt, el);
        const refresh = () => {
          txt.textContent = el.selectedOptions[0].text;
          wrap.classList.toggle("picked", !!el.value && key !== "sort");
        };
        el.onchange = () => {
          s[key] = el.value;
          refresh();
          update();
        };
        refresh();
        if (key === "sort") $("labOrder").replaceChildren(wrap);
        else filters.append(wrap);
      }
      const clear = document.createElement("button");
      clear.textContent = "초기화";
      clear.onclick = resetLab;
      filters.append(clear);
      filters.hidden = !rows.length;
      $("labOrder").hidden = !rows.length;
      function update() {
        clear.hidden = !(s.plant || s.topic || s.series);
        let list = rows.filter((v) =>
          ["plant", "topic", "series"].every(
            (k) => !s[k] || String(v[k]) === s[k]
          )
        );
        if (s.sort === "hot")
          list.sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
        if (s.sort === "new")
          list.sort(
            (a, b) =>
              (Number(b.id) || b.episode || 0) -
              (Number(a.id) || a.episode || 0)
          );
        if (s.sort === "series")
          list.sort(
            (a, b) =>
              Number(!a.series) - Number(!b.series) ||
              (a.series || "").localeCompare(b.series || "", "ko") ||
              (a.episode || 0) - (b.episode || 0)
          );
        $("labCount").textContent =
          (s.series ? s.series + " · " : "") + list.length + "편";
        $("labItems").innerHTML =
          list.map(labCard).join("") ||
          (!rows.length
            ? '<div class="labEmpty"><b>아직 등록된 외부 추천 영상이 없어요.</b><p>Studio에서 외부 추천을 선택하고 제작자와 원본 링크를 등록해 보세요.</p><button class="soft" onclick="go(\'studio\')">Studio 열기</button></div>'
            : '<div class="labEmpty">조건에 맞는 영상이 없어요. <button class="soft" onclick="resetLab()">필터 초기화</button></div>');
        $("labInfo").textContent = [
          list.some((v) => v.n)
            ? "예시 카드를 누르면 사진과 성장 기록을 볼 수 있어요."
            : "",
          s.sort === "hot" && list.length
            ? "입력한 조회수 기준이며 실시간 집계는 아니에요."
            : "",
        ].join(" ");
      }
      update();
    }
    function labDetail(i) {
      const v = labSamples[i - 155];
      show(
        v.title,
        `<div class="labDetail"><img src="${
          v.pic
        }" alt="몬스테라 성장 기록 예시"><div><b>몬스테라 2년 성장기 · ${
          v.episode
        } / 4</b><small>직접 제작 · 사진으로 보는 예시</small>${entries[i].read
          .map((t) => "<p>" + esc(t) + "</p>")
          .join("")}</div></div><h2>관련 도감과 증상</h2>${line(0)}${line(
          v.guide
        )}<h2>시리즈 이어 보기</h2>${labSamples
          .filter((x) => x.n !== i)
          .map(
            (x) =>
              `<button class="line" onclick="view(${x.n})">${
                x.episode
              }편 · ${esc(x.title)} ›</button>`
          )
          .join(
            ""
          )}<button class="soft wide" onclick="stories()">성장 연구소 전체 보기</button>`
      );
    }

    issues.innerHTML = [100, 101, 102, 104].map(line).join("");
    try {
      for (const id of JSON.parse(
        localStorage.getItem("preview32-hearts") || "[]"
      )) {
        let n = plants.findIndex((x) => x.id === id);
        if (n >= 0) likes.add(n);
      }
    } catch {}
    function like(i) {
      if (likes.has(i)) likes.delete(i);
      else likes.add(i);
      try {
        localStorage.setItem(
          "preview32-hearts",
          JSON.stringify([...likes].map((n) => plants[n].id))
        );
      } catch {
        alert("이 브라우저에서는 관심 식물을 임시로만 저장할 수 있어요.");
      }
      draw();
    }
    function saved() {
      go("saved");
    }
    function savedPage() {
      show(
        "저장한 식물",
        [...likes].map(line).join("") ||
          '<p>도감에서 마음에 드는 식물의 하트를 눌러 보세요.</p><button class="soft wide" onclick="browse(1)">도감 열기</button>'
      );
    }
    function stories() {
      go("films");
    }
    let previous = null;
    function browse(mode, q = "") {
      go("list" + mode, q);
    }
    let catalogOrder = "original",
      pinSaved = false;
    const orderPairs = [
      ["asc", "desc", "가나다", "가나다순", "가나다 역순"],
      ["new", "old", "등록순", "최신 등록순", "오래된 등록순"],
      ["popular", "least", "좋아요", "좋아요 많은 순", "좋아요 적은 순"],
    ];
    function orderUI() {
      return orderPairs
        .map(
          ([a, b, label]) =>
            `<button type="button" data-order="${a}">${label}<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M1 6 5 1 9 6Z"/><path d="M1 8 5 13 9 8Z"/></svg></button>`
        )
        .join("");
    }
    function updateOrder() {
      orderPairs.forEach(([a, b, label, fwd, rev]) => {
        let btn = document.querySelector('[data-order="' + a + '"]'),
          on = [a, b].includes(catalogOrder),
          reverse = catalogOrder === b;
        btn.setAttribute("aria-pressed", on);
        btn.classList.toggle("down", a === "asc" ? reverse : !reverse);
        btn.title =
          (on ? (reverse ? rev : fwd) + " · " : "") +
          "누르면 " +
          (catalogOrder === a ? rev : fwd);
        btn.setAttribute("aria-label", btn.title);
      });
      $("pinSaved").setAttribute("aria-pressed", pinSaved);
      $("resetOrder").hidden = catalogOrder === "original" && !pinSaved;
    }

    const demoLikes = (i) => ((i * 37 + 23) % 101) + Number(likes.has(i));
    function catalogRow(i) {
      return `<div class="catalogRow">${line(i).replace(
  "<img ",
  '<img loading="lazy" decoding="async" '
)}
    <button data-save="${i}" aria-label="${esc(
        nameAt(i)
      )} 관심 식물 저장" aria-pressed="${likes.has(
        i
      )}"><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"><path d="M12 21C10 19 2 14 2 8A5.4 5.4 0 0 1 12 5.3 5.4 5.4 0 0 1 22 8C22 14 14 19 12 21Z"/></svg>${
        ["popular", "least"].includes(catalogOrder)
          ? "<small>" + demoLikes(i) + "</small>"
          : ""
      }</button></div>`;
    }
    function home29() {
      const base = $("base"),
        tiles = base.querySelector(".tiles"),
        month = new Date().getMonth() + 1;
      const [season, topic, ids] = [
        ["겨울", "찬 창가와 젖은 흙을 살펴보세요", [127, 114, 121]],
        ["봄", "새잎과 분갈이 시기를 살펴보세요", [105, 103, 134]],
        ["여름", "강한 햇빛과 흙 마름을 확인하세요", [107, 128, 102]],
        ["가을", "빛의 변화와 잎 상태를 살펴보세요", [100, 118, 121]],
      ][Math.floor((month % 12) / 3)];
      base.querySelector(".hero h1").innerHTML =
        "우리 집 식물,<br>무엇이 궁금하세요?";
      $("query").placeholder = "식물, 증상, 영상, 전자책 검색";
      const panel = document.createElement("section");
      panel.className = "season29";
      panel.innerHTML =
        "<section><b>" +
        month +
        "월 · " +
        season +
        " 관리</b><h2>" +
        topic +
        "</h2>" +
        ids
          .map(
            (i) =>
              '<button onclick="view(' +
              i +
              ')">' +
              nameAt(i) +
              "<span>›</span></button>"
          )
          .join("") +
        "</section>";
      tiles.after(panel);
      panel.append(base.querySelector(".banner + .section"));
      const first = base.querySelector("#featured").previousElementSibling;
      first.before(base.querySelector(".seedlink"));
      first.after($("featured"));
      $("featured").after($("seedbanner"));
    }
    function unified29(q, r) {
      show(
        "통합 검색",
        '<form id="uForm"><input type="search" id="find" maxlength="100" aria-label="통합 검색어" placeholder="식물, 증상, 영상, 전자책 검색"><button class="primary">검색</button></form><div id="uTabs"></div><div id="uOut"></div>'
      );
      const f = $("find"),
        names = [
          "전체",
          "식물 도감",
          "증상 가이드",
          "영상",
          "전자책",
          "품종 찾기",
        ];
      let tab = r?.tab || 0;
      f.value = r?.query ?? q;
      function drawResults() {
        const k = searchKey(f.value),
          group = groupFor(k),
          out = [[], [], [], [], [], []];
        const has = (t) => clean(String(t || "")).includes(k);
        if (k) {
          entries.slice(0, 155).forEach((e, i) => {
            const cat = i < 100 ? 1 : i < 150 ? 2 : 4;
            const direct = has(e.title) || plantIndex.get(e.key)?.includes(k);
            const match =
              group && i < 100
                ? group.ids.has(plants[i].id)
                : direct || has(e.text) || has(e.group);
            if (match) out[cat].push({ i, rank: direct ? 0 : 1 });
            if (
              i < 100 &&
              (types[i] || i === 20) &&
              (direct ||
                types[i]?.[3].some((x) => has(x[0])) ||
                has("품종 찾기") ||
                (i === 20 &&
                  varieties.some((x) => has(x.slice(0, 3).join(" ")))))
            )
              out[5].push({ i });
          });
          labItems().forEach((v) => {
            if (
              [
                v.title,
                v.topic,
                v.series,
                v.author,
                nameAt(v.plant),
                plants[v.plant]?.alias,
                v.desc,
                "성장 연구소 영상",
                labKind(v),
                v.n && entries[v.n].text,
              ].some(has)
            )
              out[3].push({ v });
          });
        }
        const total = out.flat().length;
        if (!out[tab].length) tab = 0;
        $("uTabs").innerHTML = total
          ? names
              .map((n, j) =>
                j && !out[j].length
                  ? ""
                  : '<button data-u="' +
                    j +
                    '" aria-pressed="' +
                    (tab === j) +
                    '">' +
                    n +
                    " " +
                    (j ? out[j].length : total) +
                    "</button>"
              )
              .join("")
          : "";
        $("uOut").innerHTML =
          (k !== clean(f.value)
            ? "<p>한글로 보정한 검색어 · " + esc(k) + "</p>"
            : "") +
          (total
            ? out
                .map((rows, j) => {
                  if (!rows.length || (tab && tab !== j)) return "";
                  const items = rows
                    .sort((a, b) => a.rank - b.rank)
                    .slice(0, tab ? Infinity : 3);
                  return (
                    '<section><div class="row"><h2>' +
                    names[j] +
                    " " +
                    rows.length +
                    "</h2>" +
                    (!tab && rows.length > 3
                      ? '<button data-u="' + j + '">전체 보기 ›</button>'
                      : "") +
                    "</div>" +
                    items
                      .map(({ v, i }) =>
                        v
                          ? '<button class="line" data-vid="' +
                            esc(v.id) +
                            '"><img alt="" src="' +
                            (v.pic || img(v.plant)) +
                            '"><span>' +
                            esc(v.title) +
                            "<small>" +
                            labKind(v) +
                            (v.n ? " · 예시" : "") +
                            "</small></span>›</button>"
                          : j === 5
                          ? '<button class="line" data-cv="' +
                            i +
                            '">' +
                            thumb(i) +
                            "<span>" +
                            esc(nameAt(i)) +
                            " 품종 구분하기</span>›</button>"
                          : line(i)
                      )
                      .join("") +
                    "</section>"
                  );
                })
                .join("")
            : "<p>" +
              (k
                ? "일치하는 결과가 없어요. 짧은 단어나 다른 이름으로 찾아보세요."
                : "추천 검색어") +
              "</p>" +
              ["몬스테라", "잎이 노래요", "분갈이", "허브"]
                .map(
                  (t) =>
                    '<button class="soft" data-term="' +
                    t +
                    '">' +
                    t +
                    "</button>"
                )
                .join(" "));
      }
      function act(e) {
        const b = e.target.closest("button");
        if (!b) return;
        const d = b.dataset;
        if (d.u) {
          tab = +d.u;
          drawResults();
          scrollTo(0, 0);
        }
        if (d.term) {
          f.value = d.term;
          f.oninput();
        }
        if (d.vid) openLabCard(d.vid);
        if (d.cv) {
          view(+d.cv);
          const a = document.querySelector(".finder");
          if (a) a.open = true;
          document
            .querySelector(".olivebox,#part0")
            ?.scrollIntoView({ block: "center" });
        }
      }
      $("uTabs").onclick = $("uOut").onclick = act;
      f.oninput = () => {
        tab = 0;
        drawResults();
      };
      $("uForm").onsubmit = (e) => {
        e.preventDefault();
        browse(0, f.value.trim());
      };
      drawResults();
      if (r) scrollTo(0, r.y);
    }
    function listPage(mode, q, restore) {
      if (!mode) return unified29(q, restore);
      show(
        [
          "통합 검색",
          "식물 도감 · 100종",
          "증상 체크 · 50가지",
          "첫 화분을 들인 날부터",
        ][mode],
        mode === 3
          ? "<p>무료 전자책 · 총 5장</p>"
          : '<input id="find" class="field" placeholder="이름, 별칭 또는 증상 검색" aria-label="검색어"><small id="count"></small><div id="results"></div>'
      );
      if (mode === 3) {
        $("body").innerHTML += [150, 151, 152, 153, 154].map(line).join("");
        return;
      }
      let f = $("find");
      f.value = q;
      const conditions = new Set();
      function eligible(i) {

  const plant = plants[i];

  if (!plant) {
    return false;
  }

  return (

    // 초보자 추천
    (
      !conditions.has(1) ||
      plant.level === "쉬움"
    ) &&

    // 반그늘
    (
      !conditions.has(2) ||
      plant.shade
    ) &&

    // 물 주기 가끔
    (
      !conditions.has(3) ||
      plant.dry
    ) &&

    // 강아지와 함께
    (
      !conditions.has(4) ||
      petOK(plant.id, 1)
    ) &&

    // 고양이와 함께
    (
      !conditions.has(5) ||
      petOK(plant.id, 2)
    )

  );

}
     function choose(n) {

  // 전체 선택 시 모든 필터 초기화
  if (n === 0) {

    conditions.clear();

  } else if (conditions.has(n)) {

    // 이미 선택한 필터 해제
    conditions.delete(n);

  } else {

    // 필터 추가 선택
    conditions.add(n);

  }

  // 필터 선택 상태 업데이트
  $("choice")
    .querySelectorAll("button")
    .forEach((btn, j) => {

      btn.setAttribute(

        "aria-pressed",

        j
          ? conditions.has(j)
          : !conditions.size

      );

    });

  // 반려동물 선택 여부
  const dogOn = conditions.has(4);

  const catOn = conditions.has(5);

  // 안내 영역
  const petHint = $("petHint");

  if (petHint) {

    let message = "";

    // 반려동물 필터 선택 시에만 노출
    if (dogOn || catOn) {

      // 반려동물 데이터 오류
      if (!Object.keys(petData).length) {

        message =
          "반려동물 정보를 불러오지 못했어요. 새로고침해 주세요.";

      }

      // 강아지와 고양이 모두
      else if (dogOn && catOn) {

        message =
          "강아지와 고양이 모두에게 비독성으로 확인된 추천 대상만 보여드려요.";

      }

      // 강아지만 선택
      else if (dogOn) {

        message =
          "강아지에게 비독성으로 확인된 추천 대상만 보여드려요.";

      }

      // 고양이만 선택
      else if (catOn) {

        message =
          "고양이에게 비독성으로 확인된 추천 대상만 보여드려요.";

      }

    }

    petHint.textContent = message;

  }

  // 검색 결과 재계산
  filter();

}
      function filter() {
        let k = searchKey(f.value),
          out = [];
        const group = groupFor(k);
        if (mode === 1)
          document
            .querySelectorAll("#categoryTabs button")
            .forEach((btn, j) =>
              btn.setAttribute(
                "aria-pressed",
                j === 0 ? !k : group === categories[j - 1]
              )
            );
        entries.forEach((e, i) => {
          if ((mode === 1 && i >= 100) || (mode === 2 && (i < 100 || i >= 150)))
            return;
          if (mode === 1 && !eligible(i)) return;
          let direct =
            group && i < 100
              ? group.ids.has(plants[i].id)
              : (types[i] &&
                  types[i][3].some((x) => clean(x[0]).includes(k))) ||
                clean(e.title).includes(k) ||
                plantIndex.get(e.key)?.includes(k);
          if (
            direct ||
            (!mode && (!group || i >= 100) && clean(e.text).includes(k))
          )
            out.push([i, direct ? 0 : 1]);
        });
        $("count").textContent =
          (k !== clean(f.value) ? "한글 보정 · " + k + " / " : "") +
          out.length +
          (mode === 1 ? "종" : "건");
        $("results").innerHTML =
          out
            .sort(([a, x], [b, y]) =>
              mode === 2
                ? nameAt(a).localeCompare(nameAt(b), "ko")
                : mode !== 1
                ? x - y
                : pinSaved && likes.has(a) !== likes.has(b)
                ? Number(likes.has(b)) - Number(likes.has(a))
                : catalogOrder === "asc"
                ? nameAt(a).localeCompare(nameAt(b), "ko")
                : catalogOrder === "desc"
                ? nameAt(b).localeCompare(nameAt(a), "ko")
                : catalogOrder === "new"
                ? b - a
                : catalogOrder === "least"
                ? demoLikes(a) - demoLikes(b)
                : ["popular", "least"].includes(catalogOrder)
                ? demoLikes(b) - demoLikes(a)
                : a - b
            )
            .map(([i]) => (mode === 1 ? catalogRow(i) : line(i)))
            .join("") ||
          (mode === 1
            ? "<p>조건에 맞는 식물이 없어요. " +
              (conditions.size
                ? "선택한 조건을 줄이거나 전체를 눌러 보세요."
                : "식물 이름이나 별칭을 짧게 입력해 보세요.") +
              "</p>"
            : '<p>결과가 없어요. 이름을 줄이거나 증상을 선택해 보세요.</p><button class="soft" onclick="browse(2)">증상 목록 보기</button>');
        if (mode < 2 && k && !group && eligible(20)) {
          let matches = varieties
            .map(([a, b, c], i) => [a, b, c, i])
            .filter(
              ([a, b, c]) =>
                [a, b, ...c.split(" ")].some((t) =>
                  clean(t).includes(k.replace(/올리브나무|올리브/g, ""))
                ) && k.replace(/올리브나무|올리브/g, "").length > 0
            );
          if (matches.length) {
            if (!out.length) $("results").innerHTML = "";
            $("results").insertAdjacentHTML(
              "afterbegin",
              matches
                .map(
                  ([a, b, c, i]) =>
                    '<button class="line" onclick="selectOlive(' +
                    i +
                    ')"><span>' +
                    a +
                    "<small>올리브나무 · " +
                    b +
                    "</small></span>›</button>"
                )
                .join("")
            );
            $("count").textContent =
              out.length +
              (mode === 1 ? "종" : "건") +
              " · 올리브 품종 " +
              matches.length +
              "개";
          }
        }
        if (mode < 2 && k && !group && !conditions.size && "수국".includes(k)) {
          if (!out.length) $("results").innerHTML = "";
          $("results").insertAdjacentHTML(
            "afterbegin",
            '<button class="line" onclick="go(\'hydra\')">수국 종류 찾기 ›</button>'
          );
          $("count").textContent =
            mode === 1
              ? out.length + "종 · 수국 종류 찾기"
              : out.length + 1 + "건";
        }
        previous = [mode, f.value];
        if (mode === 1) {
          updateOrder();
          $("savedCount").textContent = "저장한 식물 " + likes.size + " ›";
          $("sortHint").textContent = ["popular", "least"].includes(
            catalogOrder
          )
            ? "정렬 체험용 예시 숫자예요. 전체 이용자의 실제 좋아요 수는 아니에요."
            : catalogOrder === "new" || catalogOrder === "old"
            ? "등록일 정보가 없어 도감 수록 순서로 정렬해요."
            : "";
          $("results").onclick = (e) => {
            let btn = e.target.closest("[data-save]");
            if (!btn) return;
            let id = +btn.dataset.save;
            like(id);
            filter();
            $("results")
              .querySelector('[data-save="' + id + '"]')
              ?.focus({ preventScroll: true });
          };
        }
      }
      if (mode === 1) {
        f.placeholder = "이름·별칭·종류 검색";
        f.insertAdjacentHTML("beforebegin", quizCTA());
        f.type = "search";
        f.insertAdjacentHTML(
          "beforebegin",
          `<div id="categoryTabs" role="group" aria-label="식물 종류">${[
            "전체 식물",
            ...categories.map((c) => c.label),
          ]
            .map((label) => '<button type="button">' + label + "</button>")
            .join("")}</div>`
        );
        $("categoryTabs")
          .querySelectorAll("button")
          .forEach(
            (btn, j) =>
              (btn.onclick = () => {
                f.value = j ? categories[j - 1].label : "";
                filter();
              })
          );
        const searchRow = document.createElement("div");
        searchRow.className = "findRow";
        f.before(searchRow);
        searchRow.append(f);
        searchRow.insertAdjacentHTML(
          "beforeend",
          `<button class="findKind" title="특징으로 품종 찾기" aria-label="특징으로 품종 찾기" onclick="go('compare')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C-1 4 14 7 21 3c0 13-5 20-16 16ZM3 21 15 11"/></svg>품종 찾기</button>`
        );
       // ========================================
// 식물도감 필터 및 반려동물 아이콘
// ========================================

// 강아지 라인 아이콘
const dog = `
  <path
    d="
      M7 6
      Q12 3 17 6
      L21 8
      V14
      Q21 17 17 14
      V9
      M7 6
      L3 8
      V14
      Q3 17 7 14
      V9
      M6 15
      Q6 21 12 21
      T18 15
      M10 12h.1
      M14 12h.1
      M11 16h2l-1 1z
    "
  />
`;

// 고양이 라인 아이콘
const cat = `
  <path
    d="
      M4 11
      V4
      l5 3
      q3-1 6 0
      l5-3
      v7
      C24 23 0 23 4 11
      Z
      M9 12h.1
      M15 12h.1
      M11 15h2l-1 1z
      M6 15l-4-1
      m4 3-4 1
      m16-3 4-1
      m-4 3 4 1
    "
  />
`;

// 필터 항목 순서
const labels = [
  "전체",
  "초보자 추천",
  "반그늘",
  "물 주기 가끔",
  "강아지와 함께",
  "고양이와 함께"
];

// 필터 버튼 및 안내 영역 생성
searchRow.insertAdjacentHTML(

  "afterend",

  `
    <div
      id="choice"
      role="group"
      aria-label="식물 조건 여러 개 선택 가능"
    >

      ${labels.map((label, i) => `

        <button
          type="button"
          aria-pressed="${i === 0}"
        >

          <span>

            ${
              i < 4
                ? ""
                : `
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    ${i === 4 ? dog : cat}
                  </svg>
                `
            }

            ${label}

          </span>

        </button>

      `).join("")}

    </div>

    <div
      id="petHint"
      role="status"
      aria-live="polite"
    ></div>

  `

);
        $("choice")
          .querySelectorAll("button")
          .forEach((btn, j) => (btn.onclick = () => choose(j)));
        $("count").setAttribute("role", "status");
        $("count").insertAdjacentHTML(
          "beforebegin",
          `<div class="catMeta"><button id="savedCount" onclick="saved()"></button></div><div class="orderStrip" role="group" aria-label="식물 정렬">${orderUI()}<button id="pinSaved" title="저장한 식물 먼저" aria-label="저장한 식물 먼저"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21C10 19 2 14 2 8A5.4 5.4 0 0 1 12 5.3 5.4 5.4 0 0 1 22 8C22 14 14 19 12 21Z"/></svg>저장한 식물 먼저</button></div><small id="sortHint" role="status"></small>`
        );
        const meta = document.querySelector(".catMeta");
        meta.prepend($("count"));
        $("count").insertAdjacentHTML(
          "afterend",
          '<button id="resetOrder" hidden>초기화</button>'
        );
        $("resetOrder").onclick = () => {
          catalogOrder = "original";
          pinSaved = false;
          filter();
        };
        $("pinSaved").onclick = () => {
          pinSaved = !pinSaved;
          filter();
        };
        orderPairs.forEach(
          ([a, b]) =>
            (document.querySelector('[data-order="' + a + '"]').onclick =
              () => {
                catalogOrder = catalogOrder === a ? b : a;
                filter();
              })
        );
      }
      f.oninput = filter;
      if (restore) {
        f.value = restore.query;
        if (mode === 1) {
          catalogOrder = restore.order;
          pinSaved = restore.pin;
          restore.filters.forEach(choose);
        }
        filter();
        window.scrollTo({ top: restore.y, behavior: "instant" });
      } else filter();
    }

    function related32(i) {
      if (i === 0) return [123, 124, 103];
      if (i === 71) return [149, 118, 147];
      if (i === 34 || i === 35) return [110, 118, 119];
      if (
        [7, 8, 9, 10, 27, 46, 47, 48, 49, 50, 51, 62, 63, 64, 65, 66].includes(
          i
        )
      )
        return [101, 106, 137];
      if (
        [
          11, 20, 22, 23, 45, 56, 57, 68, 70, 72, 73, 74, 75, 76, 77, 78, 79,
          80,
        ].includes(i)
      )
        return [146, 147, 148];
      if (plants[i].dry) return [125, 127, 135];
      if (i >= 92) return [121, 141, 102];
      if ([31, 36, 60, 69].includes(i)) return [117, 107, 116];
      return [100, 102, 103];
    }
    function answerSummary32(a, qs) {
      const tips = new Set(),
        unknown = [];
      a.forEach((v, j) => {
        if (v === 3) unknown.push(qs[j][0].replace(/^\d+\.\s*/, ""));
        else tips.add(qs[j][v]);
      });
      return (
        [...tips].map((t) => "<p>" + esc(t) + "</p>").join("") +
        (unknown.length
          ? '<div class="todo32"><b>다음에 살펴볼 질문</b>' +
            unknown.map((t) => "<p>" + esc(t) + "</p>").join("") +
            "</div>"
          : "")
      );
    }
    function check(i, a) {
      let qs = questions[entries[i].key],
        n = a.length;
      show(
        nameAt(i),
        n < 3
          ? `<section class="qa29"><b>자가 점검 · ${
              n + 1
            } / 3</b><progress max="3" value="${n + 1}"></progress><h2>${qs[
              n
            ][0].replace(/^\d+\.\s*/, "")}</h2><div>${[
              "예",
              "아니요",
              "모르겠어요",
            ]
              .map(
                (t, j) =>
                  '<button onclick="check(' +
                  i +
                  ",[" +
                  [...a, j + 1] +
                  '])"><span aria-hidden="true">' +
                  ["✓", "×", "?"][j] +
                  "</span>" +
                  t +
                  "</button>"
              )
              .join("")}</div>${
              n
                ? '<button onclick="check(' +
                  i +
                  ",[" +
                  a.slice(0, -1) +
                  '])">‹ 이전 질문</button>'
                : ""
            }</section>`
          : '<section class="done30"><b>자가 점검 결과</b>' +
              answerSummary32(a, qs) +
              '<small>이 결과는 관찰을 돕기 위한 안내예요. 같은 증상도 원인이 다를 수 있어요.</small><div class="actions30"><button onclick="photo()"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>현재 모습 기록하기</button><button onclick="browse(2)">다른 증상 확인</button></div></section>'
      );
    }
    const quizSteps = [
      [
        "채광",
        "화분을 놓을 곳에 햇빛이 얼마나 드나요?",
        "가장 밝은 시간에 잎에 닿는 빛을 떠올려 보세요.",
        [
          "직사광선이 오래 드는 창가",
          "아침 햇빛만 닿는 창가",
          "커튼을 통과한 밝은 간접광",
          "직사광선 없이 은은한 반그늘",
        ],
      ],
      [
        "놓을 곳",
        "어디에 두고 싶으세요?",
        "공간에 따라 화분의 크기와 관리하기 편한 식물이 달라요.",
        ["거실 바닥", "침실 선반", "실내 베란다", "사무실 책상"],
      ],
      [
        "물 관리",
        "흙이 말랐는지 얼마나 자주 확인할 수 있나요?",
        "평소 화분을 살펴볼 수 있는 간격을 골라 주세요.",
        ["거의 매일", "며칠에 한 번", "가끔만 확인할 수 있어요"],
      ],
      [
        "경험",
        "식물을 얼마나 키워 보셨나요?",
        "지금까지 해 본 관리에 가장 가까운 답을 골라주세요.",
        ["처음 키워요", "몇 가지 키워 봤어요", "분갈이와 번식도 익숙해요"],
      ],
      [
      '반려동물',
      '함께 지내는 반려동물이 있나요?',
      '선택한 반려동물에게 비독성으로 확인된 식물만 추천해요. 식물별 판단 근거는 도감에서 확인할 수 있어요.',
  [
    '없어요',
    '강아지',
    '고양이',
    '강아지와 고양이 모두',
    '그 외 동물'
  ]
],
      [
        "크기",
        "어느 정도 크기의 식물을 원하세요?",
        "실내 화분으로 키울 때의 대략적인 모습이에요. 품종과 성장 단계에 따라 달라져요.",
        [
          "작은 탁상용",
          "선반에 둘 중간 크기",
          "바닥에 둘 대형",
          "크기는 상관없어요",
        ],
      ],
      [
        "취향",
        "무엇을 가장 기대하시나요?",
        "가장 마음이 가는 한 가지를 골라주세요.",
        [
          "잎과 수형으로 꾸미기",
          "꽃 감상",
          "열매 키우기",
          "향기로운 허브",
          "다육식물 키우기",
          "골고루 추천받기",
        ],
      ],
      [
        "관리 난이도",
        "어떤 관리 방식이 편하세요?",
        "물 주기 외에 가지치기나 습도 관리도 할 수 있을지 생각해 보세요.",
        [
          "최대한 손이 적게 가면 좋겠어요",
          "기본적인 관리는 할 수 있어요",
          "세심한 관리도 즐겨요",
        ],
      ],
    ];
    // ========================================
// 반려동물 독성 정보
// v33/data/pets.json 연동
// ========================================

const petData = window.rplData.pets || {};

const animalLabels = [
  "",
  "강아지",
  "고양이",
  "강아지와 고양이"
];

// 반려동물별 추천 가능 여부
function petOK(id, pet) {

  // 반려동물을 키우지 않는 경우
  if (pet === 0) return true;

  const row = petData[id];

  // 데이터가 없거나 추천 대상이 아닌 경우
  if (
    !row ||
    row.recommend !== true ||
    row.basis === "속 단위"
  ) {
    return false;
  }

  // 강아지
  if (pet === 1) {
    return row.dog === "N";
  }

  // 고양이
  if (pet === 2) {
    return row.cat === "N";
  }

  // 강아지와 고양이 모두
  if (pet === 3) {
    return (
      row.dog === "N" &&
      row.cat === "N"
    );
  }

  // 기타 반려동물
  return false;
}

// 출처 링크 생성
function petLinks(id) {

  const urls = petData[id]?.urls || [];

  if (!Array.isArray(urls)) {
    return "";
  }

  return urls.map(raw => {

    try {

      const url = new URL(raw);

      if (url.protocol !== "https:") {
        return "";
      }

      const names = {
        "www.aspca.org": "ASPCA",
        "plants.ces.ncsu.edu": "NC 주립대",
        "www.cats.org.uk": "Cats Protection",
        "www.rhs.org.uk": "영국 왕립원예학회",
        "hgic.clemson.edu": "클렘슨대",
        "www.petpoisonhelpline.com":
          "Pet Poison Helpline"
      };

      const label =
        names[url.hostname] || url.hostname;

      const suffix =
        url.pathname.includes("/news/")
          ? " 안내 글"
          : "";

      return (
        '<a target="_blank" ' +
        'rel="noopener noreferrer" href="' +
        esc(url.href) +
        '">' +
        esc(label + suffix) +
        " ↗</a>"
      );

    } catch {

      return "";

    }

  }).filter(Boolean).join(" · ");
}

// 식물 상세페이지 반려동물 정보
function petCard(p) {

  const row = petData[p.id];

  if (!row) {

    return `
      <section class="petCard">
        <h2>반려동물 독성</h2>
        <p>
          독성 정보를 불러오지 못했어요.
          확인 전에는 반려동물이 먹지 못하게 해 주세요.
        </p>
      </section>
    `;

  }

  const labels = {
    N: "비독성",
    T: "독성 있음",
    U: "정보 부족",
    X: "먹으면 배탈 가능",
    C: "섭취 주의"
  };

  // 강아지와 고양이 각각 표시
  const pair = [
    row.dog,
    row.cat
  ].map((value, index) => {

    const code =
      Object.prototype.hasOwnProperty.call(
        labels,
        value
      )
        ? value
        : "U";

    const cssCode =
      code === "C" ? "X" : code;

    return `
      <div class="pet${cssCode}">
        ${index === 0 ? "강아지" : "고양이"}
        <strong>${labels[code]}</strong>
      </div>
    `;

  }).join("");

  // 등급별 기본 안내 문구
  const general = {

    N:
      "비독성으로 분류된 식물이에요. 다만 잎을 많이 먹으면 배탈이 날 수 있으니 식물을 자주 씹는 반려동물이라면 손이 닿지 않는 곳에 두세요.",

    T:
      "섭취하면 중독 증상이 나타날 수 있어요. 반려동물이 닿지 않는 곳에 두세요.",

    U:
      "현재 확인한 자료만으로는 반려동물에게 안전한지 판단하기 어려워요. 먹지 못하도록 관리해 주세요.",

    C:
      "식물의 특정 부위나 성분이 반려동물에게 해로울 수 있어요. 먹지 못하도록 관리해 주세요.",

    X:
      "잎을 먹으면 구토나 설사가 생길 수 있어요. 식물을 자주 씹는다면 닿지 않는 곳에 두세요."

  };

  // 식물별 별도 안내가 있으면 우선 적용
  const note =
    row.note ||
    (
      row.dog === row.cat
        ? general[row.dog] || general.U
        : "강아지와 고양이의 안내가 달라요. 함께 지내는 반려동물의 정보를 확인해 주세요."
    );

  const sources = petLinks(p.id);

  return `
    <section class="petCard">

      <h2>반려동물 독성</h2>

      <div class="petPair">
        ${pair}
      </div>

      <p>${esc(note)}</p>

      ${
        row.basis === "속 단위"
          ? `
            <p>
              같은 속에 속하는 식물에 대한 자료예요.
              개별 종이나 품종에 따라 차이가 있을 수 있어요.
            </p>
          `
          : ""
      }

      <details>

        <summary>판단 근거와 출처</summary>

        <p>
          도감 학명 · ${esc(p.latin)}
        </p>

        <p>
          ${esc(row.basis || "추가 확인 필요")}
          ${
            row.sourceName
              ? " · " + esc(row.sourceName)
              : ""
          }
        </p>

        ${
          row.reviewed
            ? `
              <p>
                자료 확인일 · ${esc(row.reviewed)}
              </p>
            `
            : ""
        }

        ${
          sources
            ? `
              <p>
                참고 자료 · ${sources}
              </p>
            `
            : ""
        }

        <p>
          독성 여부가 불분명하거나 위험한 식물을 먹었다면
          증상을 기다리지 말고 동물병원에 문의하세요.
        </p>

      </details>

    </section>
  `;

}
    function quizCTA() {
      return '<button class="quizCTA" onclick="quiz()"><span>우리 집에 맞는 식물은?</span><b>맞춤 추천 받기 ›</b></button>';
    }
    const smallKinds = new Set(
      "lucky fittonia pilea peperomia melon wrinkle hoyakerrii dischidia string violet kalanchoe echeveria haworthia pearl donkey basil mint thyme oregano parsley balm".split(
        " "
      )
    );
    const largeKinds = new Set(
      "monstera rubber areca kentia lady bird whitebird traveller bengal lyrata benjamin schefflera pachira olive eucalyptus lemon coffee aralia corn margin yucca nolina croton dieff selloum alocasia agave".split(
        " "
      )
    );
    let answers = [],
      qstep = 0;
    function quiz() {
      go("quiz");
    }
    function quizStart() {
      answers = [];
      qstep = 0;
      quizDraw();
    }
    function quizDraw() {
      if (qstep === 8) return quizResults();
      const [label, title, help, options] = quizSteps[qstep];
      show(
        "우리 집에 맞는 식물 추천",
        `<div class="qPanel ask31"><div class="qHead"><b>${label}</b><span>${
          qstep + 1
        } / 8</span></div><progress max="8" value="${
          qstep + 1
        }" aria-label="질문 진행 단계"></progress><h2 tabindex="-1">${title}</h2><p>${help}</p><div class="qOptions">${options
          .map(
            (o, i) =>
              `<button aria-pressed="${
                answers[qstep] === i
              }" onclick="quizPick(${i})">${o}<span aria-hidden="true">›</span></button>`
          )
          .join("")}</div><div class="qFoot">${
          qstep
            ? '<button onclick="qstep--;quizDraw()">← 이전 질문</button>'
            : "<small>식물 도감 100종에서 찾아드려요</small>"
        }${
          answers.length === 8
            ? '<button onclick="qstep=8;quizDraw()">추천 결과로 돌아가기</button>'
            : ""
        }</div></div>`
      );
      $("body").querySelector("h2").focus({ preventScroll: true });
    }
    function quizPick(n) {
      const editing = answers.length === 8;
      answers[qstep] = n;
      qstep = editing ? 8 : qstep + 1;
      quizDraw();
    }
    // ========================================
// 맞춤 식물 추천 알고리즘
// ========================================

function rankPlants(a) {

  const [
    light,
    place,
    water,
    exp,
    pet,
    size,
    goal,
    effort
  ] = a;

  const group = [
    "관엽식물",
    "꽃식물",
    "과실수",
    "허브",
    "다육식물"
  ][goal];

  const out = [];

  plants.forEach((p, i) => {

    // 1. 반려동물 조건 우선 필터링
    if (!petOK(p.id, pet)) {
      return;
    }

    // 2. 채광 조건
    const sun =
      /풍부|점진적|직사광이 충분/.test(
        p.light
      );

    const morning =
      p.light.includes("아침 햇빛");

    const lightMatch = [
      sun,
      !sun,
      !sun && !morning,
      !!p.shade
    ][light];

    if (!lightMatch) {
      return;
    }

    // 3. 식물 크기
    const scale =
      smallKinds.has(p.id)
        ? 0
        : largeKinds.has(p.id)
          ? 2
          : 1;

    // 4. 관리 난이도
    const level = [
      "쉬움",
      "보통",
      "세심한 관리"
    ].indexOf(p.level);

    // 희망 크기와 일치하지 않는 경우
    if (size < 3 && size !== scale) {
      return;
    }

    // 좁은 공간에 대형 식물 제외
    if (
      (place === 1 || place === 3) &&
      scale === 2
    ) {
      return;
    }

    // 관리 난이도 조건
    if (
      level < 0 ||
      level > effort ||
      (!exp && level === 2)
    ) {
      return;
    }

    // 물 주기를 자주 잊는 경우
    if (water === 2 && !p.dry) {
      return;
    }

    let score = 0;

    const reasons = [];
    const notes = [];

    // 희망 크기 추천 이유
    if (size < 3) {

      reasons.push([
        "탁상용으로 기르기 좋은 소형이에요.",
        "원하신 중형 식물이에요.",
        "원하신 대형 식물이에요."
      ][scale]);

    }

    // 관리 난이도
    if (level === 0) {

      reasons.push(
        "관리가 쉬워 처음 키우기에도 좋아요."
      );

    }

    if (level > exp) {

      notes.push(
        "처음 키운다면 흙 상태를 자주 살펴보세요."
      );

    }

    // 선호 식물 유형
    if (
      group &&
      groupFor(group).ids.has(p.id)
    ) {

      score += 20;

      reasons.unshift(
        "선호하신 " + group + "에 속해요."
      );

    } else if (group) {

      notes.push(
        group + " 외에 고려해 볼 수 있는 식물이에요."
      );

    }

    // 배치 공간 적합도
    if ([
      scale === 2,
      scale === 1,
      sun || morning,
      scale === 0
    ][place]) {

      score += 8;

    }

    // 식물 관리 경험
    if (level <= exp) {
      score += 10;
    }

    // 물 주기 습관
    if (water === 1 && p.dry) {
      score += 5;
    }

    // 아침 햇빛
    if (light === 1 && !morning) {

      notes.push(
        "아침 직사광선은 커튼으로 걸러 주세요."
      );

    }

    if (light === 1 && morning) {
      score += 6;
    }

    // 반려동물별 추천 이유
    if (pet === 1) {

      reasons.push(
        "강아지에게 비독성으로 확인된 식물이에요."
      );

    }

    if (pet === 2) {

      reasons.push(
        "고양이에게 비독성으로 확인된 식물이에요."
      );

    }

    if (pet === 3) {

      reasons.push(
        "강아지와 고양이 모두에게 비독성으로 확인된 식물이에요."
      );

    }

    if (!reasons.length) {

      reasons.push(
        "선택한 채광과 관리 난이도에 맞아요."
      );

    }

    out.push({
      p,
      i,
      scale,
      score,
      reasons,
      notes
    });

  });

  // 점수 높은 순으로 정렬
  return out.sort((a, b) =>

    b.score - a.score ||

    a.notes.length - b.notes.length ||

    a.i - b.i

  );

}

// ========================================
// 맞춤 식물 추천 결과 화면
// ========================================

function quizResults() {

  const all = rankPlants(answers);

  const best = all.slice(0, 3);

  const pet = answers[4];

  const petLoadError =
    pet > 0 &&
    pet < 4 &&
    !Object.keys(petData).length;

  let hint = "";

  if (petLoadError) {

    hint =
      "반려동물 정보를 불러오지 못해 추천을 잠시 멈췄어요. 새로고침 후 다시 시도해 주세요.";

  } else if (pet === 4) {

    hint =
      "현재는 강아지와 고양이에 대한 정보만 제공해요. 다른 동물의 안전성은 별도로 확인해 주세요.";

  } else if (best.length) {

    hint =
      "조건에 맞는 식물 " +
      all.length +
      "종 중 " +
      best.length +
      "종을 추천해요.";

  } else {

    hint =
      "조건을 모두 만족하는 식물이 없어요. 희망 크기나 관리 난이도를 조정해 보세요.";

  }

  // 기존 답변 확인 및 수정
  const summary = quizSteps.map(

    ([key, , , opts], j) => `

      <button onclick="qstep=${j};quizDraw()">

        <b>${esc(key)}</b>

        <span>
          ${esc(opts[answers[j]])} ›
        </span>

      </button>

    `

  ).join("");

    // ========================================
// 맞춤 추천 결과 없음 전용 화면
// ========================================

if (best.length === 0) {

  const isOtherPet = pet === 4;

  const hasPet =
    pet === 1 ||
    pet === 2 ||
    pet === 3;

  // 결과 상태별 화면 구성
  let emptyTitle = "조건에 맞는 식물이 없어요";

  let emptyBadge = "추천 결과 0종";

  // ========================================
// 맞춤 추천 결과 없음
// 조건별 실제 추천 가능 종수 계산
// ========================================

const changes = [];

// 기타 반려동물 또는 데이터 오류가 아닌 경우
if (!isOtherPet && !petLoadError) {

  // [질문 번호, 변경할 답변 번호]
  //
  // 1 = 놓을 곳
  // 2 = 물 관리
  // 5 = 희망 크기
  // 7 = 관리 난이도
  //
  // 반려동물 조건(4)은 변경하지 않음

  const trials = [

    // 크기 제한 해제
    [5, 3],

    // 관리 난이도 확대
    [7, 1],
    [7, 2],

    // 물 관리 빈도 변경
    [2, 1],

    // 놓을 곳 변경
    [1, 0],
    [1, 1],
    [1, 2],
    [1, 3]

  ];

  for (const [step, value] of trials) {

    // 현재 답변과 동일하면 제외
    if (answers[step] === value) {
      continue;
    }

    // 관리 난이도는 기존보다
    // 관리 범위를 넓힐 때만 제안
    if (
      step === 7 &&
      value <= answers[7]
    ) {
      continue;
    }

    // 물 관리 변경은 가끔만 관리할 수
    // 있다고 답한 사용자에게만 제안
    if (
      step === 2 &&
      answers[2] !== 2
    ) {
      continue;
    }

    // 동일 질문에 대한 중복 제안 방지
    if (
      changes.some(
        change => change.step === step
      )
    ) {
      continue;
    }

    // 기존 답변 복사
    const next = answers.slice();

    // 한 가지 조건만 변경
    next[step] = value;

    // 실제 추천 알고리즘으로 재계산
    const count = rankPlants(next).length;

    // 실제 추천 후보가 증가하는 경우만 표시
    if (count > all.length) {

      changes.push({

        step,
        value,
        count

      });

    }

  }

}

// ========================================
// 결과 없음 화면 문구
// ========================================

let emptyDescription = changes.length

  ? "한 가지 조건만 바꿔도 추천받을 수 있어요."

  : "한 가지 조건만 바꿔서는 추천할 식물을 찾기 어려워요.";

let guideTitle = changes.length

  ? "어떤 조건을 바꿔볼까요?"

  : "내 답변을 확인해 주세요";

let guideText = changes.length

  ? "각 버튼을 누르면 해당 답변만 변경돼요. 전체 후보 중 최대 3종을 보여드려요."

  : "아래에서 실제 환경에 맞게 답변을 다시 선택해 주세요.";

// ========================================
// 조건 변경 버튼 생성
// ========================================

const quick = changes.map(

  ({ step, value, count }) =>

    `
      <button

        type="button"

        class="qSwap"

        onclick="qstep=${step};quizPick(${value})"

        aria-label="${esc(quizSteps[step][0])} 조건을 ${esc(quizSteps[step][3][value])}로 변경하면 후보 ${count}종"

      >

        <span>

          <small>
            ${esc(quizSteps[step][0])}
          </small>

          ${esc(quizSteps[step][3][value])}

        </span>

        <b>
          후보 ${count}종 ›
        </

좋습니다. **앞서 수정하기로 했던 기능까지 모두 포함해서 이번에 한 번에 적용**하겠습니다.

이전 코드는 따로 적용하지 않으셔도 됩니다. 현재 배포된 v33 버전을 기준으로 아래 작업만 진행하세요.

# 1. 이번 개선사항

## ① 식물도감 필터 개선

기존 디자인을 유지하면서 강아지와 고양이 얼굴을 직접 그린 SVG 라인 아이콘을 추가합니다.

| 전체 | 초보자 추천 | 반그늘 |
|---|---|---|
| 물 주기 가끔 | 🐶 강아지와 함께 | 🐱 고양이와 함께 |

※ 실제 코드에서는 이모지 대신 단색 라인 아이콘이 적용됩니다.

- PC에서는 기존 가로형 필터 유지
- 모바일에서는 3열 2행으로 균일하게 배치
- 선택 시 아이콘과 글자가 함께 흰색으로 변경
- 기존 조건과 중복 선택 가능
- 전체 선택 시 모든 조건 초기화

## ② 반려동물 선택 시 안내 문구

선택한 필터에 따라서만 안내 영역이 나타납니다.

| 선택 조건 | 안내 문구 |
|---|---|
| 미선택 | 안내 영역 미노출 |
| 강아지와 함께 | 강아지에게 비독성으로 확인된 추천 대상만 보여드려요. |
| 고양이와 함께 | 고양이에게 비독성으로 확인된 추천 대상만 보여드려요. |
| 두 가지 모두 | 강아지와 고양이 모두에게 비독성으로 확인된 추천 대상만 보여드려요. |

## ③ 맞춤 추천 결과 없음 화면 개선

- 반복되는 안내 문구 제거
- 조건 변경 시 예상 추천 후보 수 계산
- 실제 결과가 증가하는 조건만 노출
- 클릭 한 번으로 조건 변경 및 재추천
- 다른 7개 답변 유지
- 반려동물 안전 조건 유지

예상 화면은 다음과 같습니다.

> ### 조건에 맞는 식물이 없어요
>
> **추천 결과 0종**
>
> 한 가지 조건만 바꿔도 추천받을 수 있어요.
>
> **어떤 조건을 바꿔볼까요?**
>
> 각 버튼을 누르면 해당 답변만 변경돼요. 전체 후보 중 최대 3종을 보여드려요.
>
> | 변경 조건 | 예상 결과 |
> |---|---:|
> | 크기 · 크기는 상관없어요 | **후보 7종 ›** |
> | 관리 난이도 · 기본적인 관리는 할 수 있어요 | **후보 3종 ›** |
> | 놓을 곳 · 거실 바닥 | **후보 5종 ›** |

종수는 예시이며 실제 사용자 답변에 따라 계산됩니다.

---

# 2. GitHub 수정 파일

이번에도 **기존 파일 2개만 수정**합니다.

| 파일 | 작업 |
|---|---|
| `v33/css/site.css` | CSS 추가 |
| `v33/js/screens.js` | 필터 및 추천 기능 수정 |
| `v33/css/mobile.css` | 수정 없음 |
| `v33/data/pets.json` | 수정 없음 |
| `v33/js/app.js` | 수정 없음 |
| GitHub Actions | 수정 없음 |

신규 파일 생성이나 기존 파일 삭제도 필요 없습니다.

---

# STEP 1. site.css 수정

**[GitHub site.css 바로가기](https://github.com/roomplantlab/roomplantlab-web/blob/main/v33/css/site.css)**

우측 상단 연필 아이콘을 클릭한 후 **파일 맨 마지막 줄에 아래 코드 전체를 추가**하세요.

기존 코드는 삭제하지 않습니다.

```css
/* ========================================
   식물도감 반려동물 필터
======================================== */

#screen #choice button span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

#screen #choice svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: inherit;
  vertical-align: middle;
}

/* 반려동물 필터 선택 안내 */

#screen #petHint:empty {
  display: none;
}

#screen #petHint:not(:empty) {
  display: block;

  margin: 8px 0 12px;
  padding: 10px 14px;

  background: #eff6ff;
  border-radius: 10px;

  color: #234e89;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.55;
  letter-spacing: -0.025em;

  word-break: keep-all;
}

/* PC 마우스 환경 */

@media (hover: hover) and (pointer: fine) {

  #screen #choice button:hover span {
    background: #e8f3ff;
    color: #1b64da;
  }

  #screen #choice button[aria-pressed="true"]:hover span {
    background: #175fcb;
    color: #ffffff;
  }

}

/* 터치 기기의 호버 잔상 방지 */

@media (hover: none) {

  #screen #choice button[aria-pressed="false"]:hover span {
    background: #f2f4f7;
    color: #47566a;
  }

  #screen #choice button[aria-pressed="true"] span {
    background: #175fcb;
    color: #ffffff;
  }

}

/* 모바일 필터 3열 2행 */

@media (max-width: 520px) {

  #screen #choice {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px 4px;
    margin-top: 12px;
  }

  #screen #choice button {
    width: 100%;
    min-width: 0;
    min-height: 44px;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: 0;
  }

  #screen #choice button span {
    width: 100%;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    padding: 8px 2px;

    gap: 2px;

    font-size: 12px;
    font-weight: 600;
    letter-spacing: -0.035em;

    white-space: nowrap;
  }

  #screen #choice svg {
    width: 15px;
    height: 15px;
  }

  #screen #petHint:not(:empty) {
    margin-top: 8px;
    margin-bottom: 12px;

    padding: 11px 13px;

    font-size: 13px;
    line-height: 1.55;
  }

}

/* ========================================
   맞춤 추천 조건 변경 버튼
======================================== */

.quizEmpty .qSwap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  width: 100%;
  min-height: 68px;

  margin-top: 10px;
  padding: 13px 15px;

  background: #ffffff;
  border: 1px solid #cddff9;
  border-radius: 12px;

  color: #191f28;
  text-align: left;

  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;

  cursor: pointer;
  word-break: keep-all;

  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    transform 0.12s ease;
}

.quizEmpty .qSwap:first-of-type {
  margin-top: 16px;
}

.quizEmpty .qSwap span {
  flex: 1;
  min-width: 0;

  color: #191f28;
  text-align: left;
  line-height: 1.5;
}

.quizEmpty .qSwap small {
  display: block;
  margin-bottom: 4px;

  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;

  color: #52647d;
}

.quizEmpty .qSwap b {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;
  white-space: nowrap;

  font-size: 14px;
  font-weight: 700;

  color: #1b64da;
}

.quizEmpty .qSwap:focus-visible {
  outline: 3px solid #8ac0ff;
  outline-offset: 3px;
}

/* PC 마우스 환경 */

@media (hover: hover) and (pointer: fine) {

  .quizEmpty .qSwap:hover {
    background: #f8fbff;
    border-color: #3182f6;
  }

  .quizEmpty .qSwap:hover b {
    color: #1254c1;
  }

}

/* 모바일 터치 */

.quizEmpty .qSwap:active {
  background: #e8f3ff;
  transform: scale(0.985);
}

/* 모바일 크기 최적화 */

@media (max-width: 720px) {

  .quizEmpty .qSwap {
    min-height: 64px;
    padding: 12px 14px;
    gap: 10px;
    border-radius: 12px;
    font-size: 14px;
  }

  .quizEmpty .qSwap small {
    font-size: 12px;
    margin-bottom: 3px;
  }

  .quizEmpty .qSwap b {
    font-size: 13px;
  }

}

/* 작은 모바일 화면 */

@media (max-width: 360px) {

  .quizEmpty .qSwap {
    padding: 12px;
    gap: 8px;
  }

  .quizEmpty .qSwap b {
    font-size: 12px;
  }

}

/* 모션 감소 설정 */

@media (prefers-reduced-motion: reduce) {

  .quizEmpty .qSwap {
    transition: none;
  }

  .quizEmpty .qSwap:active {
    transform: none;
  }

}

  // 기타 반려동물
  if (isOtherPet) {

    emptyTitle =
      "아직 추천하기 어려워요";

    emptyBadge =
      "반려동물 정보 안내";

    emptyDescription =
      "현재는 강아지와 고양이에 대한 독성 정보만 제공하고 있어요.";

    guideTitle =
      "다른 반려동물과 함께 지내시나요?";

    guideText =
      "반려동물의 종류에 따라 식물에 대한 반응이 다를 수 있어요. 식물을 들이기 전 해당 동물을 진료하는 수의사에게 안전성을 확인해 주세요.";

  }

  // 반려동물 데이터 로딩 실패
  if (petLoadError) {

    emptyTitle =
      "추천 정보를 불러오지 못했어요";

    emptyBadge =
      "일시적인 오류";

    emptyDescription =
      "반려동물의 안전 정보를 확인할 수 없어 추천을 잠시 멈췄어요.";

    guideTitle =
      "잠시 후 다시 시도해 주세요";

    guideText =
      "네트워크 연결 상태를 확인한 뒤 페이지를 새로고침해 주세요.";

  }

  // 검색 결과 없음 아이콘
  const emptyIcon = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="7.5"/>
      <path d="m16 16 5 5"/>
      <path d="M8 10.5h5"/>
    </svg>
  `;

  // 안내 아이콘
  const infoIcon = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 11v5"/>
      <path d="M12 7h.01"/>
    </svg>
  `;

  // 다시 시작 아이콘
  const restartIcon = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/>
      <path d="M3 3v5h5"/>
    </svg>
  `;

  // 반려동물 조건을 유지하도록 안내
  const safetyNote =
    hasPet && !petLoadError
      ? `
        <p class="emptyPetNote">
          반려동물의 안전을 위해
          ${esc(animalLabels[pet])}에게
          비독성으로 확인된 식물만 추천하고 있어요.
        </p>
      `
      : "";

  // 결과 없음 화면 출력
  show(

    emptyTitle,

    `
      <div class="qPanel quizEmpty">

        <div class="emptyStatus" role="status">

          ${
            isOtherPet || petLoadError
              ? infoIcon
              : emptyIcon
          }

          ${esc(emptyBadge)}

        </div>

        <p class="emptyDescription">
          ${esc(emptyDescription)}
        </p>

        <div class="emptyGuide">

          <div class="emptyGuideTitle">

            ${infoIcon}

            ${esc(guideTitle)}

          </div>

          <p>
            ${guideText}
          </p>
          ${quick}
          ${safetyNote}

        </div>

        <details class="qEdit" open>

          <summary>
            내 답변 확인 및 수정
          </summary>

          <div class="edit31">
            ${summary}
          </div>

        </details>

        <div class="emptyActions">

          ${
            petLoadError
              ? `
                <button
                  type="button"
                  class="emptyRetry"
                  onclick="location.reload()"
                >
                  새로고침
                </button>
              `
              : ""
          }

          <button
            type="button"
            class="emptyRestart"
            onclick="quizStart()"
          >

            ${restartIcon}

            처음부터 다시 하기

          </button>

        </div>

      </div>
    `

  );

  // 결과 제목으로 포커스 이동
  const resultTitle =
    document.getElementById("title");

  if (resultTitle) {

    resultTitle.setAttribute(
      "tabindex",
      "-1"
    );

    resultTitle.focus({
      preventScroll: true
    });

  }

  return;

}
    
  // 추천 식물 카드 생성
    
  const cards = best.map(

    ({
      p,
      i,
      scale,
      reasons,
      notes
    }, j) => `

      <article class="qResult">

        <button
          class="qPlant"
          onclick="view(${i})"
        >

          <img
            src="${img(i)}"
            alt="${esc(p.name)}"
            loading="lazy"
            decoding="async"
          >

          <span>

            <small>
              추천 ${j + 1} ·
              ${["소형", "중형", "대형"][scale]}
              · ${esc(p.level)}
            </small>

            <strong>
              ${esc(p.name)}
            </strong>

            <em>식물 도감 보기 ›</em>

          </span>

        </button>

        <h3>추천 이유</h3>

        <p>
          ${reasons.map(esc).join(" ")}
        </p>

        <div class="qCare">

          <div>
            <b>햇빛</b>
            <span>${esc(p.light)}</span>
          </div>

          <div>
            <b>물 주기</b>
            <span>${esc(p.water)}</span>
          </div>

        </div>

        <p class="tip31">

          <b>관리 팁</b>

          ${esc(p.tip)}

        </p>

        ${
          notes.length
            ? `
              <p class="qWarn">
                <b>확인할 점</b>
                ${notes.map(esc).join(" ")}
              </p>
            `
            : ""
        }

        ${
          pet > 0 && pet < 4
            ? `
              <details class="qEdit">

                <summary>
                  반려동물 정보 출처
                </summary>

                <p>
                  ${petLinks(p.id)}
                </p>

              </details>
            `
            : ""
        }

      </article>

    `

  ).join("");

  // 반려동물 안내
  const petNotice =
    pet > 0 &&
    pet < 4 &&
    !petLoadError

      ? `
        <div class="note">

          ${animalLabels[pet]}에게
          비독성으로 확인된 식물만 추천해요.
          안전성에 대한 근거가 부족하거나
          자료마다 안내가 다른 식물은 제외했어요.

        </div>
      `

      : "";

  // 최종 결과 출력
  show(

    best.length

      ? "우리 집에 추천하는 식물"

      : "조건을 다시 살펴볼까요?",

    `

      <div class="qPanel">

        <p>${esc(hint)}</p>

        ${petNotice}

        <details
          class="qEdit"
          ${best.length ? "" : "open"}
        >

          <summary>
            내 답변 확인 및 수정
          </summary>

          <div class="edit31">
            ${summary}
          </div>

        </details>

        ${cards}

        <div class="actions30">

          <button
            onclick="
              const box =
                document.querySelector('.qEdit');

              box.open = true;

              box.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
              });
            "
          >
            답변 수정하기
          </button>

          <button onclick="quizStart()">
            처음부터 다시 하기
          </button>

        </div>

      </div>

    `

  );

}
    function garden() {
      go("garden");
    }
    function gardenPage() {
      show(
        "오늘의 내 식물",
        '<aside class="betaNote"><b>베타 테스트 중</b><strong>내 식물 기록은 임시로 보관돼요</strong><p>새로고침하거나 탭을 닫으면 등록한 식물과 사진, 점검 기록이 사라져요. 간직할 사진은 기기에도 저장해 주세요.</p><small>파종일은 이 브라우저에 저장돼요. 사이트 데이터를 지우면 함께 삭제됩니다.</small></aside>' +
          ([...mine]
            .map(
              (i) =>
                '<div class="note">' +
                nameAt(i) +
                "<small>물 주기 기준 · " +
                (care[i]?.water || "상세 도감에서 확인하세요") +
                '</small><button class="soft wide" onclick="toggle(' +
                i +
                ')">' +
                (done.has(i) ? "✓ 점검 완료 · 취소" : "흙 상태 확인했어요") +
                "</button></div>"
            )
            .join("") ||
            '<section class="gardenDemo"><div><b>등록 후 미리보기</b><span>예시</span></div><p>식물을 등록하면 물 주기 기준을 보고 흙 상태를 점검할 수 있어요.</p><div class="note"><div class="sampleTitle">' +
              thumb(0) +
              "<div><strong>몬스테라</strong><small>물 주기 기준 · " +
              care[0].water +
              '</small></div></div><button class="soft wide" aria-pressed="false" onclick="this.textContent=this.getAttribute(&quot;aria-pressed&quot;)===&quot;true&quot;?&quot;흙 상태 확인했어요&quot;:&quot;✓ 점검 완료 · 취소&quot;;this.setAttribute(&quot;aria-pressed&quot;,this.getAttribute(&quot;aria-pressed&quot;)!==&quot;true&quot;)">흙 상태 확인했어요</button></div><small>버튼을 눌러 체험해 보세요. 예시는 기록에 남지 않아요.</small></section>') +
          (!mine.size ? quizCTA() : "") +
          seedStatus() +
          '<button class="primary wide" onclick="browse(1)">＋ 식물 등록</button><button class="soft wide" onclick="photo()">사진 기록</button>' +
          logs
            .map(
              (l, j) =>
                "<p>" +
                l.label +
                " · " +
                l.date +
                '</p><img class="photo" style="object-fit:contain" src="' +
                l.url +
                '" alt="기록 사진">' +
                (logs.find((x, k) => k > j && x.label === l.label)
                  ? '<button class="wide" onclick="compare(' +
                    j +
                    ')">이전 사진과 비교</button>'
                  : "")
            )
            .join("")
      );
    }
    function toggle(i) {
      if (done.has(i)) done.delete(i);
      else done.add(i);
      draw();
      garden();
    }
    function compare(j) {
      let l = logs[j],
        o = logs.find((x, k) => k > j && x.label === l.label);
      show(
        l.label + " 성장 비교",
        '<div style="display:flex;gap:5%">' +
          [o, l]
            .map(
              (x, k) =>
                '<div style="width:47%"><p>' +
                (k ? "이번" : "이전") +
                ' 기록</p><img alt="" class="photo" style="object-fit:contain" src="' +
                x.url +
                '"></div>'
            )
            .join("") +
          '</div><button class="wide" onclick="garden()">기록으로</button>'
      );
    }
    function photo() {
      go("photo");
    }
    function photoPage() {
      show(
        "사진으로 성장 기록",
        '<div class="recBox"><aside class="recWarn" role="note"><strong><span>베타</span>사진은 이 탭에만 임시 저장돼요</strong>새로고침하거나 탭을 닫으면 기록한 사진이 사라져요. 원본은 기기에 따로 보관해 주세요.</aside><label for="who" class="recTitle">어떤 식물의 사진인가요?</label><select class="field" id="who">' +
          [...mine]
            .map(nameAt)
            .map((t) => "<option>" + esc(t) + "</option>")
            .join("") +
          '<option value="이름 모르는 식물">이름 없이 기록하기</option></select>' +
          (mine.size
            ? ""
            : '<div class="recHint">내 식물에 등록하면 여기서 식물 이름을 선택할 수 있어요.</div>') +
          '<div class="recTitle">사진 추가</div><div class="recTip"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1961c4" stroke-width="1.8" stroke-linecap="round"><path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4"/><circle cx="12" cy="12" r="4"/></svg><div><b>잎부터 화분의 흙까지 한 화면에 담아 주세요.</b>줄기도 잘 보이게 찍어 주세요. 매번 같은 각도에서 찍으면 성장을 비교하기 쉬워요.</div></div><div class="recBtns"><input hidden type="file" accept="image/*" capture="environment" id="snap"><input hidden type="file" accept="image/*" id="album"><button class="primary wide" onclick="snap.click()">사진 촬영</button><button class="soft wide" onclick="album.click()">앨범에서 선택</button></div><div class="recHint">사진을 서버로 보내거나 AI로 분석하지 않아요.</div><div id="preview"></div>' +
          (logs.length
            ? ""
            : '<section class="gardenDemo" id="photoDemo"><div><b>사진 등록 후 미리보기</b><span>예시</span></div><p>저장한 사진은 내 식물에서 날짜별로 볼 수 있어요. 같은 식물의 사진이 두 장 이상이면 이전 사진과 비교할 수 있어요.</p><p><b>몬스테라</b> · ' +
              new Date().toLocaleDateString("ko") +
              '</p><img class="photo" style="object-fit:contain;max-height:230px" src="' +
              img(0) +
              '" alt="몬스테라 사진 기록 예시"><small>예시 사진은 내 기록에 저장되지 않아요.</small></section>') +
          '<button class="soft wide" onclick="garden()">내 식물에서 보기 →</button></div>'
      );
      for (let el of [snap, album])
        el.onchange = () => {
          let file = el.files[0];
          if (!file) return;
          let url = URL.createObjectURL(file);
          preview.innerHTML =
            '<img class="photo" style="object-fit:contain" alt="선택 사진" src="' +
            url +
            '"><button class="primary wide" id="keep" disabled>임시 기록 저장</button>';
          preview.firstChild.onload = () => {
            keep.disabled = false;
            $("photoDemo")?.remove();
          };
          preview.firstChild.onerror = () =>
            (preview.textContent =
              "사진을 열 수 없어요. JPG 또는 PNG로 다시 선택해 주세요.");
          keep.onclick = () => {
            logs.unshift({
              url,
              label: who.value,
              date: new Date().toLocaleDateString("ko"),
            });
            garden();
          };
        };
    }
    const esc = (v) =>
        String(v ?? "").replace(
          /[&<>"']/g,
          (x) => "&#" + x.charCodeAt(0) + ";"
        ),
      rose = plants.findIndex((x) => x.id === "rosemary"),
      img = (i) => (i < 8 ? pics[i] : photos[i - 8]),
      credit = (i) => {
        let a = credits[plants[i].id];
        return a
          ? '<details class="credit"><summary>사진 출처 및 이용 조건</summary><small>' +
              esc(a[0]) +
              " · " +
              '<a target="_blank" rel="noopener" href="' +
              a[1] +
              '">' +
              esc(a[2]) +
              '</a> · <a target="_blank" rel="noopener" href="' +
              a[4] +
              '">' +
              esc(a[3]) +
              "</a> · 크기 조정 및 WebP 변환 · 화면에 따라 일부 잘림</small></details>"
          : "";
      };
    let db = { videos: [], seed: null };
    try {
      db = JSON.parse(localStorage.getItem("preview32-lab")) || db;
    } catch {}
    function saveDB() {
      try {
        localStorage.setItem("preview32-lab", JSON.stringify(db));
      } catch {
        alert("저장 공간이 부족하거나 제한되어 현재 창에서만 반영됩니다.");
      }
      refresh();
    }
    function groupSources(el, index) {
      let slot = document.createElement("details");
      slot.className = "sources";
      let c = el.querySelector(".credit");
      if (index >= 0) {
        el.querySelectorAll(".credit").forEach((x) => x.remove());
      } else if (c) {
        let v = document.createElement("div");
        v.innerHTML =
          "<b>로즈마리 사진</b>" + c.querySelector("small").innerHTML;
        slot.append(v);
        c.remove();
      }
      for (let a of el.querySelectorAll("a[href]")) {
            // 맞춤 추천과 반려동물 독성 정보의 출처 유지
        if (a.closest('.qResult, .petCard')) continue;
        if (/youtube[.]com|youtu[.]be|instagram[.]com/.test(a.hostname)) {
          a.rel = "noopener noreferrer";
          continue;
        }
        if (index < 0) {
          let v = document.createElement("div");
          v.innerHTML = "<b>파종 및 발아 기준</b>";
          v.append(a);
          slot.append(v);
        } else a.remove();
      }
      if (index >= 0) {
        let stored = $("rd" + index)?.querySelector(".sources");
        if (stored) {
          const box = stored.cloneNode(true);
          const seen32 = new Set();
          for (const a of box.querySelectorAll("a[href]")) {
            if (
              seen32.has(a.href) &&
              !a.closest(".credit") &&
              a.parentElement.querySelectorAll("a").length === 1 &&
              !a.parentElement.textContent.includes("사진") &&
              a.parentElement.tagName === "DIV"
            )
              a.parentElement.remove();
            else seen32.add(a.href);
          }
          if (index === 54)
            box.insertAdjacentHTML(
              "beforeend",
              '<div><b>학명 확인</b><a href="https://powo.science.kew.org/taxon/678020-1">영국 왕립식물원 큐 · 수박페페 ↗</a></div>'
            );
          box.querySelector("summary").textContent = "참고 자료 및 저작권 안내";
          el.append(box);
        }
      }
      if (slot.childElementCount) {
        slot.insertAdjacentHTML(
          "afterbegin",
          "<summary>참고 자료 및 저작권 안내 (" +
            slot.childElementCount +
            ")</summary>"
        );
        el.append(slot);
      }
      el.querySelectorAll(".sources a").forEach((a) => {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      });
    }
    function show(t, h) {
      removeContents();
      $("title").textContent = t;
      document.title = t + " | roomplantlab 미리보기";
      $("body").innerHTML = h;
      document.querySelectorAll("#body .feeding").forEach((sec) => {
        const tip =
          sec.querySelector("small:nth-last-child(2)") ||
          sec.querySelector("p ~ small");
        const help = sec.querySelector(".fert-help");
        if (help && tip && tip.textContent.includes("사용 전"))
          help.querySelector("summary").after(tip);
        if (sec.textContent.includes("실내 식물용 수용성 비료"))
          sec.querySelector("small").textContent = "실내 화분 공통 기준";
      });
      groupSources(
        $("body"),
        entries.findIndex((e) => e.key === currentRoute.slice(1))
      );
      scrollTo(0, 0);
    }
    let currentRoute = location.hash,
      trail = [],
      fallbackPage = "home",
      restoring = null;
    const listMemory = new Map();
    let visit = 0,
      serial = 0;
    function rememberList() {
      if (currentRoute === "#quiz") {
        listMemory.set(visit, { answers: answers.slice(), qstep, y: scrollY });
        return;
      }
      if (!/^#list[012]/.test(currentRoute) || !$("find")) return;
      listMemory.set(visit, {
        query: $("find").value,
        tab: Number(
          document.querySelector("#uTabs [aria-pressed=true]")?.dataset.u || 0
        ),
        filters: Array.from(
          document.querySelectorAll("#choice button"),
          (b, i) => (b.getAttribute("aria-pressed") === "true" ? i : 0)
        ).filter(Boolean),
        order: catalogOrder,
        pin: pinSaved,
        y: scrollY,
      });
    }
    function go(path, q = "") {
      const next = "#" + path + (q ? "?" + encodeURIComponent(q) : "");
      if (next !== currentRoute) {
        rememberList();
        trail.push({ path: currentRoute, id: visit });
        visit = ++serial;
        currentRoute = next;
        try {
          history.pushState({ r: true, id: visit, stack: trail }, "", next);
        } catch {}
      }
      route();
    }
    function backPage() {
      if (trail.length && history.state?.id === visit) {
        history.back();
        return;
      }
      if (trail.length) {
        const prev = trail.pop();
        visit = prev.id;
        currentRoute = prev.path;
        restoring = listMemory.get(visit);
        route();
        return;
      }
      go(fallbackPage);
    }
    const menuGroups = [
      [
        "탐색",
        [
          ["home", "홈"],
          ["list1", "식물 도감"],
          ["seed", "씨앗 연구소"],
          ["list2", "증상 가이드"],
          ["films", "성장 연구소"],
          ["list3", "무료 전자책"],
        ],
      ],
      [
        "나의 식물",
        [
          ["garden", "내 식물"],
          ["saved", "저장한 식물"],
          ["photo", "사진 기록"],
        ],
      ],
      [
        "식물 찾기",
        [
          ["compare", "품종 찾기"],
          ["quiz", "우리 집 식물 추천"],
        ],
      ],
      ["종류별 도감", categories.map((c) => ["list1", c.label, c.label])],
    ];
    function openAllNav() {
      const box = $("allNav"),
        links = $("menuLinks");
      links.replaceChildren();
      for (const [title, items] of menuGroups) {
        const h = document.createElement("h3");
        h.textContent = title;
        links.append(h);
        const group = document.createElement("div");
        links.append(group);
        for (const [path, label, q] of items) {
          const btn = document.createElement("button");
          btn.textContent = label;
          if (
            path === (currentRoute.slice(1).split("?")[0] || "home") &&
            (!q || q === $("find")?.value)
          )
            btn.setAttribute("aria-current", "page");
          btn.onclick = () => {
            box.close();
            go(path, q || "");
          };
          group.append(btn);
        }
      }
      $("allToggle").setAttribute("aria-expanded", "true");
      box.showModal();
      box.scrollTop = 0;
    }
    $("allNav").onclose = () =>
      $("allToggle").setAttribute("aria-expanded", "false");
    $("allNav").onclick = (e) => {
      if (
        e.target === $("allNav") &&
        e.clientX < $("allNav").getBoundingClientRect().left
      )
        $("allNav").close();
    };
    addEventListener("resize", () => {
      if (innerWidth > 820) $("allNav").close();
    });
    function route() {
      $("allNav").close();
      removeContents();
      const remembered = restoring;
      restoring = null;
      let [path, q] = currentRoute.slice(1).split("?");
      path = path || "home";
      $("base").hidden = path !== "home";
      $("screen").hidden = path === "home";
      const entryIndex = entries.findIndex((e) => e.key === path);
      const sectionIndex =
        path === "home"
          ? 0
          : path.startsWith("seed")
          ? 2
          : path === "list2" || (entryIndex >= 100 && entryIndex < 150)
          ? 3
          : path === "list3" || (entryIndex >= 150 && entryIndex < 155)
          ? 5
          : entryIndex >= 155 || path.startsWith("film") || path === "studio"
          ? 4
          : ["list1", "compare", "hydra", "quiz", "saved"].includes(path) ||
            (entryIndex >= 0 && entryIndex < 100)
          ? 1
          : -1;
      function currentMenu(selector, n) {
        document.querySelectorAll(selector).forEach((button, index) => {
          button.classList.toggle("active", index === n);
          if (index === n) button.setAttribute("aria-current", "page");
          else button.removeAttribute("aria-current");
        });
      }
      fallbackPage =
        path === "photo"
          ? "garden"
          : path === "hydra"
          ? "compare"
          : path === "saved"
          ? "list1"
          : ["home", "list1", "seed", "list2", "films", "list3"][
              sectionIndex
            ] || "home";
      $("mobileBack").hidden = [
        "home",
        "list1",
        "list2",
        "list3",
        "seed",
        "films",
        "garden",
      ].includes(path);
      currentMenu("header nav button", sectionIndex);
      currentMenu(
        ".mobile button",
        ["garden", "photo"].includes(path)
          ? 4
          : [0, 1, 3, 2, -1, -1][sectionIndex]
      );
      if (path === "home") {
        $("body").innerHTML = "";
        refresh();
        document.title = "roomplantlab · 홈 미리보기";
        scrollTo(0, 0);
        return;
      }
      if (/^list[0-3]$/.test(path))
        return listPage(+path[4], decodeURIComponent(q || ""), remembered);
      if (path === "compare") return compareHub();
      if (path === "hydra") {
        show(
          "수국 종류 찾기",
          '<img class="hydPlant" alt="수국의 꽃과 잎" src="' +
            hydPic +
            '">' +
            traitPanel(100)
        );
        narrow(100);
        $("body").insertAdjacentHTML(
          "beforeend",
          '<details class="sources"><summary>참고 자료 및 저작권 안내 (3)</summary><div><b>식물 사진</b>kishimoto_toshio · <a href="https://commons.wikimedia.org/wiki/File:(Natural)_Hydrangea_macrophylla,_Oshima,_Shizuoka,_Japan_07.jpg" rel="noopener noreferrer" target="_blank">File:(Natural)_Hydrangea_macrophylla,_Oshima,_Shizuoka,_Japan_07.jpg ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0" rel="noopener noreferrer" target="_blank">CC BY 4.0 ↗</a><small>WebP 변환 및 크기 조정 · 목록에서 일부 잘림</small></div><div><b>외형 비교 · 식물 특징</b><a href="https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/hydrangeas/" target="_blank" rel="noopener noreferrer">gardeningsolutions.ifas.ufl.edu ↗</a></div><div><b>외형 비교 · 식물 특징</b><a href="https://www.extension.umd.edu/resource/pruning-hydrangeas" target="_blank" rel="noopener noreferrer">www.extension.umd.edu ↗</a></div></details>'
        );
        return;
      }
      if (path === "seed") return seeds(false);
      if (path === "seed-rosemary") return seeds(true);
      if (path === "garden") return gardenPage();
      if (path === "saved") return savedPage();
      if (path === "quiz") {
        if (remembered?.answers) {
          answers = remembered.answers;
          qstep = remembered.qstep;
          quizDraw();
          scrollTo(0, remembered.y);
          return;
        }
        return quizStart();
      }
      if (path === "photo") return photoPage();
      if (path === "studio") return studio();
      if (path === "films") return labPage();
      if (path.startsWith("film-")) return film(path.slice(5));
      let i = entries.findIndex((x) => x.key === path);
      if (i < 0) return home();
      if (i >= 100 && i < 150) {
        check(i, []);
        $("body").innerHTML += feed(null, i);
        return;
      }
      let n = nameAt(i);
      if (i >= 150 && i < 155) return chapter(i - 150);
      if (i >= 155) return labDetail(i);
      let p = plants[i],
        c = care[i];
      show(
        n,
        '<div class="duo"><div><img alt="' +
          esc(n) +
          '" src="' +
          img(i) +
          '">' +
          credit(i) +
          "</div><div><b>" +
          esc(p.latin) +
          "</b><p>" +
          esc(p.alias) +
          "</p><p>" +
          esc(p.tip) +
          '</p><button class="soft wide" onclick="like(' +
          i +
          ');route()">' +
          (likes.has(i) ? "♥ 저장 취소" : "♡ 관심 식물 저장") +
          '</button><button class="primary wide" onclick="mine.add(' +
          i +
          ');draw();garden()">내 식물에 등록</button></div></div><h2>관리 가이드</h2><div class="note careinfo"><p><b>빛</b><span>' +
          esc(p.light) +
          "</span></p><p><b>물 주기</b><span>" +
          esc(p.water) +
          "</span></p><p><b>난이도</b><span>" +
          esc(p.level) +
          "</span></p></div>" +
          (c
            ? c.care
                .map((x) => "<h3>" + x.title + "</h3><p>" + x.text + "</p>")
                .join("")
            : "") +
          p.feed +
          (types[i] ? traitPanel(i) : "") +
          (p.id === "olive" ? cultivarPanel() : "") +
          (pollCards[p.id] || "") +
          blossom(p.id) +
          (i === rose ? seedCard() : "") +
          feed(i) +
          "<h2>함께 살펴볼 증상</h2>" +
          related32(i).map(line).join("") +
          (i === 0
            ? "<h2>몬스테라 성장 기록</h2>" +
              [155, 156, 157, 158].map(line).join("")
            : "")
      );
      $("body")
        .querySelector(".careinfo")
        .insertAdjacentHTML("afterend", petCard(p));
      const plantTags = categories.filter((c) => c.ids.has(p.id));
      if (plantTags.length)
        $("body")
          .querySelector(".duo b")
          .insertAdjacentHTML(
            "afterend",
            '<div class="plantTags">' +
              plantTags
                .map(
                  (c) =>
                    `<button onclick="browse(1,'${c.label}')">#${c.label}</button>`
                )
                .join("") +
              "</div>"
          );
      const story = $("rd" + i)
        ?.querySelector(".harvest")
        ?.cloneNode(true);
      if (story) {
        story.querySelectorAll("a").forEach((a) => {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        });
        $("body")
          .querySelector(".tray,.poll")
          ?.insertAdjacentElement("beforebegin", story);
        if (!story.isConnected)
          $("body").querySelector(".feeding").after(story);
      }
      if (types[i]) narrow(i);
      if (p.id === "olive") pick("");
      addContents();
    }
    function view(i) {
      go(entries[i].key);
    }
    function seedCard() {
      return (
        '<button class="seedlink" onclick="go(\'seed-rosemary\')"><img alt="" src="' +
        img(rose) +
        '"><span><small>SEED LAB · 허브 편</small>지금 로즈마리를 심어도 될까요?</span><svg aria-hidden="true" class="lucide lucide-arrow-right"   xmlns="http://www.w3.org/2000/svg"   width="24"   height="24"   viewBox="0 0 24 24"   fill="none"   stroke="currentColor"   stroke-width="2"   stroke-linecap="round"   stroke-linejoin="round" >   <path d="M5 12h14" />   <path d="m12 5 7 7-7 7" /> </svg></button>' +
        credit(rose)
      );
    }
    function refresh() {
      draw();
      seedbanner.innerHTML = db.seed ? seedStatus() : seedCard();
      $("feed").innerHTML = feed();
      $("base")
        .querySelectorAll(".sources")
        .forEach((x) => x.remove());
      groupSources($("base"), -1);
    }
    function todayISO() {
      let t = new Date();
      return new Date(t - t.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
    }
    function seedStatus() {
      let s = db.seed;
      if (!s) return "";
      let day = Math.round(
        (Date.parse(todayISO()) - Date.parse(s.day)) / 86400000
      );
      return (
        '<div class="tray"><b>로즈마리 · 파종 D+' +
        day +
        "</b><h2>" +
        [
          "새싹을 기다리는 중",
          "첫 새싹이 나왔어요",
          "본잎이 자라고 있어요",
          "옮겨심기를 마쳤어요",
        ][s.stage] +
        "</h2><p>" +
        [
          day > 21
            ? "예상 기간이 지났어요. 온도, 복토 깊이와 수분을 점검하세요."
            : day >= 14
            ? "새싹이 보이는지 살펴보세요."
            : "예상 발아까지 " +
              (14 - day) +
              "~" +
              (21 - day) +
              "일 · 흙이 마르거나 흠뻑 젖지 않도록 확인하세요.",
          "새싹의 색과 줄기 길이를 관찰하세요.",
          "본잎 4장이 나왔는지 살펴보세요.",
          "옮긴 곳의 빛과 수분을 기록하세요.",
        ][s.stage] +
        "</p>" +
        (s.stage === 0 ? seedNext(day) : "") +
        '<div class="actions">' +
        (s.stage < 3
          ? '<button onclick="db.seed.stage++;saveDB();route()">' +
            ["새싹이 나왔어요", "본잎이 나왔어요", "옮겨심었어요"][s.stage] +
            "</button>"
          : "") +
        "<button onclick=\"go('seed-rosemary')\">관리법 보기</button><button onclick=\"if(confirm('파종 기록을 지울까요?')){db.seed=null;saveDB();route()}\">기록 초기화</button></div></div>"
      );
    }
    function seedMore(term, label) {
      const count = plants.filter((p) => groupFor(term).ids.has(p.id)).length;
      return `<button class="soft wide seedMore" onclick="browse(1,'${term}')">도감에서 ${label} ${count}종 전체 보기 →</button>`;
    }
    function seedFlowers() {
      const block = $("blinks").closest("section").cloneNode(true);
      const list = block.querySelector("#blinks");
      list.removeAttribute("id");
      return block.outerHTML;
    }
    function seedHerbs() {
      const picks = ["basil", "rosemary", "lavender", "balm"].map((id) =>
        plants.findIndex((p) => p.id === id)
      );
      return (
        '<section class="seedHerbs"><h2>허브 도감</h2>' +
        picks.map(line).join("") +
        seedMore("허브", "허브") +
        "</section>"
      );
    }
    function seeds(detail) {
      if (!detail)
        return show(
          "씨앗 연구소",
          '<div class="tray duo"><div><b>SEED LAB　01 · 로즈마리 편</b><h2>씨앗 한 알에서<br>첫 새싹이 나기까지</h2><p>우리 집 온도에 맞춰 파종을 준비하고 새싹이 난 날을 기록해 보세요.</p><button class="primary" onclick="go(\'seed-rosemary\')">로즈마리 시작하기 →</button></div><img alt="로즈마리" src="' +
            img(rose) +
            '"></div>' +
            credit(rose) +
            seedStatus() +
            seedHerbs() +
            seedFlowers()
        );
      show(
        "로즈마리 씨앗 발아 가이드",
        '<div class="duo"><div><img src="' +
          img(rose) +
          '">' +
          credit(rose) +
          '</div><div><b>허브 · 씨앗에서 키우기</b><h2>빛이 닿도록 얕게 심어요</h2><p>흙 표면에 놓고 살짝 눌러 아주 얇게 덮어요. 흙은 촉촉하게 유지하되 물에 잠기지 않게 해주세요.</p></div></div><div class="stats"><div><small>발아 온도 예시</small>18~21℃</div><div><small>예상 기간</small>14~21일</div><div><small>옮겨심기 참고</small>본잎 4장</div></div><h2>지금 심어도 될까요?</h2><p>직접 입력한 값으로 점검합니다. 실시간 예보는 연결하지 않았어요.</p><label>재배 장소<select class="field" id="place" onchange="advice()"><option>실내</option><option>베란다</option><option>야외</option></select></label><label>파종할 흙의 온도 (℃)<input class="field" id="temp" type="number" placeholder="예시 20" oninput="advice()"></label><label id="lowLabel" hidden>지역 예보 최저 기온 (℃)<input class="field" type="number" id="low" oninput="advice()"></label><div class="note" id="adviceBox"></div><h2>언제 시작할까요?</h2><p>야외로 옮길 계획이라면 지역의 마지막 서리 예상일 10~12주 전부터 실내 파종을 준비해요. 서리가 지난 뒤 밖으로 옮기세요. 품종별 종자 봉투 안내를 우선하세요.</p><a target="_blank" rel="noopener" href="https://www.johnnyseeds.com/growers-library/herbs/rosemary/rosemary-key-growing-information.html">자료 · Johnny’s Selected Seeds ↗</a>' +
          (db.seed
            ? seedStatus()
            : '<label>파종한 날짜<input class="field" id="sow" onchange="schedule()" type="date" value="' +
              todayISO() +
              '" max="' +
              todayISO() +
              '"></label><div class="note" id="windowDay" aria-live="polite"></div><button class="primary wide" onclick="startSeed()">파종 기록 시작</button>') +
          "<h2>싹이 아직 안 보인다면</h2><p>깊게 묻히지 않았는지, 온도가 밤새 급격히 내려가지 않는지, 흙이 마르거나 과도하게 젖지 않았는지 살펴보세요. 예상 기간은 발아를 보장하지 않아요.</p>" +
          feed(rose) +
          line(rose)
      );
      advice();
    }
    function startSeed() {
      if (!$("sow").value || !sow.reportValidity()) return;
      db.seed = { day: sow.value, stage: 0 };
      saveDB();
      garden();
    }
    const bloomData = {
      lemon: [
        "레몬 꽃이 열매가 되려면",
        "환경이 좋으면 한 해에도 여러 번 꽃이 필 수 있어요. 실내에서는 달력보다 새순과 꽃봉오리를 먼저 보세요.",
        "생육기에만 산성 토양을 좋아하는 식물용 비료를 사용해요. 미네소타대의 실내 재배 예시는 4~8월 또는 9월까지 권장 농도의 절반입니다. 생장이 멈췄다면 달력만 보고 주지 마세요.",
        "실내에서는 꽃이 열렸을 때 꽃을 가볍게 흔들어 꽃가루 이동을 도와주세요. 꽃잎이 떨어진 뒤 꽃 밑의 작은 씨방이 계속 커지는지 확인하세요.",
        "growing-citrus-indoors",
      ],
      violet: [
        "꽃을 여러 번 보려면",
        "환경이 맞으면 연중 여러 번 꽃을 볼 수 있어요. 밝은 간접광을 하루 14~16시간, 어두운 시간을 8~10시간 확보해 보세요.",
        "일반 화분에 위에서 물을 주는 경우, 아프리칸바이올렛 전용 수용성 비료를 제품 권장 농도의 ¼로 희석해 물을 줄 때 사용해요. 흙이 바싹 말랐다면 먼저 맹물로 적셔 주세요.",
        "꽃이 뜸하다면 비료를 늘리기 전에 낮에 빛이 충분한지, 밤에도 식물등이 켜져 있는지 살펴보세요.",
        "african-violets",
      ],
      schlum: [
        "가을에 꽃눈을 준비해요",
        "늦가을부터 겨울에 꽃을 기대할 수 있어요. 밤 온도가 약 16~18℃일 때는 약 6주간 매일 밤 12시간 이상 빛을 차단해 꽃눈 형성을 도와주세요.",
        "6~8월에는 균형형 실내 식물 비료를 권장 농도의 절반으로 월 1회 주는 방법이 있어요. 가을 꽃눈 형성기에는 질소 비율이 낮고 인과 칼륨 비율이 높은 비료로 바꿀 수 있어요.",
        "거실 조명도 긴 밤을 끊을 수 있어요. 밤에는 불빛이 들지 않는지, 낮에는 밝은 간접광을 받는지 확인하세요.",
        "holiday-cacti",
      ],
    };
    const pollCards = {
      lemon:
        '<section class="poll"><small>꽃에서 열매까지</small><h2>한 그루만 키워도 열매가 열릴까요?</h2><b>한 그루로 가능</b><p>레몬은 자기 꽃가루로 열매를 맺을 수 있어요. 다른 레몬나무를 추가로 살 필요는 없어요.</p><h3>직접 수분해야 하나요?</h3><strong>실내에서는 도와주면 좋아요</strong><p>꽃이 활짝 열린 동안 줄기나 꽃가지를 가볍게 흔들어 주세요. 벌이나 바람이 드문 실내에서 꽃가루가 이동하는 데 도움이 돼요. 꽃봉오리를 억지로 벌리지 마세요.</p><details><summary>꽃이 졌어요. 열매가 맺혔는지 어떻게 알까요?</summary><p>꽃잎이 떨어진 뒤 꽃 아래 작은 초록색 씨방이 남아 점차 커지는지 관찰하세요. 꽃잎이 떨어졌다는 사실만으로 실패를 판단하기는 일러요.</p></details><details><summary>자가수분과 인공수분은 뭐가 다른가요?</summary><p>자가수분은 같은 식물의 꽃가루가 암술머리에 닿는 거예요. 인공수분은 사람이 꽃가루를 옮겨 주는 방법이에요. 같은 나무의 꽃가루를 사람이 옮기면 둘 다 해당돼요. 수정은 수분 뒤에 일어나는 과정으로, 수분이 곧 결실을 보장하지는 않아요.</p></details><a href="https://extension.okstate.edu/programs/gardening/grow-gardening-columns/grow-columns-2022/july-17-2022-growing-lemon-trees-as-house-plants" target="_blank" rel="noopener">자료 · 오클라호마주립대 ↗</a></section>',
      coffee:
        '<section class="poll"><small>꽃에서 열매까지</small><h2>한 그루만 키워도 열매가 열릴까요?</h2><b>한 그루로 가능</b><p>이 도감의 커피나무는 아라비카예요. 자기 꽃가루로도 열매를 맺을 수 있어 다른 나무의 꽃가루가 꼭 필요하지 않아요.</p><h3>직접 수분해야 하나요?</h3><strong>보통은 직접 하지 않아도 돼요</strong><p>꽃이 피면 그대로 두고 지켜보세요. 열매를 위해 꽃마다 붓으로 꽃가루를 옮길 필요는 없어요. 품종표에 로부스타라고 적혀 있다면 이 안내를 적용하지 마세요.</p><details><summary>꽃이 졌어요. 열매가 맺혔는지 어떻게 알까요?</summary><p>꽃이 진 자리에 작은 열매가 남아 커지는지 같은 위치에서 사진으로 비교하세요. 꽃이 전혀 피지 않았다면 수분보다 개화 조건을 먼저 확인하세요.</p></details><details><summary>자가수분과 인공수분은 뭐가 다른가요?</summary><p>자가수분은 같은 식물의 꽃가루가 암술머리에 닿는 거예요. 인공수분은 사람이 꽃가루를 옮겨 주는 방법이에요. 같은 나무의 꽃가루를 사람이 옮기면 둘 다 해당돼요. 수정은 수분 뒤에 일어나는 과정으로, 수분이 곧 결실을 보장하지는 않아요.</p></details><a href="https://ask.ifas.ufl.edu/publication/HS306" target="_blank" rel="noopener">자료 · 플로리다대 ↗</a></section>',
      olive:
        '<section class="poll"><small>꽃에서 열매까지</small><h2>한 그루만 키워도 열매가 열릴까요?</h2><b>품종에 따라 달라요</b><p>자가결실이 가능한 품종도 있지만 다른 품종의 꽃가루가 필요한 경우도 있어요. 예를 들어 레치노(Leccino)는 다른 품종의 꽃가루가 필요해요.</p><h3>직접 수분해야 하나요?</h3><strong>먼저 품종표를 확인하세요</strong><p>품종명을 확인한 뒤 개화기가 겹치고 수분 궁합이 맞는 품종을 찾으세요. 다른 꽃가루가 필요한 품종은 같은 나무의 꽃끼리 붓으로 옮겨도 해결되지 않아요.</p><details><summary>꽃이 졌어요. 열매가 맺혔는지 어떻게 알까요?</summary><p>꽃이 진 뒤 어린 열매가 남는지 살펴보세요. 열매가 안 보이면 두 품종이 실제로 같은 시기에 꽃을 피웠는지 기록해 두세요.</p></details><details><summary>자가수분과 인공수분은 뭐가 다른가요?</summary><p>자가수분은 같은 식물의 꽃가루가 암술머리에 닿는 거예요. 인공수분은 사람이 꽃가루를 옮겨 주는 방법이에요. 같은 나무의 꽃가루를 사람이 옮기면 둘 다 해당돼요. 수정은 수분 뒤에 일어나는 과정으로, 수분이 곧 결실을 보장하지는 않아요.</p></details><a href="https://ucanr.edu/sites/default/files/2010-07/27184.pdf" target="_blank" rel="noopener">자료 · 캘리포니아대 품종 자료(PDF) ↗</a></section>',
    };
    function blossom(id) {
      let a = bloomData[id];
      if (!a) return "";
      return (
        '<section class="tray"><small>FLOWERING　·　개화와 생장</small><h2>' +
        a[0] +
        "</h2><p>" +
        a[1] +
        "</p><h3>어떤 비료를 언제 줄까요?</h3><p>" +
        a[2] +
        '</p><small>사용 전 제품의 적용 대상, 희석 비율, 사용 간격을 확인하세요.</small><details class=fert-help><summary>비료를 추가로 주거나 구매할 때</summary><p>비료가 섞인 흙이나 완효성 비료를 썼다면, 효과가 남아 있는 동안에는 비료를 더 주지 마세요.</p><p><strong>온라인 구매</strong> 상품 설명에 사용량이나 효과 지속 기간이 없다면 판매처에 문의하세요.</p><p><strong>매장 구매</strong> 구매 전후에 매장 직원에게 사용량과 효과가 지속되는 기간을 물어보세요.</p></details><h3 style="margin-top:22px">' +
        (id === "lemon"
          ? "꽃이 피었는데 열매가 없어요"
          : "다음 꽃을 위한 점검") +
        "</h3><p>" +
        a[3] +
        "</p>" +
        (id === "lemon"
          ? '<div class="note"><b>열매가 맺혔다면 수확 시기를 계산해 보세요</b><p>개화부터 수확까지 약 4~12개월이 걸릴 수 있습니다. 플로리다 재배 자료 기준으로 품종, 온도, 열매 수에 따라 달라져요.</p><label>꽃이 핀 날<input type="date" id="flowerdate" class="field" max="' +
            todayISO() +
            '" onchange="harvest()"></label><strong id="harvestOut" aria-live="polite"></strong></div><a href="https://ask.ifas.ufl.edu/publication/hs402" target="_blank" rel="noopener">플로리다대 레몬 재배 자료 ↗</a>　'
          : "") +
        '<a target="_blank" rel="noopener" href="https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/' +
        a[4] +
        '">미네소타대 재배 자료 ↗</a></section>'
      );
    }
    function harvest() {
      let v = $("flowerdate");
      $("harvestOut").textContent = !v.value
        ? ""
        : !v.validity.valid
        ? "오늘 이전의 날짜를 골라주세요."
        : "수확 예상 범위 · " +
          [4, 12]
            .map((n) => {
              let d = new Date(v.value + "T12:00:00");
              d.setDate(1);
              d.setMonth(d.getMonth() + n);
              return d.getFullYear() + "년 " + (d.getMonth() + 1) + "월";
            })
            .join(" ~ ");
    }
    function sd(n) {
      let t = new Date($("sow")?.value || db.seed?.day || todayISO());
      t.setUTCDate(t.getUTCDate() + n);
      return t.toISOString().slice(0, 10);
    }
    function schedule() {
      if (!$("windowDay")) return;
      $("windowDay").textContent =
        $("sow").validity.valid && $("sow").value
          ? "예상 발아 구간 " +
            sd(14) +
            " ~ " +
            sd(21) +
            " · 조건이 맞을 때의 참고 범위입니다."
          : "오늘 또는 이전 날짜를 선택하세요.";
    }
    function advice() {
      let out = place.selectedIndex > 0;
      lowLabel.hidden = !out;
      let t = temp.valueAsNumber,
        l = low.valueAsNumber;
      let msg =
        out && l <= 0
          ? [
              "실내로 옮겨 준비하세요",
              "0℃ 이하 예보예요. 노출된 파종 트레이를 들여놓고 실내 흙 온도를 다시 재세요.",
            ]
          : !Number.isFinite(t)
          ? [
              "아직 온도를 모르시나요?",
              "파종할 자리의 흙 온도를 아침과 저녁에 재보세요. 기온은 흙 온도와 다를 수 있습니다.",
            ]
          : t < 18
          ? [
              "밤에도 온도를 확인하세요",
              "발아 예시 온도보다 " +
                (18 - t).toFixed(1) +
                "℃ 낮아요. 찬 유리창과 바닥에서 화분을 띄우고 더 따뜻한 자리에서 다시 측정하세요.",
            ]
          : t > 21
          ? [
              "한낮의 흙 온도를 확인하세요",
              "발아 예시 온도보다 " +
                (t - 21).toFixed(1) +
                "℃ 높아요. 직사광선과 난방기에서 떨어진 밝은 곳으로 옮겨 다시 재세요.",
            ]
          : [
              "발아 온도 예시에 들어요",
              "씨앗을 흙 표면에 살짝 눌러 심고 빛이 닿도록 흙을 얇게 덮어 주세요. 흙이 촉촉하다면 물을 더 주지 마세요.",
            ];
      adviceBox.innerHTML =
        "<b>" +
        msg[0] +
        "</b><p>" +
        msg[1] +
        "</p>" +
        (out && !(l <= 0)
          ? "<p>" +
            (!Number.isFinite(l)
              ? "예보 최저 기온을 추가해 저온 위험을 점검하세요."
              : "최저 기온이 영상이어도 흙 온도가 크게 떨어질 수 있어요. 밤 최저 흙 온도도 확인하세요.") +
            "</p>"
          : "") +
        "<small>18~21℃는 14~21일 안에 싹이 나는 경우의 예시예요. 같은 자료의 파종 트레이 관리 온도는 12~16℃로 다르게 안내돼요. 씨앗 봉투의 재배 조건을 먼저 확인하세요.</small>";
      schedule();
    }
    function seedNext(day) {
      return (
        '<div class="note"><b>예상 발아 구간</b><p>' +
        sd(14) +
        " ~ " +
        sd(21) +
        "</p><b>다음 점검 · " +
        sd(day + 1) +
        "</b><p>" +
        (day < 14
          ? "흙 표면과 아침 온도를 확인하세요. 깊게 묻은 씨앗을 찾으려고 흙을 파내지 마세요."
          : day <= 21
          ? "새싹을 확인하고 싹이 났다면 아래 성장 단계를 바꾸세요."
          : "밤 온도, 흙 깊이, 씨앗 봉투의 발아 기간을 다시 확인하세요.") +
        "</p></div>"
      );
    }
    function feed(p = null, g = null) {
      let v = db.videos.filter(
        (x) =>
          x.live &&
          (p === -1
            ? true
            : p === null
            ? g === null
              ? x.front
              : x.guide === g
            : x.plant === p)
      );
      if (!v.length) return "";
      return (
        '<div class="section"><h2>함께 보는 영상</h2><div class="reels">' +
        v
          .map(
            (x) =>
              "<button onclick=\"go('film-" +
              x.id +
              '\')"><span><img alt="" src="' +
              (x.pic || pics[8]) +
              '"><i>▶ ' +
              (x.pic ? "영상" : "예시 이미지") +
              "</i></span><small>" +
              labKind(x) +
              " · " +
              esc(nameAt(x.plant)) +
              "</small>" +
              esc(x.title) +
              "</button>"
          )
          .join("") +
        "</div></div>"
      );
    }
    function film(id) {
      let x = db.videos.find((x) => x.id === id);
      if (!x) return stories();
      show(
        x.title,
        '<div class="duo"><img src="' +
          (x.pic || pics[8]) +
          '"><div><b>' +
          labKind(x) +
          "</b><p>" +
          esc(x.author) +
          "</p><p>" +
          esc(x.desc) +
          "</p><small>" +
          (x.pic ? "등록 썸네일" : "예시 사진") +
          ' · 원본 플랫폼에서 열립니다</small><div class="actions">' +
          (x.yt
            ? '<a href="' +
              esc(x.yt) +
              '" target="_blank" rel="noopener noreferrer">YouTube ↗</a>'
            : "") +
          (x.ig
            ? '<a href="' +
              esc(x.ig) +
              '" target="_blank" rel="noopener noreferrer">Instagram ↗</a>'
            : "") +
          "</div></div></div>" +
          line(x.plant) +
          (x.guide >= 100 ? line(x.guide) : "")
      );
    }
    function studio() {
      show(
        "영상 관리 연습실",
        '<p>이 브라우저 전용 시안입니다. 공개 설정도 이 시안 안에서만 적용됩니다.</p><div class="actions"><button class="active" onclick="edit()">＋ 영상 등록</button><button onclick="home()">홈 미리보기</button><button onclick="stories()">성장 연구소</button></div><input class="field" id="vq" placeholder="제목 또는 식물 검색"><div id="collection"></div>'
      );
      vq.oninput = () => {
        collection.innerHTML =
          db.videos
            .filter((x) =>
              clean(x.title + nameAt(x.plant)).includes(clean(vq.value))
            )
            .map(
              (x) =>
                '<div class="note"><b>' +
                esc(x.title) +
                "</b><small>" +
                labKind(x) +
                " · " +
                nameAt(x.plant) +
                " · " +
                (x.live ? "공개" : "임시 저장") +
                '</small><div class="actions"><button onclick="film(\'' +
                x.id +
                "')\">미리보기</button><button onclick=\"edit('" +
                x.id +
                "')\">수정</button><button onclick=\"removeV('" +
                x.id +
                "')\">삭제</button></div></div>"
            )
            .join("") ||
          "<p>등록된 영상이 없어요. 원본 링크를 추가해 보세요.</p>";
      };
      vq.oninput();
    }
    function removeV(id) {
      if (confirm("영상을 삭제할까요?")) {
        db.videos = db.videos.filter((x) => x.id !== id);
        saveDB();
        studio();
      }
    }
    function edit(id) {
      let x = db.videos.find((a) => a.id === id) || {
          plant: 0,
          front: true,
          guide: -1,
        },
        pic = x.pic;
      show(
        "영상 등록 및 편집 · 이 브라우저에만 저장",
        "<small>본인 소유 또는 사용이 허가된 이미지만 등록해 주세요. 외부 영상은 원본 링크로 연결합니다.</small>" +
          [
            ["vt", "제목", "title"],
            ["va", "제작자 또는 채널명", "author"],
            ["vy", "YouTube 영상 또는 Shorts URL", "yt"],
            ["vi", "Instagram 릴스 URL", "ig"],
            ["vd", "영상 소개", "desc"],
          ]
            .map(
              ([k, n, t]) =>
                "<label>" +
                n +
                '<input class="field" id="' +
                k +
                '" value="' +
                esc(x[t]) +
                '"></label>'
            )
            .join("") +
          '<label>콘텐츠 구분<select class="field" id="kind"><option value="LAB ORIGINAL">직접 제작</option><option value="LAB PICK">외부 추천</option></select></label><label>주제<select class="field" id="vtopic">' +
          labTopics.map((t) => "<option>" + t + "</option>").join("") +
          '</select></label><label>시리즈 이름 (선택)<input class="field" id="vseries" maxlength="50" value="' +
          esc(x.series) +
          '"></label><label>회차 (선택)<input class="field" id="vep" type="number" min="1" value="' +
          esc(x.episode) +
          '"></label><label>조회수 (인기순 정렬용 · 선택)<input class="field" type="number" min="0" id="vviews" value="' +
          esc(x.views) +
          '"></label><label>식물<select class="field" id="vp">' +
          plants
            .map(
              (p, i) => '<option value="' + i + '">' + esc(p.name) + "</option>"
            )
            .join("") +
          '</select></label><label>관련 증상<select class="field" id="vg"><option value="-1">없음</option>' +
          entries
            .slice(100, 150)
            .map(
              (e, i) =>
                '<option value="' +
                (100 + i) +
                '">' +
                esc(e.title) +
                "</option>"
            )
            .join("") +
          '</select></label><label>썸네일 <input type="file" accept="image/*" id="vf"></label><img id="sample" class="thumb"><label><input type="checkbox" style="width:auto" id="front"> 홈 노출</label><label><input type="checkbox" style="width:auto" id="live"> 검수 완료 · 시안에 공개</label><button class="primary wide" id="writeV">저장</button>'
      );
      $("vtopic").value = x.topic || "기타";
      kind.value = x.kind || "LAB ORIGINAL";
      vp.value = x.plant;
      vg.value = x.guide;
      front.checked = x.front;
      live.checked = !!x.live;
      sample.src = pic || pics[8];
      vf.onchange = async () => {
        if (!vf.files[0]) return;
        writeV.disabled = true;
        try {
          let im = await createImageBitmap(vf.files[0]),
            c = document.createElement("canvas");
          c.width = 400;
          c.height = (400 * im.height) / im.width;
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          sample.src = pic = c.toDataURL("image/jpeg", 0.8);
        } catch {
          alert("이미지 파일을 확인해 주세요.");
        } finally {
          writeV.disabled = false;
        }
      };
      writeV.onclick = () => {
        let yt = vy.value.trim(),
          ig = vi.value.trim();
        if (
          !vt.value.trim() ||
          !va.value.trim() ||
          (!yt && !ig) ||
          (yt &&
            !/^https:\/\/(?:(?:(?:www|m)\.)?youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)[\w-]{11}(?:[/?&#].*)?$/.test(
              yt
            )) ||
          (ig && !/^https:\/\/(www\.)?instagram\.com\/reels?\/[\w-]+/.test(ig))
        )
          return alert("제목과 제작자, 유효한 원본 영상 링크를 확인해 주세요.");
        db.videos = db.videos.filter((y) => y.id !== id);
        db.videos.unshift({
          id: id || String(Date.now()),
          title: vt.value,
          author: va.value,
          yt,
          ig,
          desc: vd.value,
          kind: kind.value,
          topic: $("vtopic").value,
          series: $("vseries").value.trim(),
          episode: Math.max(0, Math.floor(+$("vep").value)) || null,
          views:
            $("vviews").value === ""
              ? null
              : Math.max(0, Math.floor(+$("vviews").value)),
          plant: +vp.value,
          guide: +vg.value,
          front: front.checked,
          live: live.checked,
          pic,
        });
        saveDB();
        studio();
      };
    }
    $("blinks").innerHTML = ["lemon", "coffee", "olive", "violet"]
      .map((id, j) => {
        let i = plants.findIndex((p) => p.id === id);
        return (
          '<button class="line" onclick="view(' +
          i +
          ')"><img alt="" class="thumb" src="' +
          img(i) +
          '"><span>' +
          nameAt(i) +
          "<small>" +
          [
            "실내 수분과 수확 시기 계산",
            "꽃마다 붓이 필요할까요?",
            "한 그루로 충분할까요?",
            "다시 꽃을 피우는 빛 관리",
          ][j] +
          "</small></span>›</button>"
        );
      })
      .join("");
    $("blinks").insertAdjacentHTML("afterend", seedMore("꽃", "꽃식물"));
    const varieties = [
        [
          "아르베키나",
          "Arbequina",
          "아르베퀴나 아르베키나 아르베끼나 아르베키노",
          "한 그루 결실 불확실",
          "작음",
          "아르보사나, 코로네이키, 피쿠알",
          "한 그루만으로 수확을 계획하기보다 다른 품종의 꽃가루를 확보하세요.",
        ],
        [
          "코로네이키",
          "Koroneiki",
          "코로네키 코로네이끼",
          "한 그루로 가능",
          "매우 작음",
          "호히블랑카, 미션",
          "플로리다대 기준 자가결실이 가능합니다. 한 그루로 시작할 때의 후보예요. 꽃이 안 핀다면 수분수를 사기 전에 개화 조건을 먼저 살펴보세요.",
        ],
        [
          "레치노",
          "Leccino",
          "레치노 레치노오 레치노올리브 레치노나무 렛치노",
          "다른 품종 필요",
          "중간",
          "프란토이오, 펜돌리노, 모라이올로",
          "캘리포니아대 자료에서 다른 품종의 꽃가루가 필요하다고 안내해요. 레치노 두 그루를 나란히 두어도 다른 품종을 대신할 수 없어요.",
        ],
        [
          "펜돌리노",
          "Pendolino",
          "펜돌리노 펜돌리노올리브 펜돌리노나무",
          "다른 품종 필요",
          "중간",
          "프란토이오, 레치노, 모라이올로, 마우리노",
          "펜돌리노는 레치노의 수분수 후보이지만 자신도 다른 품종의 꽃가루가 필요해요. 두 나무 모두에서 결실을 원한다면 레치노와 개화기가 겹치는지 살펴보세요.",
        ],
        [
          "피쿠알",
          "Picual",
          "피꽐 피쿠알 피쿠얼",
          "한 그루 결실 불확실",
          "중간",
          "호히블랑카, 만사니요",
          "열매가 목적이라면 다른 품종을 함께 고려하세요.",
        ],
        [
          "칼라마타",
          "Kalamata",
          "깔라마타 칼라마타",
          "다른 품종 필요",
          "큼",
          "바르네아, 프란토이오, 코로네이키",
          "플로리다대 표에서 아르베키나, 펜돌리노, 피쿠알은 칼라마타에 꽃가루를 제공할 짝으로 부적합하다고 안내해요.",
        ],
        [
          "미션",
          "Mission",
          "미션 미숀",
          "한 그루로 가능",
          "중간",
          "아르베키나, 아스콜라노, 코로네이키, 세비야노",
          "플로리다대 기준 자가결실이 가능해요. 만사니요는 미션의 수분수로 적합하지 않다고 두 자료에서 안내합니다.",
        ],
        [
          "만사니요",
          "Manzanillo",
          "만자니요 만사니오",
          "다른 품종 필요",
          "큼",
          "아스콜라노, 세비야노",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "아스콜라노",
          "Ascolano",
          "",
          "한 그루로 가능",
          "큼",
          "카롤레아, 만사니요, 미션, 피콜린",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "카롤레아",
          "Carolea",
          "",
          "다른 품종 필요",
          "큼",
          "아스콜라노, 마우리노, 피콜린",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "프란토이오",
          "Frantoio",
          "프란토이오",
          "한 그루로 가능",
          "중간",
          "칼라마타, 레치노, 미션, 모라이올로, 펜돌리노",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "마우리노",
          "Maurino",
          "",
          "다른 품종 필요",
          "중간",
          "그라폴로, 라체로",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "모라이올로",
          "Moraiolo",
          "",
          "다른 품종 필요",
          "작음",
          "마우리노, 펜돌리노",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "피콜린",
          "Picholine",
          "",
          "다른 품종 필요",
          "중간",
          "아스콜라노, 카롤레아, 레치노, 만사니요",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "세비야노",
          "Sevillano",
          "",
          "한 그루로 가능",
          "매우 큼",
          "아스콜라노, 만사니요, 미션",
          "플로리다대학교 품종표 기준입니다. 실제로 꽃이 피는 시기가 겹치는지 확인하세요.",
        ],
        [
          "호히블랑카",
          "Hojiblanca",
          "오히블랑카 호지블랑카",
          "자가결실 정보 미확인",
          "",
          "",
          "참고한 품종표에는 다른 품종에 꽃가루를 주는 후보로만 나옵니다. 이 품종 자체의 결실 조건은 확인되지 않았어요.",
        ],
        [
          "아르보사나",
          "Arbosana",
          "아보사나",
          "자가결실 정보 미확인",
          "",
          "",
          "참고한 품종표에는 다른 품종에 꽃가루를 주는 후보로만 나옵니다. 이 품종 자체의 결실 조건은 확인되지 않았어요.",
        ],
        [
          "바르네아",
          "Barnea",
          "",
          "자가결실 정보 미확인",
          "",
          "",
          "참고한 품종표에는 다른 품종에 꽃가루를 주는 후보로만 나옵니다. 이 품종 자체의 결실 조건은 확인되지 않았어요.",
        ],
        [
          "그라폴로",
          "Grappolo",
          "그라폴로",
          "자가결실 정보 미확인",
          "",
          "",
          "참고한 품종표에는 다른 품종에 꽃가루를 주는 후보로만 나옵니다. 이 품종 자체의 결실 조건은 확인되지 않았어요.",
        ],
        [
          "라체로",
          "Lazzero",
          "라제로",
          "자가결실 정보 미확인",
          "",
          "",
          "참고한 품종표에는 다른 품종에 꽃가루를 주는 후보로만 나옵니다. 이 품종 자체의 결실 조건은 확인되지 않았어요.",
        ],
      ],
      oliveAt = plants.findIndex((x) => x.id === "olive");
    const morph = {
        0: [1, 1, 1, 1],
        1: [2, 1, 2, 2],
        2: [2, 3, 0, 0],
        3: [3, 2, 3, 1],
        4: [2, 2, 2, 1],
        5: [3, 3, 0, 0],
        9: [2, 2, 0, 0],
        10: [2, 2, 0, 0],
        11: [2, 2, 2, 1],
        12: [2, 0, 0, 0],
        13: [2, 2, 3, 0],
        15: [3, 0, 0, 0],
      },
      features = [
        ["잎 모양", "타원형", "좁은 타원형", "길고 가는 창 모양"],
        ["잎 길이", "5cm 미만", "5~7cm", "7cm 초과"],
        ["열매 모양", "공처럼 둥근 편", "타원형", "길쭉한 편"],
        ["열매 끝", "둥근 편", "뾰족한 편"],
      ];
    function traits(i) {
      return morph[i]
        ? morph[i]
            .map((x, j) => (x ? features[j][0] + " · " + features[j][x] : ""))
            .filter(Boolean)
            .join(" / ")
        : "외형 비교 자료가 부족한 품종이에요.";
    }
    function finder() {
      return `<details class="finder" ontoggle="if(this.open)compareLeaves()"><summary>품종을 모르겠어요 · 잎과 열매로 찾아보기</summary>
<div class="guideTop">아는 특징만 골라주세요.<button onclick="clearOlive()">↺ 초기화</button></div>
<div class="obs">${features
        .map(
          ([name, ...opts], j) =>
            `<div><select hidden id="trait${j}" onchange="compareLeaves()">${[
              "선택 안 함",
              ...opts,
            ]
              .map((o, i) => `<option value="${i}">${o}</option>`)
              .join(
                ""
              )}</select><button class="traitBox" aria-controls="chooseOlive" aria-expanded="false" onclick="showOlive(${j})"><span>${name}</span><strong>선택하기</strong></button></div>`
        )
        .join("")}</div>
<div id="chooseOlive" hidden onkeydown="if(event.key==='Escape')closeOlive()"></div>
<div id="matches" aria-live="polite"></div><small>전체 20품종 중 외형 자료가 있는 12품종을 비교해요. 선택한 특징이 모두 확인된 품종만 표시합니다. 수분수를 사기 전에는 묘목 라벨이나 판매처에서 품종을 확인하세요.</small></details>`;
    }
    function olivePic(j, i) {
      let w = [15, 10, 6][i],
        r = [22, 17, 12][i];
      return `<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true">${
        j === 1
          ? `<path d="M6 39h52v12H6z" fill="#dbeaff" stroke="#4375aa"/><path d="M11 39v7m7-7v4m7-4v7m7-7v4m7-4v7m7-7v4m7-4v7" stroke="#4375aa"/><path d="M6 24H${
              [28, 43, 58][i]
            }" stroke="#508361" stroke-width="5" stroke-linecap="round"/>`
          : j === 0
          ? `<g transform="rotate(28 32 32)"><path fill="#80a459" d="M32 3Q${
              32 + w * 2
            } 32 32 55Q${32 - w * 2} 32 32 3"/><path fill="#477548" d="M32 3Q${
              32 - w * 2
            } 32 32 55"/><path stroke="#355f34" d="M32 8V62"/></g>`
          : `<path d="M32 15Q31 7 38 2" stroke="#55733e" stroke-width="3" fill="none"/><path fill="#829948" d="M32 10 C${
              32 + r * 1.34
            } 10 ${32 + r * 1.34} 55 32 56 C${32 - r * 1.34} 55 ${
              32 - r * 1.34
            } 10 32 10Z"/>${
              j === 3 && i
                ? '<path fill="#829948" d="M17 43L32 62 47 43Z"/>'
                : ""
            }<ellipse cx="${
              32 - r * 0.45
            }" cy="25" rx="3" ry="7" fill="#ccdb8a"/>`
      }</svg>`;
    }
    function closeOlive() {
      let el = $("chooseOlive");
      el.hidden = true;
      let btn = document.querySelector(".traitBox[aria-expanded=true]");
      if (btn) {
        btn.setAttribute("aria-expanded", "false");
        btn.focus({ preventScroll: true });
      }
    }
    function clearOlive() {
      closeOlive();
      document.querySelectorAll(".obs select").forEach((x) => (x.value = 0));
      compareLeaves();
    }
    function showOlive(j) {
      let el = $("chooseOlive"),
        btn = document.querySelectorAll(".traitBox")[j],
        same = btn.getAttribute("aria-expanded") === "true";
      closeOlive();
      btn.focus({ preventScroll: true });
      if (same) return;
      btn.setAttribute("aria-expanded", "true");
      el.hidden = false;
      el.innerHTML = `<div class="guideTop">${
        [
          "다 자란 잎 여러 장의 윤곽을 비교하세요.",
          "잎자루를 빼고 재세요. 5cm와 7cm는 가운데 구간이에요.",
          "열매를 옆에서 보고 폭과 길이를 비교하세요.",
          "꼭지 반대쪽 끝을 살펴보세요.",
        ][j]
      }<button onclick="setOlive(${j},0)">선택 해제</button></div><div class="oliveOpts">${features[
        j
      ]
        .slice(1)
        .map(
          (o, i) =>
            `<button aria-pressed="${
              +$("trait" + j).value === i + 1
            }" onclick="setOlive(${j},${i + 1})">${olivePic(j, i)}${o}</button>`
        )
        .join("")}</div>`;
      if (btn.matches(":focus-visible"))
        el.querySelector(".oliveOpts button").focus({ preventScroll: true });
    }
    function setOlive(j, v) {
      $("trait" + j).value = v;
      closeOlive();
      compareLeaves();
    }
    function compareLeaves() {
      const q = Array.from(
        document.querySelectorAll(".obs select"),
        (x) => +x.value
      );
      document.querySelectorAll(".traitBox").forEach((btn, j) => {
        btn.classList.toggle("chosen", !!q[j]);
        btn.querySelector("strong").textContent =
          features[j][q[j]] && q[j] ? features[j][q[j]] : "선택하기";
      });
      let full = [];
      for (const [i, r] of Object.entries(morph)) {
        if (q.some((v, j) => v && r[j] && v !== r[j])) continue;
        const exact = q.every((v, j) => !v || r[j] === v);
        if (!exact) continue;
        full.push(
          '<button class="line" onclick="pick(' +
            i +
            ');document.querySelector(&quot;.finder&quot;).open=false;document.getElementById(&quot;cult&quot;).scrollIntoView({block:&quot;center&quot;})"><span>' +
            varieties[i][0] +
            "<small>" +
            traits(i) +
            "</small></span>›</button>"
        );
      }
      $("matches").innerHTML =
        "<p><b>" +
        (q.some(Boolean)
          ? "선택한 특징과 일치하는 후보 " + full.length + "개"
          : "외형 자료가 있는 12품종") +
        "</b></p>" +
        full.join("") +
        (full.length ? "" : "<p>선택한 조건을 하나씩 해제해 보세요.</p>");
    }
    function cultivarPanel() {
      return (
        '<section class="olivebox" id="cv"><small>OLIVE　/　도감 수록 ' +
        varieties.length +
        "품종</small><h2>우리 집 올리브는 어떤 품종인가요?</h2>" +
        finder() +
        '<label>화분 라벨에 적힌 이름을 골라보세요<select id="cult" class="field" onchange="pick(this.value);this.closest(&quot;section&quot;).querySelector(&quot;.finder&quot;).open=false;this.scrollIntoView({block:&quot;center&quot;})"><option value="">품종을 모르겠어요 · 전체 비교</option>' +
        varieties
          .map(
            ([a, b], i) =>
              '<option value="' + i + '">' + a + " · " + b + "</option>"
          )
          .join("") +
        '</select></label><div id="cvout" aria-live="polite"></div>' +
        '<p><small>열매를 맺을 나무 기준의 꽃가루 제공 후보입니다. 반대 방향의 궁합은 다를 수 있어요. 실제 개화기가 겹쳐야 하며 실내 결실을 보장하지 않습니다. 레치노는 캘리포니아대, 그 외 후보는 플로리다대 표 기준입니다.</small></p><a target="_blank" rel="noopener" href="https://ask.ifas.ufl.edu/publication/EP515">플로리다대 품종표 ↗</a>　<a target="_blank" rel="noopener" href="https://ucanr.edu/sites/default/files/2010-07/27184.pdf">캘리포니아대 PDF ↗</a>' +
        "</section>"
      );
    }
    function pollenLinks(a, f) {
      const incoming = f ? f.split(", ") : [],
        outgoing = varieties
          .filter((v) => v[5].split(", ").includes(a))
          .map((v) => v[0]);
      function buttons(list) {
        return (
          '<div class="actions">' +
          list
            .map((t) => {
              const i = varieties.findIndex((v) => v[0] === t);
              return (
                '<button type="button" onclick="pick(' +
                i +
                ');document.getElementById(&quot;cv&quot;).scrollIntoView()">' +
                t +
                " · " +
                varieties[i][1] +
                " ›</button>"
              );
            })
            .join("") +
          "</div>"
        );
      }
      return (
        (incoming.length
          ? "<h3>" +
            a +
            "에 열매를 맺고 싶다면</h3><p>아래 품종의 꽃가루가 " +
            a +
            " 꽃에 닿도록 도와주세요. 개화 시기가 겹쳐야 해요.</p>" +
            buttons(incoming)
          : "") +
        (outgoing.length
          ? "<h3>다른 나무에 열매를 맺고 싶다면?</h3><p>" +
            a +
            "의 꽃가루는 " +
            outgoing.join(", ") +
            "에 열매가 맺히는 데 도움이 될 수 있어요. 두 품종의 꽃이 동시에 피어야 해요.</p>" +
            buttons(outgoing)
          : "")
      );
    }
    function pick(n) {
      $("cvout").classList.toggle("allTypes", n === "");
      $("cult").value = n;
      let html =
        "<p>잎 모양만으로는 구별하기 어려워요. 구매 내역이나 판매처에서 품종명을 확인하세요.</p>" +
        varieties
          .map(
            ([a, b, c, d], i) =>
              '<button class="line" onclick="pick(' +
              i +
              ')"><span>' +
              a +
              "<small>" +
              b +
              "</small></span><b>" +
              d +
              " ›</b></button>"
          )
          .join("");
      if (n !== "" && varieties[n]) {
        let [a, b, c, d, e, f, g] = varieties[n];
        html =
          '<div class="note"><h3>' +
          a +
          " · " +
          b +
          "</h3><p>" +
          traits(n) +
          "</p>" +
          (e ? "<p>열매 크기 · " + e + "</p>" : "") +
          "<b>" +
          d +
          "</b>" +
          (d === "한 그루 결실 불확실"
            ? '<aside class="refs">※ 자가결실에 대해 캘리포니아대학교는 가능, 플로리다대학교는 불가로 안내합니다. 두 품종표는 페이지 하단에서 확인하세요.</aside>'
            : "") +
          "<p>" +
          g +
          "</p>" +
          pollenLinks(a, f) +
          '</div><button class="soft" onclick="pick(\'\')">전체 품종 비교</button>';
      }
      $("cvout").innerHTML = html;
    }
    function selectOlive(i) {
      view(oliveAt);
      pick(i);
      $("cv").scrollIntoView({ block: "start" });
    }
    const bookData = [
        {
          id: "light",
          title: "창가에 둘까, 선반에 둘까?",
          lead: "아침에는 그늘진 선반에도 오후 3~4시에는 강한 햇빛이 들 수 있어요.",
          sections: [
            {
              title: "화분을 놓을 높이에서 살펴봐요",
              text: "아침과 한낮, 늦은 오후에 잎이 놓일 자리를 한 번씩 보세요. 햇빛이 잎에 직접 닿는 시간과 커튼이나 앞 건물에 가려지는 시간을 적어 둡니다. 같은 방에서도 창 바로 옆과 책장 안쪽은 빛의 세기가 꽤 달라요.",
            },
            {
              title: "도감 속 ‘밝은 간접광’을 찾아봐요",
              text: "창 가까이에서 빛이 충분히 들어오되 강한 햇살이 잎을 바로 비추지 않는 자리예요. 몬스테라를 두려는 곳에 오후 햇살이 깊게 들어온다면 얇은 커튼을 치거나 햇살이 닿는 선에서 살짝 비켜 보세요. 약한 빛을 견디는 스킨답서스도 빛이 거의 없는 곳에서는 잘 자라기 어렵습니다.",
            },
            {
              title: "다음에 펼쳐질 잎을 기준으로 삼아요",
              text: "첫날에는 화분과 가장 위쪽 잎이 함께 보이도록 사진을 남겨 두세요. 나중에 줄기가 가늘고 길어지며 잎 사이가 벌어지면 빛이 부족한지 확인해 보세요. 반대로 창을 향한 쪽만 색이 바래거나 타들어 가면 그 시간대에 강한 직사광선이 닿는지 살펴보세요.",
            },
          ],
          checklist: [
            "하루 중 햇빛이 직접 닿는 시간 적기",
            "식물에 맞는 빛과 실제 자리를 비교하기",
            "잎과 화분을 한 화면에 담아 두기",
          ],
          source:
            "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants",
        },
        {
          id: "water",
          title: "오늘 물을 줘도 될까요?",
          lead: "물을 주고 난 뒤 작은 화분을 살짝 들어 보세요. 다음에 물을 줄 때와 무게를 비교해 보세요.",
          sections: [
            {
              title: "겉흙 아래를 확인해요",
              text: "줄기와 화분 테두리 사이의 흙을 손가락 한두 마디 깊이까지 살며시 만져 보세요. 겉은 바싹 말랐어도 아래가 서늘하고 축축할 수 있어요. 흙이 아직 촉촉하다면 물뿌리개를 잠시 내려놓고 이 식물이 어느 정도 말랐을 때 물을 줘야 하는지 도감에서 확인하세요.",
            },
            {
              title: "무게도 함께 비교해요",
              text: "손으로 들 수 있는 화분이라면 물을 주기 직전과 물이 다 빠진 뒤의 무게 차이를 느껴 보세요. 며칠 뒤 겉흙은 마른 듯해도 화분이 여전히 묵직하면 속에 물기가 남았을 수 있어요. 화분 재질이나 크기가 달라지면 감각도 달라지니 한 화분의 무게가 어떻게 달라지는지 비교하세요.",
            },
            {
              title: "물주기의 끝은 받침 비우기예요",
              text: "보통의 흙 화분은 물을 줄 때 흙 전체에 천천히 돌려 붓고 바닥 구멍으로 물이 빠지는지 확인해요. 장식용 겉화분에 담겨 있다면 속화분을 꺼내 물이 충분히 빠진 뒤에 다시 넣으세요. 다음 점검일에는 흙과 무게부터 다시 살펴봅니다.",
            },
          ],
          checklist: [
            "겉흙 아래의 물기 확인하기",
            "물이 빠진 화분의 무게 기억하기",
            "받침과 겉화분에 고인 물 비우기",
          ],
          source:
            "https://www.extension.umd.edu/resource/watering-indoor-plants",
        },
        {
          id: "leaves",
          title: "노란 잎 한 장을 발견했어요",
          lead: "어느 잎에서 시작됐는지, 다른 잎에도 번지는지부터 살펴보세요.",
          sections: [
            {
              title: "한 장과 여러 장을 구분해요",
              text: "아래쪽 오래된 잎 한 장인지, 막 펼쳐진 잎까지 여러 장인지 살펴보세요. 변색이 시작된 자리와 날짜를 적고 사진을 찍어 둡니다. 잎 색 하나만으로 어떤 영양소가 부족한지 알기 어려우니 비료부터 더 주는 일은 잠시 미뤄요.",
            },
            {
              title: "잎이 처지면 흙부터 확인해요",
              text: "물이 모자랄 때도, 물이 오래 고여 뿌리가 손상됐을 때도 잎이 처질 수 있어요. 흙이 마르고 화분이 가벼운지, 반대로 흙이 계속 젖어 있고 받침에 물이 남았는지 확인하세요. 축축한데도 계속 시들고 줄기 밑동까지 물러진다면 뿌리 상태를 살펴볼 필요가 있습니다.",
            },
            {
              title: "잎 뒷면을 확대해 봐요",
              text: "잎 앞면에 작은 점이 늘었다면 뒷면과 잎자루가 만나는 부분을 밝은 곳에서 살펴보세요. 아주 가는 거미줄이나 움직이는 점이 보이면 응애를 의심할 수 있어요. 다른 화분과 잠시 떨어뜨려 놓고 가까이 찍은 사진과 전체 사진을 함께 비교해 보세요.",
            },
          ],
          checklist: [
            "변색된 잎의 위치와 개수 적기",
            "흙 속 물기와 배수 상태 확인하기",
            "잎 뒷면과 잎자루 확대해 보기",
          ],
          source:
            "https://extension.umd.edu/resource/diagnose-indoor-plant-problems",
        },
        {
          id: "repot",
          title: "분갈이할 때가 왔나요?",
          lead: "화분이 작아 보인다면 물이 빠지는 모습과 화분 속 뿌리를 차례로 살펴보세요.",
          sections: [
            {
              title: "평소보다 흙이 빨리 마르나요?",
              text: "물을 주자마자 바닥으로 빠지고 흙이 금세 다시 마르는 일이 반복되나요? 날이 더워졌거나 화분을 밝은 곳으로 옮긴 영향도 있어요. 주변 환경이 비슷한데 물을 주는 간격이 눈에 띄게 짧아졌다면 뿌리가 흙보다 많은지 확인해 볼 때예요.",
            },
            {
              title: "화분 안쪽의 뿌리를 확인해요",
              text: "작은 플라스틱 화분이라면 옆면을 가볍게 눌러 흙과 뿌리 덩어리가 함께 빠지도록 손으로 받쳐 주세요. 줄기를 잡아당기지 말고 잘 빠지지 않으면 잠시 멈춥니다. 뿌리가 벽면을 따라 여러 겹으로 감겼고 흙이 거의 보이지 않으면 한 치수 큰 화분을 고려하세요.",
            },
            {
              title: "새 화분에서도 흙이 마를 시간을 줘요",
              text: "큰 화분으로 한 번에 옮기면 뿌리가 아직 닿지 않는 흙이 오래 젖어 있을 수 있어요. 바닥에 배수 구멍이 있는 화분을 고르고 식물에 맞는 새 배양토로 뿌리 둘레의 빈 곳을 채웁니다. 흙의 양과 재질이 바뀌었으니 예전 물주기 간격을 그대로 적용하지 말고 새로 확인하세요.",
            },
          ],
          checklist: [
            "최근 화분 자리나 기온이 바뀌었는지 확인하기",
            "뿌리가 흙을 얼마나 감쌌는지 살피기",
            "새 화분의 크기와 배수 구멍 확인하기",
          ],
          source:
            "https://extension.umn.edu/about/our-stories/news/winter-houseplant-tips",
        },
        {
          id: "routine",
          title: "다음 계절까지 돌보는 습관",
          lead: "‘아직 촉촉해서 오늘은 물을 건너뛰었다’도 좋은 관리 기록입니다.",
          sections: [
            {
              title: "바쁜 날에는 세 가지만 봐요",
              text: "흙이 마른 정도, 새로 펼쳐지는 잎, 지난번과 달라진 점 한 가지를 살펴보세요. ‘화요일, 속흙 촉촉함. 아래 잎 한 장은 그대로, 새잎은 조금 더 펼쳐짐’처럼 짧게 적어도 충분해요. 다음에는 달라진 부분만 덧붙이면 됩니다.",
            },
            {
              title: "계절이 바뀌면 점검 간격을 조절해요",
              text: "겨울철 빛이 줄고 성장이 느려지면 흙이 마르는 데 더 오래 걸릴 수 있어요. 반대로 난방을 켠 뒤 공기가 건조해져 더 빨리 마르는 화분도 있습니다. 같은 날 물을 준 두 화분이라도 각각 흙을 확인한 뒤 다음 점검일을 정하세요.",
            },
            {
              title: "새 성장이 보일 때 영양 관리를 검토해요",
              text: "새잎이나 줄기가 한동안 자라지 않는다면 빛과 물주기, 최근 자리 이동부터 살펴보세요. 성장이 다시 시작되면 배양토에 이미 비료가 들어 있는지와 지난번에 준 시기를 확인하세요. 비료가 필요할 때는 해당 식물에 맞는 제품의 표시 농도와 간격을 지켜 주세요.",
            },
          ],
          checklist: [
            "오늘 관찰한 변화를 한 줄로 남기기",
            "화분별로 다음 점검일 정하기",
            "새잎과 지난 비료 사용 기록 함께 확인하기",
          ],
          source:
            "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/watering-houseplants",
        },
      ],
      marked = {};
    function chapter(j) {
      const c = bookData[j],
        rows = entries[j + 150].read.slice(0, -1);
      show(
        c.title,
        "<b>첫 화분을 들인 날부터 · " +
          (j + 1) +
          " / 5장</b>" +
          rows
            .map((v) =>
              c.sections.some((x) => x.title === v)
                ? "<h2>" + esc(v) + "</h2>"
                : "<p>" + esc(v) + "</p>"
            )
            .join("") +
          '<section class="note"><h3>직접 해보기</h3><small>마친 일에 체크해 보세요. 새로고침하면 체크 표시가 사라져요.</small>' +
          c.checklist
            .map(
              (t, k) =>
                '<label class="task"><input type="checkbox" ' +
                (marked[j * 3 + k] ? "checked" : "") +
                ' onchange="marked[' +
                (j * 3 + k) +
                ']=this.checked">' +
                esc(t) +
                "</label>"
            )
            .join("") +
          '</section><div class="actions">' +
          (j
            ? '<button onclick="view(' + (149 + j) + ')">← 이전 장</button>'
            : "") +
          '<button onclick="browse(3)">목차 보기</button>' +
          (j < 4
            ? '<button class="active" onclick="view(' +
              (151 + j) +
              ')">다음 장 →</button>'
            : "") +
          "</div>"
      );
    }
    function trackRef(node, ev) {
      if (
        !window.gtag ||
        localStorage.getItem("roomplantlab_analytics_consent") !== "accepted"
      )
        return;
      window.gtag("event", ev, {
        source_type:
          node.closest(".sources>div")?.querySelector("b")?.textContent ||
          "전체",
      });
    }
    document.addEventListener(
      "toggle",
      (e) => {
        if (e.target.matches("details.sources[open]"))
          trackRef(e.target, "source_expand");
      },
      true
    );
    document.addEventListener("click", (e) => {
      let a = e.target.closest(".sources a");
      if (a) trackRef(a, "source_click");
    });
    const types = {
      0: [
        "몬스테라",
        "잎 색과 무늬",
        "무늬가 퍼진 모습",
        [
          [
            "일반 몬스테라 · 녹색형",
            "녹색 단색",
            "무늬 없음",
            "다 자란 잎 여러 장과 줄기를 비교하세요. 무늬 계통에서도 녹색 잎만 나오는 가지가 있을 수 있어요.",
          ],
          [
            "타이 콘스텔레이션",
            "크림색",
            "작은 반점이 잎 전체에 흩어짐",
            "여러 잎에 작은 별 모양 점이 반복되는지 보세요. 큰 무늬도 섞일 수 있어요.",
          ],
          [
            "알보 계열",
            "흰색",
            "큰 흰 조각과 초록 부분이 나뉨",
            "잎뿐 아니라 줄기에도 흰 줄무늬가 이어지는지 확인하세요.",
          ],
          [
            "아우레아 계열",
            "노란색",
            "노랑과 초록이 섞임",
            "잎 전체가 누렇게 변하는 증상과 구분하려면 다른 잎의 무늬도 비교하세요.",
          ],
        ],
      ],
      1: [
        "스킨답서스",
        "잎의 주된 색",
        "무늬",
        [
          [
            "골든 포토스",
            "초록색",
            "노란 얼룩",
            "여러 잎에 불규칙한 노란 무늬가 나타나요.",
          ],
          [
            "마블 퀸",
            "흰색과 초록색",
            "대리석처럼 잘게 섞임",
            "흰 부분 사이에 녹색이 잘게 섞여요.",
          ],
          [
            "네온",
            "형광 연두색",
            "거의 단색",
            "새잎 외에 다 자란 잎도 밝은지 확인하세요.",
          ],
        ],
      ],
      2: [
        "인도고무나무",
        "성숙한 잎 색",
        "잎 가장자리",
        [
          [
            "버건디",
            "검붉은 짙은 녹색",
            "밝은 테두리 없음",
            "자연광에서 잎의 붉은 기를 보세요.",
          ],
          [
            "티네케",
            "녹색과 크림색",
            "크림색 무늬",
            "새잎보다 다 자란 잎의 가장자리를 비교하세요.",
          ],
          [
            "루비 계열",
            "초록과 분홍색",
            "분홍색 무늬",
            "빛에 따라 분홍색의 진하기가 달라질 수 있어요.",
          ],
        ],
      ],
      3: [
        "산세베리아",
        "잎 색과 테두리",
        "포기 모양",
        [
          [
            "로렌티",
            "노란 테두리",
            "곧게 자라는 긴 잎",
            "잎 가장자리에 노란 선이 길게 이어져요.",
          ],
          [
            "문샤인",
            "은빛 연두색",
            "곧게 자라는 긴 잎",
            "오래된 잎은 짙어질 수 있으니 여러 장을 비교하세요.",
          ],
          [
            "하니 계열",
            "녹색 가로무늬",
            "새 둥지처럼 낮고 둥근 포기",
            "잎이 짧고 서로 겹쳐 자라요. 무늬 변종도 있습니다.",
          ],
        ],
      ],
      56: [
        "호야",
        "무늬 위치",
        "잎이 말린 정도",
        [
          [
            "크림슨 퀸",
            "잎 가장자리",
            "대체로 평평함",
            "가장자리가 밝고 중심이 초록색이에요.",
          ],
          [
            "크림슨 프린세스",
            "잎 중앙",
            "대체로 평평함",
            "초록색 테두리 안쪽에 밝은 무늬가 있어요.",
          ],
          [
            "콤팩타",
            "대체로 단색",
            "강하게 꼬임",
            "여러 마디에서 잎이 밧줄처럼 꼬여 자라는지 확인하세요.",
          ],
        ],
      ],
      94: [
        "로즈마리",
        "가지의 방향",
        "전체 수형",
        [
          [
            "패스티기아투스 (Fastigiatus)",
            "위로 뻗음",
            "폭이 좁은 직립형",
            "곧게 서는 대표 사례입니다. 다른 직립 품종과 구분하려면 라벨이 필요해요.",
          ],
          [
            "프로스트라투스 (Prostratus)",
            "옆으로 퍼지고 아래로 처짐",
            "낮게 퍼지는 포복형",
            "지지대나 전정의 영향을 덜 받은 가지를 확인하세요.",
          ],
        ],
      ],
      96: [
        "라벤더",
        "잎 가장자리",
        "꽃이삭 위쪽",
        [
          [
            "잉글리시 라벤더 · L. angustifolia",
            "매끈함",
            "큰 귀 모양 장식 없음",
            "가늘고 매끈한 잎과 꽃이삭을 함께 보세요.",
          ],
          [
            "덴타타 라벤더 · L. dentata",
            "톱니가 보임",
            "작은 장식잎",
            "잎 양옆에 규칙적인 톱니가 나타나요.",
          ],
          [
            "스패니시 라벤더 · L. stoechas",
            "매끈함",
            "토끼 귀처럼 큰 장식잎",
            "꽃 위로 길게 솟는 포엽이 단서예요.",
          ],
        ],
      ],
      92: [
        "바질",
        "잎 색",
        "잎과 줄기의 특징",
        [
          [
            "제노베제",
            "녹색",
            "넓은 잎과 녹색 줄기",
            "다 자란 잎이 넓고 볼록한지 확인하세요.",
          ],
          [
            "다크 오팔",
            "자주색",
            "잎 전체에 짙은 보랏빛",
            "줄기뿐 아니라 잎도 자주색이에요.",
          ],
          [
            "타이 바질 계열",
            "녹색",
            "좁은 잎과 보라색 줄기",
            "향도 보조 단서예요. 줄기 색만으로 확정할 수 없어요.",
          ],
        ],
      ],
      22: [
        "레몬나무",
        "잎 무늬",
        "열매 특징",
        [
          [
            "무늬 유레카",
            "크림색 테두리",
            "어린 열매에 줄무늬",
            "잎 가장자리와 풋열매의 줄무늬를 같이 보세요.",
          ],
          [
            "마이어 레몬",
            "녹색 단색",
            "둥글고 익으면 주황빛 노랑",
            "일반 레몬과 구별할 때 충분히 익은 과실을 비교하세요.",
          ],
        ],
      ],
      100: [
        "수국",
        "잎 모양",
        "꽃 전체의 윤곽",
        [
          [
            "떡갈잎수국",
            "잎이 깊게 갈라짐",
            "원뿔 모양",
            "참나무 잎처럼 깊은 갈래가 보여요.",
          ],
          [
            "나무수국",
            "갈라지지 않은 타원형",
            "원뿔 모양",
            "꽃송이가 위로 갈수록 좁아져요.",
          ],
          [
            "큰잎수국 · 모프헤드형",
            "갈라지지 않은 타원형",
            "둥근 공 모양",
            "큰 장식꽃이 둥글게 모여요.",
          ],
          [
            "레이스캡형",
            "갈라지지 않은 타원형",
            "가운데가 납작한 접시 모양",
            "가장자리에 큰 장식꽃이 둘러서 피는 형태예요.",
          ],
        ],
      ],
    };
    function traitPanel(i) {
      const [name, f, g, rows] = types[i];
      return (
        '<section class="olivebox"><small>특징으로 찾기 · ' +
        rows.length +
        "가지 비교</small><h2>" +
        name +
        ' 구분하기</h2><p>관찰할 수 있는 특징만 선택하세요. 후보를 누르면 특징과 관리법을 볼 수 있어요.</p><div class="obs">' +
        [f, g]
          .map(
            (label, k) =>
              "<label>" +
              label +
              '<select class="field" id="part' +
              k +
              '" onchange="narrow(' +
              i +
              ')"><option value="">잘 모르겠어요</option>' +
              Array.from(new Set(rows.map((r) => r[k + 1])))
                .map((t) => "<option>" + t + "</option>")
                .join("") +
              "</select></label>"
          )
          .join("") +
        '</div><div id="typelist" aria-live="polite"></div><button class="resetKind" onclick="document.getElementById(&quot;part0&quot;).value=document.getElementById(&quot;part1&quot;).value=&quot;&quot;;narrow(' +
        i +
        ')">선택 초기화</button><small>대표 품종과 유통명, 종 또는 꽃 모양을 비교합니다. 비슷한 종류가 더 있을 수 있어요.</small></section>'
      );
    }
    const growNotes = {
      0: [
        [
          "일반 녹색형 · 기본형",
          "무늬 없이 진녹색으로 자라는 델리시오사예요. 작은 잎에 갈라짐이 없어도 일반 녹색형일 수 있어요.",
          "줄기가 길어지면 지지대에 줄기만 고정하고 잎자루는 자유롭게 움직이게 두세요. 새잎이 작아지고 마디가 길어지면 빛을 점검하세요.",
        ],
        [
          "무늬 품종",
          "크림색 잔점이 여러 잎에 반복되고 큰 얼룩이 함께 나타나기도 해요.",
          "흰 부분이 갈색으로 마르면 강한 오후 햇빛이 닿는지 먼저 확인해요. 커튼으로 빛을 걸러 주고 갈변만 보고 물을 더 주지 마세요.",
        ],
        [
          "무늬 계열",
          "한 잎 안에서 흰색과 녹색이 큰 면으로 나뉘기도 해요.",
          "완전히 흰 잎은 광합성에 기여하기 어려워요. 녹색이 남은 건강한 잎을 보존하고 다음 잎에 녹색이 있는지 관찰하세요.",
        ],
        [
          "무늬 계열",
          "같은 식물에서도 잎마다 노란 무늬의 넓이가 달라질 수 있어요.",
          "새로 펼쳐진 잎의 무늬를 사진으로 남겨요. 이전에 녹색이던 아랫잎이 통째로 노래진다면 배수와 흙 상태도 점검하세요.",
        ],
      ],
      1: [
        [
          "품종",
          "녹색 바탕에 노란색 무늬가 섞여요.",
          "빛이 약한 곳에서 새잎 무늬가 줄어들면 밝은 간접광에 서서히 적응시키세요.",
        ],
        [
          "품종",
          "작은 녹색과 크림색 얼룩이 잎 전체에 섞여요.",
          "밝은 간접광을 확보하고 생장이 느릴 때는 이전과 같은 주기로 물을 주기 전에 흙부터 확인하세요.",
        ],
        [
          "품종",
          "밝은 연두색이 고르게 나타나요.",
          "원래 잎 색을 황변으로 오인해 비료를 늘리지 마세요. 같은 위치에서 성숙한 잎끼리 비교하세요.",
        ],
      ],
      2: [
        [
          "품종",
          "빛에 비추면 짙은 녹색 잎에 붉은 기가 보여요.",
          "잎을 젖은 천으로 가볍게 닦아 빛을 잘 받게 하고 새잎이 검게 무르지 않는지 확인하세요.",
        ],
        [
          "품종",
          "녹색 중심부와 밝은 가장자리의 경계가 불규칙해요.",
          "무늬가 밝은 부분이 타지 않도록 갑자기 강한 햇빛으로 옮기지 마세요.",
        ],
        [
          "유통 계열",
          "밝은 무늬에 분홍빛이 섞여 보여요.",
          "분홍빛을 진하게 만들려고 한낮 직사광선에 바로 내놓지 마세요. 새잎과 오래된 잎은 색 차이가 있어요.",
        ],
      ],
      3: [
        [
          "품종",
          "긴 잎 양옆의 노란 테두리가 특징이에요.",
          "테두리를 유지하며 번식하려면 잎꽂이보다 뿌리줄기가 달린 포기를 나눠 심으세요.",
        ],
        [
          "품종",
          "넓고 연한 은녹색 잎이 돋아요.",
          "성숙하며 짙어지는 잎을 탈색으로 판단하지 마세요. 잎이 물러질 때는 배수와 속흙부터 확인하세요.",
        ],
        [
          "왜성 계열",
          "짧은 잎이 중앙을 감싸며 모여요.",
          "중앙에 물이 고이지 않도록 흙 쪽으로 물을 주세요. 낮은 수형을 성장 부진으로 오해하지 마세요.",
        ],
      ],
      56: [
        [
          "품종",
          "바깥쪽에 크림색 띠가 나타나요.",
          "강한 직사광선을 피하고, 꽃이 졌을 때 다음 꽃이 달릴 수 있는 짧은 꽃자루는 남기세요.",
        ],
        [
          "품종",
          "밝은 안쪽을 초록 테두리가 감싸요.",
          "잎 안쪽이 밝은 것은 고유한 특징이에요. 새 덩굴이 자랄 공간을 두고 줄기를 느슨하게 유인하세요.",
        ],
        [
          "품종",
          "두꺼운 잎이 밧줄처럼 꼬여요.",
          "잎이 겹친 틈에 깍지벌레가 숨어 있는지 살펴보세요. 정상적인 꼬임을 물 부족으로 오해하지 마세요.",
        ],
      ],
      94: [
        [
          "직립형 품종",
          "줄기가 위로 곧게 자라는 형태예요.",
          "중심부까지 햇빛과 바람이 통하도록 간격을 두세요. 잎이 붙어 있는 어린 가지 끝을 조금씩 수확하세요.",
        ],
        [
          "포복형 품종",
          "화분 밖으로 길게 드리워져요.",
          "늘어진 가지가 젖은 바닥에 계속 닿지 않도록 높은 선반이나 걸이 화분을 활용하세요.",
        ],
      ],
      96: [
        [
          "종 · 잉글리시",
          "꽃이삭 위로 큰 장식잎이 튀어나오지 않아요.",
          "꽃이 진 뒤 잎이 붙어 있는 부분까지만 다듬고, 잎 없는 묵은 목질부는 피하세요.",
        ],
        [
          "종 · 덴타타",
          "잎 가장자리의 고른 톱니가 구별 단서예요.",
          "추위에 약하므로 서리가 내리기 전에 햇빛과 통풍이 좋은 보호 공간으로 옮기세요.",
        ],
        [
          "종 · 스토에카스",
          "꽃이삭 위에 토끼 귀 같은 포엽이 보여요.",
          "잉글리시 계열보다 추위에 주의하세요. 겨울에 빗물이 계속 고이는 곳은 피하고 서리로부터 보호하세요.",
        ],
      ],
      92: [
        [
          "품종",
          "넓은 녹색 잎이 마주나요.",
          "큰 잎만 계속 떼기보다 마주 난 잎 바로 위에서 줄기 끝을 잘라 곁가지가 나오게 해요.",
        ],
        [
          "품종",
          "잎 전체에 짙은 자주색이 나타나요.",
          "색을 잃은 새잎이 이어지면 주변 식물에 가려진 곳이 없는지 먼저 확인하세요.",
        ],
        [
          "계열",
          "자주색 줄기와 가느다란 잎이 단서예요.",
          "잎 수확이 목적이라면 꽃봉오리가 보일 때 줄기 끝을 따서 새 곁가지가 자라게 하세요.",
        ],
      ],
      22: [
        [
          "무늬 품종",
          "어린 과실의 줄무늬는 익으면서 흐려질 수 있어요.",
          "열매 색만으로 수확일을 정하지 마세요. 개화 시점과 크기 변화를 함께 기록하고 햇빛에 천천히 적응시켜요.",
        ],
        [
          "교잡 감귤",
          "다 익으면 주황빛을 띠는 둥근 열매가 단서예요.",
          "햇빛이 잘 드는 자리에 두고 성장기 위주로 비료를 주세요. 겨울에 생장이 느려지면 흙이 마르는 시간을 다시 확인하세요.",
        ],
      ],
      100: [
        [
          "종 · 떡갈잎수국",
          "갈라진 잎과 원뿔 모양 꽃송이를 함께 확인해요.",
          "지난해 자란 가지에서 꽃이 피므로 겨울에 강하게 자르지 마세요. 크기를 줄여야 한다면 꽃이 진 직후 다듬으세요.",
        ],
        [
          "종 · 나무수국",
          "잎은 갈라지지 않고 꽃송이는 원뿔처럼 보여요.",
          "올해 자라는 새 가지에서 꽃이 피어요. 필요할 때 늦겨울에서 이른 봄 새순이 나오기 전에 다듬으세요.",
        ],
        [
          "꽃차례 유형",
          "장식꽃이 공 모양으로 촘촘히 모여요.",
          "큰잎수국은 묵은 가지에 꽃눈이 생기는 경우가 많아요. 재개화 품종인지 확인하기 전에는 겨울 강전정을 피하세요.",
        ],
        [
          "꽃차례 유형",
          "가운데 작은 꽃과 바깥쪽 큰 꽃이 구분돼요.",
          "꽃 모양만으로 수국의 종이나 개화 습성을 단정하기 어려워요. 종류를 확인하기 전에는 건강한 묵은 가지를 남기세요.",
        ],
      ],
    };
    function narrow(i) {
      const rows = types[i][3],
        set = rows
          .map((r, n) => n)
          .filter((n) =>
            [0, 1].every(
              (j) =>
                !$("part" + j).value || $("part" + j).value === rows[n][j + 1]
            )
          );
      $("typelist").innerHTML =
        "<p><b>비교 후보 " +
        set.length +
        "개</b></p>" +
        (set
          .map(
            (n) =>
              '<button class="kindCard" onclick="openKind(' +
              i +
              "," +
              n +
              ')"><span>' +
              rows[n][0] +
              "<small>" +
              rows[n][1] +
              " · " +
              rows[n][2] +
              '</small></span><span class="kindGo">상세 보기 <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>'
          )
          .join("") ||
          "<p>두 특징이 모두 맞는 후보가 없어요. 한 항목을 모름으로 바꿔 보세요.</p>");
    }
    function openKind(i, n) {
      let [name, a, b, c] = types[i][3][n],
        [tag, desc, action] = growNotes[i][n];
      $("typelist").innerHTML =
        '<article class="kdetail"><small>' +
        tag +
        "</small><h3>" +
        name +
        "</h3><p>" +
        desc +
        "</p><b>구별할 때</b><p>" +
        c +
        "</p><b>관리할 때</b><p>" +
        action +
        "</p>" +
        (i === 100
          ? ""
          : '<div class="kcommon"><small>' +
            types[i][0] +
            " 공통 관리 기준</small><p>빛 · " +
            esc(plants[i].light) +
            "</p><p>물 주기 · " +
            esc(plants[i].water) +
            "</p></div>") +
        '<button class="primary wide returnKind" onclick="narrow(' +
        i +
        ');document.getElementById(&quot;typelist&quot;).scrollIntoView()">← 비교 후보로 돌아가기</button></article>';
      $("typelist").scrollIntoView({ block: "start" });
    }
    let tocItems = [];
    function removeContents() {
      tocItems = [];
      $("contents")?.remove();
      $("screen").classList.remove("withtoc");
    }
    function markSeason(date = new Date()) {
      const month = Number(
        new Intl.DateTimeFormat("en-US", {
          month: "numeric",
          timeZone: "Asia/Seoul",
        }).format(date)
      );
      const season = ["겨울", "봄", "여름", "가을"][
        Math.floor((month % 12) / 3)
      ];
      document.querySelectorAll(".ng .seasonWater dt").forEach((dt) => {
        const match = dt.firstChild.textContent.trim() === season;
        if (match === dt.hasAttribute("aria-current")) return;
        if (match) {
          dt.setAttribute("aria-current", "time");
          dt.insertAdjacentHTML(
            "beforeend",
            '<span class="nowTag">현재</span>'
          );
        } else {
          dt.removeAttribute("aria-current");
          dt.querySelector(".nowTag")?.remove();
        }
      });
    }
    window.addEventListener("pageshow", () => markSeason());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) markSeason();
    });
    setInterval(() => markSeason(), 60000);
    function addContents() {
      markSeason();

      const area = $("screen");
      area.classList.add("withtoc");
      const aside = document.createElement("aside");
      aside.id = "contents";
      aside.setAttribute("aria-label", "이 페이지 목차");
      let links = "";
      for (const el of [$("title"), ...$("body").children]) {
        let label =
          el.id === "title"
            ? "기본 정보"
            : el.tagName === "H2"
            ? el.textContent
            : el.matches(".harvest")
            ? "꽃과 열매 이야기"
            : el.matches(".petCard")
            ? "반려동물 독성"
            : el.matches(".feeding")
            ? "비료 관리"
            : el.matches(".ng")
            ? "농사로 재배 정보"
            : el.matches(".olivebox")
            ? "품종 찾기"
            : el.matches(".poll")
            ? "수분과 결실"
            : el.matches(".tray")
            ? "개화와 생장"
            : el.matches(".seedlink")
            ? "씨앗 발아"
            : el.matches(".section")
            ? "관련 영상"
            : el.matches(".sources")
            ? "참고 자료 및 저작권"
            : "";
        if (!label) continue;
        let n = tocItems.push(el) - 1;
        links += '<button onclick="jumpTo(' + n + ')">' + label + "</button>";
      }
      aside.innerHTML =
        '<button class="fold" aria-expanded="false" onclick="toggleMenu()"><span aria-hidden="true" class="tocIcon">☰</span><span class="tocName">기본 정보</span><span aria-hidden="true" class="tocArrow">⌄</span></button><b>이 페이지 목차</b><div>' +
        links +
        "</div>";
      area.insertBefore(aside, $("body"));
      markPosition();
    }
    function toggleMenu() {
      let aside = $("contents"),
        open = aside.classList.toggle("expanded");
      aside.firstChild.setAttribute("aria-expanded", String(open));
      aside.querySelector(".tocArrow").textContent = open ? "⌃" : "⌄";
      if (open) {
        const item = aside.querySelector("[aria-current]");
        if (item) item.parentNode.scrollTop = item.offsetTop - 40;
      }
    }
    function tocOffset() {
      return innerWidth >= 1100
        ? 32
        : $("contents").querySelector(".fold").offsetHeight + 10;
    }
    function jumpTo(n) {
      const aside = $("contents");
      if (aside.classList.contains("expanded")) toggleMenu();
      const el = tocItems[n];
      if (el.matches(".sources")) el.open = true;
      const top = scrollY + el.getBoundingClientRect().top - tocOffset();
      window.scrollTo({ top, behavior: "instant" });
      aside.jump = { n, y: scrollY };
      markPosition();
    }
    function markPosition() {
      const aside = $("contents");
      if (!aside || !tocItems.length) return;
      const edge = tocOffset() + 1;
      let active = 0;
      tocItems.forEach((el, n) => {
        if (el.getBoundingClientRect().top <= edge) active = n;
      });
      if (
        scrollY > 0 &&
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      )
        active = tocItems.length - 1;
      if (aside.jump?.y === scrollY) active = aside.jump.n;
      else aside.jump = null;
      if (aside.activeIndex === active) return;
      aside.activeIndex = active;
      const buttons = aside.querySelectorAll("div button");
      buttons.forEach((btn, n) => {
        if (n === active) btn.setAttribute("aria-current", "location");
        else btn.removeAttribute("aria-current");
      });
      const title = buttons[active].textContent;
      aside.querySelector(".tocName").textContent = title;
      aside
        .querySelector(".fold")
        .setAttribute("aria-label", "이 페이지 목차, 현재 위치 " + title);
    }
    addEventListener("scroll", markPosition, { passive: true });
    addEventListener("resize", markPosition);
    document.addEventListener(
      "toggle",
      (e) => {
        if (e.target.closest("#body")) markPosition();
      },
      true
    );
    const hydPic =
      "images/compare-hydrangea.webp";
    function compareHub() {
      show(
        "우리 집 식물 품종 찾기",
        '<p>식물 이름을 선택하고 눈에 보이는 특징을 비교해 보세요.</p><div class="obs">' +
          [20, ...Object.keys(types).map(Number)]
            .map(
              (i) =>
                '<button class="line" onclick="openTrait(' +
                i +
                ')">' +
                (i === 100
                  ? '<img class="thumb" alt="" src="' + hydPic + '">'
                  : thumb(i)) +
                "<span>" +
                (i === 20 ? "올리브나무" : types[i][0]) +
                "<small>" +
                (i === 20
                  ? "잎 길이와 열매 모양"
                  : types[i][1] + " · " + types[i][2]) +
                "</small></span>›</button>"
            )
            .join("") +
          "</div>"
      );
      $("body").insertAdjacentHTML(
        "beforeend",
        '<details class=sources><summary>수국 사진 출처</summary><div><b>식물 사진</b>kishimoto_toshio · <a href="https://commons.wikimedia.org/wiki/File:(Natural)_Hydrangea_macrophylla,_Oshima,_Shizuoka,_Japan_07.jpg" rel="noopener noreferrer" target="_blank">File:(Natural)_Hydrangea_macrophylla,_Oshima,_Shizuoka,_Japan_07.jpg ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0" rel="noopener noreferrer" target="_blank">CC BY 4.0 ↗</a><small>WebP 변환 및 크기 조정 · 목록에서 일부 잘림</small></div></details>'
      );
    }
    function openTrait(i) {
      if (i === 100) go("hydra");
      else view(i);
      if (i === 20) document.querySelector(".finder").open = true;
      document.querySelector("#body .olivebox").scrollIntoView();
    }

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    series.innerHTML = labSamples.map(labCard).join("");
    home29();
    window.onpopstate = (e) => {
      rememberList();
      currentRoute = location.hash;
      visit = e.state?.id || 0;
      trail = e.state?.stack || [];
      restoring = listMemory.get(visit);
      route();
    };
    route();
    document.body.classList.add("ready");
  
