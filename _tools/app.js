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
  const clean = (q) => q.toLowerCase().replace(/[\s·.?!,]+/g, "");
  // Only names from the public catalog or this curated list can leave the browser.
  const missingCandidates = [
    "몬스테라 알보",
    "몬스테라 타이콘스텔레이션",
    "율마",
    "안개꽃",
    "스투키",
    "미모사",
    "수국",
    "동백나무",
    "고사리",
    "무화과나무",
    "로즈제라늄",
    "튤립",
    "스테비아",
    "애플민트",
    "바오밥나무",
    "시클라멘",
  ];
  const safeNames = new Map();
  for (const x of missingCandidates) safeNames.set(clean(x), x);
  for (const p of plants) {
    for (const x of [p.name, p.latin, ...p.alias.split(/[,·]/)])
      if (x.trim()) safeNames.set(clean(x), p.name);
  }
  for (const x of [
    "몬스테라",
    "잎 변색",
    "분갈이",
    "과습",
    "물주기",
    "노란잎",
    "갈변",
    "응애",
    "뿌리파리",
  ])
    safeNames.set(clean(x), x);
  let lastQuery = "",
    started = false,
    finished = false;
  function reportSearch(q, n, source) {
    const v = clean(q);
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
      v = clean(q),
      wrap = by("found");
    const items = entries.filter((a) =>
      savedOnly
        ? saved.includes(a.key)
        : clean(a.title + " " + a.group + " " + a.text).includes(v)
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
    if (clean(e.target.value) !== lastQuery) lastQuery = "";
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
      if (clean(localQuery.value) !== trackedTerm) {
        trackedTerm = "";
      }

      catalogFilter(Number($('[data-cat][aria-pressed="true"]').dataset.cat));
    });

    // Enter 및 검색 버튼 중복 집계 방지
    localQuery.form.addEventListener("submit", () => {
      trackedTerm = clean(localQuery.value);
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

      const term = clean(localQuery.value);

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
  if (localQuery)
    localQuery.addEventListener("input", () =>
      catalogFilter(Number($('[data-cat][aria-pressed="true"]').dataset.cat))
    );
  function catalogFilter(i) {
    const term = clean(localQuery?.value || "");
    let n = 0;
    all("[data-cat]").forEach((b) =>
      b.setAttribute("aria-pressed", Number(b.dataset.cat) === i)
    );
    all("[data-spec]").forEach((el) => {
      const p = plants.find((p) => p.id === el.dataset.spec);
      el.hidden =
        !clean([p.name, p.latin, p.alias].join(" ")).includes(term) ||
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
