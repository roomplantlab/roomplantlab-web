"use strict";

const $ = id => document.getElementById(id);

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

const storageKey = "roomplantlab-test-v2";

const initialState = {
  bookmarks: [],
  posts: [],
  records: [],
  checklist: {},
  lastChapter: "light"
};

let state;

try {
  state = {
    ...initialState,
    ...JSON.parse(localStorage.getItem(storageKey) || "{}")
  };
} catch {
  state = structuredClone(initialState);
}

let selectedPhoto = null;
let currentFilter = "전체";
let currentCategory = "전체";
let toastTimer;
let photoLoading = false;
let photoVersion = 0;

function today() {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function uid() {
  return globalThis.crypto?.randomUUID?.()
    || Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("toast").hidden = true;
  }, 2800);
}

function updateState(mutator) {
  const next = structuredClone(state);

  mutator(next);

  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    toast("저장 공간이 부족하거나 브라우저 저장이 제한되어 있습니다.");
    return false;
  }
}


/* 이미지 처리 */

function imageBox(item) {
  return `
    <div class="plant-image">
      <img
        src="${escapeHTML(item.image)}"
        alt="${escapeHTML(item.name || item.title)}"
        loading="lazy"
        data-fallback="${escapeHTML(item.icon || "🌿")}">
    </div>
  `;
}

document.addEventListener("error", event => {
  const img = event.target;

  if (
    img instanceof HTMLImageElement &&
    img.dataset.fallback
  ) {
    img.parentElement.textContent = img.dataset.fallback;
  }
}, true);


/* 식물 카드 */

function plantCard(plant) {
  const saved = state.bookmarks.includes(plant.id);

  return `
    <article class="plant-card">

      <a href="#plant-detail/${plant.id}">
        ${imageBox(plant)}

        <h3>${escapeHTML(plant.name)}</h3>

        <p>${escapeHTML(plant.latin)}</p>
      </a>

      <button
        class="save-button ${saved ? "saved" : ""}"
        data-bookmark="${plant.id}"
        aria-label="책갈피 저장"
        aria-pressed="${saved}">
        ${saved ? "★" : "☆"}
      </button>

    </article>
  `;
}

function renderPlants() {
  $("home-plants").innerHTML =
    PLANTS.slice(0, 4).map(plantCard).join("");

  const filtered = PLANTS.filter(plant =>
    currentFilter === "전체" ||
    plant.level === currentFilter ||
    plant.tags.includes(currentFilter)
  );

  $("catalog-list").innerHTML =
    filtered.map(plantCard).join("");

  const saved = PLANTS.filter(plant =>
    state.bookmarks.includes(plant.id)
  );

  $("bookmark-list").innerHTML =
    saved.length
      ? saved.map(plantCard).join("")
      : `<div class="empty">
          저장한 식물이 없습니다.
         </div>`;
}


/* 식물 상세 */

function renderPlantDetail(id) {
  const plant = PLANTS.find(item => item.id === id);

  if (!plant) {
    $("plant-content").textContent = "식물 정보가 없습니다.";
    return;
  }

  $("plant-content").innerHTML = `
    <div class="detail-layout">

      ${imageBox(plant)}

      <div>

        <h1 class="page-title">
          ${escapeHTML(plant.name)}
        </h1>

        <p>${escapeHTML(plant.latin)}</p>

        <div class="info-box">

          <div class="info-row">
            <span>빛</span>
            <strong>${escapeHTML(plant.light)}</strong>
          </div>

          <div class="info-row">
            <span>물주기</span>
            <strong>${escapeHTML(plant.water)}</strong>
          </div>

          <div class="info-row">
            <span>관리 난이도</span>
            <strong>${escapeHTML(plant.level)}</strong>
          </div>

        </div>

        <button class="btn primary"
                data-register="${plant.id}">
          내 식물 기록하기
        </button>

      </div>

    </div>

    <div class="card">
      <h2>이렇게 키워보세요</h2>

      <p>${escapeHTML(plant.tip)}</p>

      <ul>
        ${plant.care.map(item =>
          `<li>${escapeHTML(item)}</li>`
        ).join("")}
      </ul>
    </div>

    <div class="section">
      <h2>관련 증상 확인하기</h2>

      <div class="guide-grid">
        ${GUIDES.map(guideCard).join("")}
      </div>
    </div>
  `;
}


/* 증상 가이드 */

function guideCard(guide) {
  return `
    <a href="#guide-detail/${guide.id}"
       class="guide-item">

      <span class="guide-icon">
        ${guide.icon}
      </span>

      ${escapeHTML(guide.name)}

    </a>
  `;
}

function renderGuides() {
  const html = GUIDES.map(guideCard).join("");

  $("home-guide").innerHTML = html;
  $("guide-list").innerHTML = html;
}

function renderGuideDetail(id) {
  const guide = GUIDES.find(item => item.id === id);

  if (!guide) {
    $("guide-content").textContent = "가이드가 없습니다.";
    return;
  }

  $("guide-content").innerHTML = `
    <div class="reader">

      <h1>${escapeHTML(guide.name)}</h1>

      <p>${escapeHTML(guide.description)}</p>

      ${guide.questions.map((question, index) => `
        <div class="question">

          <h3>
            ${index + 1}.
            ${escapeHTML(question.q)}
          </h3>

          <div class="answer-buttons">

            <button class="filter"
                    data-guide="${guide.id}"
                    data-question="${index}"
                    data-answer="yes">
              예
            </button>

            <button class="filter"
                    data-guide="${guide.id}"
                    data-question="${index}"
                    data-answer="no">
              아니요
            </button>

            <button class="filter"
                    data-guide="${guide.id}"
                    data-question="${index}"
                    data-answer="unknown">
              모르겠어요
            </button>

          </div>

          <div class="answer"
               id="answer-${index}"
               aria-live="polite"
               hidden></div>

        </div>
      `).join("")}

      <div class="notice">
        ${escapeHTML(guide.warning)}
      </div>

      <a href="#photo" class="btn primary">
        사진으로 상태 기록하기
      </a>

      ${
        ["yellow", "roots"].includes(guide.id)
          ? `<div class="section">
               <h2>관련 실제 재배 사례</h2>
               <a href="#story/${
                 guide.id === "yellow"
                   ? "yellow"
                   : "rootbound"
               }" class="btn secondary">
                 몬스테라 재배 기록 보기
               </a>
             </div>`
          : ""
      }

    </div>
  `;
}


/* 전자책 */

function renderBooks() {
  $("book-list").innerHTML = BOOKS.map((book, index) => {

    const done = book.checklist.filter((_, n) =>
      state.checklist[book.id + "-" + n]
    ).length;

    return `
      <a class="list-item" href="#chapter/${book.id}">

        <span class="blue-text">
          ${index + 1}장 · 실습 ${done}/${book.checklist.length}
        </span>

        <h3>${escapeHTML(book.title)}</h3>

        <p>${escapeHTML(book.intro)}</p>

      </a>
    `;
  }).join("");

  const current = BOOKS.findIndex(book =>
    book.id === state.lastChapter
  );

  $("continue-book").textContent =
    current > 0
      ? `${current + 1}장 이어 읽기`
      : "첫 장 읽기";
}

function renderChapter(id) {
  const index = BOOKS.findIndex(book => book.id === id);

  if (index === -1) {
    $("chapter-content").textContent = "해당 장이 없습니다.";
    return;
  }

  const book = BOOKS[index];

  updateState(next => {
    next.lastChapter = id;
  });

  $("chapter-content").innerHTML = `
    <span class="blue-text">
      첫 화분을 들인 날부터 · ${index + 1}장
    </span>

    <h1>${escapeHTML(book.title)}</h1>

    <p>${escapeHTML(book.intro)}</p>

    ${book.contents.map(content => `
      <h2>${escapeHTML(content.title)}</h2>
      <p>${escapeHTML(content.text)}</p>
    `).join("")}

    <div class="info-box">

      <h3>오늘 해볼 일</h3>

      ${book.checklist.map((task, n) => {

        const key = book.id + "-" + n;

        return `
          <label style="display:block;margin-top:12px">

            <input type="checkbox"
                   data-check="${key}"
                   ${state.checklist[key] ? "checked" : ""}>

            ${escapeHTML(task)}

          </label>
        `;
      }).join("")}

    </div>

    <div class="button-grid">

      <a class="btn secondary"
         href="${
           index > 0
             ? "#chapter/" + BOOKS[index - 1].id
             : "#book"
         }">
        ${index > 0 ? "이전 장" : "목차"}
      </a>

      <a class="btn primary"
         href="${
           index < BOOKS.length - 1
             ? "#chapter/" + BOOKS[index + 1].id
             : "#book"
         }">
        ${index < BOOKS.length - 1 ? "다음 장" : "목차로 돌아가기"}
      </a>

    </div>
  `;
}

$("continue-book").addEventListener("click", () => {
  location.hash = "#chapter/" + state.lastChapter;
});


/* 연구소 */

function storyCard(story) {
  return `
    <article class="plant-card">

      <a href="#story/${story.id}">
        ${imageBox(story)}

        <h3>${escapeHTML(story.title)}</h3>

        <p>${escapeHTML(story.description)}</p>
      </a>

    </article>
  `;
}

function renderLab() {
  const html = STORIES.map(storyCard).join("");

  $("home-lab").innerHTML = html;
  $("lab-list").innerHTML = html;
}

function validSocialURL(value, type) {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") return "";

    const host = url.hostname.replace(/^www\\./, "");

    const allowed = type === "instagram"
      ? ["instagram.com", "www.instagram.com"]
      : ["youtube.com", "www.youtube.com", "youtu.be"];

    return allowed.includes(host) ? url.href : "";
  } catch {
    return "";
  }
}

function renderStory(id) {
  const story = STORIES.find(item => item.id === id);

  if (!story) {
    $("story-content").textContent = "콘텐츠가 없습니다.";
    return;
  }

  const instagram = validSocialURL(
    story.instagram,
    "instagram"
  );

  const youtube = validSocialURL(
    story.youtube,
    "youtube"
  );

  $("story-content").innerHTML = `
    <h1>${escapeHTML(story.title)}</h1>

    ${imageBox(story)}

    <p style="margin-top:20px">
      ${escapeHTML(story.content)}
    </p>

    <div class="button-grid">

      <a class="btn secondary"
         target="_blank"
         rel="noopener noreferrer"
         href="${escapeHTML(
           instagram || "https://www.instagram.com/roomplantlab/"
         )}">

        ${instagram ? "Instagram 릴스" : "Instagram 채널"}

      </a>

      <a class="btn secondary"
         target="_blank"
         rel="noopener noreferrer"
         href="${escapeHTML(
           youtube || "https://www.youtube.com/@room_plant_lab"
         )}">

        ${youtube ? "YouTube 쇼츠" : "YouTube 채널"}

      </a>

    </div>

    <a href="#plant-detail/monstera"
       class="btn primary">
      몬스테라 키우기 알아보기
    </a>
  `;
}


/* 통합 검색 */

function searchContent(keyword) {
  const clean = value =>
    String(value).toLowerCase().replace(/\s/g, "");

  const term = clean(keyword);

  const items = [
    ...PLANTS.map(plant => ({
      title: plant.name,
      type: "식물 도감",
      text: JSON.stringify(plant),
      href: "#plant-detail/" + plant.id
    })),

    ...GUIDES.map(guide => ({
      title: guide.name,
      type: "증상 가이드",
      text: JSON.stringify(guide),
      href: "#guide-detail/" + guide.id
    })),

    ...BOOKS.map(book => ({
      title: book.title,
      type: "무료 전자책",
      text: JSON.stringify(book),
      href: "#chapter/" + book.id
    })),

    ...STORIES.map(story => ({
      title: story.title,
      type: "연구소",
      text: JSON.stringify(story),
      href: "#story/" + story.id
    }))
  ];

  const results = items.filter(item =>
    clean(item.text).includes(term)
  );

  $("search-description").textContent =
    '"' + keyword + '" 검색 결과 ' + results.length + "건";

  $("search-results").innerHTML =
    results.length
      ? results.map(item => `
          <a href="${item.href}" class="list-item">
            <span class="blue-text">${item.type}</span>
            <h3>${escapeHTML(item.title)}</h3>
          </a>
        `).join("")
      : `<div class="empty">
          검색 결과가 없습니다.
         </div>`;
}

$("search-form").addEventListener("submit", event => {
  event.preventDefault();

  const keyword = $("search-input").value.trim();

  if (!keyword) {
    toast("검색어를 입력해 주세요.");
    return;
  }

  location.hash = "#search/" + encodeURIComponent(keyword);
});


/* 사진 압축 */

async function compressImage(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("이미지를 선택해 주세요.");
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error("20MB 이하의 사진을 선택해 주세요.");
  }

  const url = URL.createObjectURL(file);

  try {
    const image = new Image();

    image.src = url;

    await image.decode();

    const scale = Math.min(
      1,
      800 / Math.max(image.width, image.height)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.7);

  } finally {
    URL.revokeObjectURL(url);
  }
}

function safePhoto(src) {
  return typeof src === "string" &&
    /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(src)
      ? src
      : "";
}


/* 사진 기록 */

$("camera-button").addEventListener("click", () => {
  $("camera-input").click();
});

$("album-button").addEventListener("click", () => {
  $("album-input").click();
});

async function handlePhoto(event) {
  const file = event.target.files[0];

  if (!file) return;

  const version = ++photoVersion;

  photoLoading = true;
  selectedPhoto = null;

  $("photo-preview").hidden = true;

  try {
    const photo = await compressImage(file);

    if (version !== photoVersion) return;

    selectedPhoto = photo;

    $("photo-preview").src = selectedPhoto;
    $("photo-preview").hidden = false;

    toast("잎과 줄기, 흙이 잘 보이는지 확인해 주세요.");

  } catch (error) {
    toast(error.message);

  } finally {
    if (version === photoVersion) {
      photoLoading = false;
    }

    event.target.value = "";
  }
}

$("camera-input").addEventListener("change", handlePhoto);
$("album-input").addEventListener("change", handlePhoto);

$("photo-date").value = today();

$("photo-form").addEventListener("submit", event => {
  event.preventDefault();

  if (photoLoading) {
    toast("사진을 처리하고 있습니다.");
    return;
  }

  if (!selectedPhoto) {
    toast("사진을 먼저 선택해 주세요.");
    return;
  }

  const name = $("photo-name").value.trim();

  if (!name) {
    toast("식물 이름을 입력해 주세요.");
    return;
  }

  const record = {
    id: uid(),
    name,
    photo: selectedPhoto,
    date: $("photo-date").value,
    nextDate: $("next-date").value,
    note: $("photo-note").value.trim()
  };

  const saved = updateState(next => {
    next.records.push(record);
  });

  if (!saved) return;

  $("photo-form").reset();
  $("photo-date").value = today();

  $("photo-preview").hidden = true;
  $("photo-preview").removeAttribute("src");

  selectedPhoto = null;

  renderMyPlants();

  location.hash = "#my";

  toast("식물 기록을 저장했습니다.");
});


function renderMyPlants() {
  const records = [...state.records]
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));

  $("my-plants").innerHTML = records.length
    ? records.map(record => `

        <article class="plant-card">

          <div class="plant-image">
            <img
              src="${safePhoto(record.photo)}"
              alt="${escapeHTML(record.name)}">
          </div>

          <h3>${escapeHTML(record.name)}</h3>

          <p>${escapeHTML(record.date)}</p>

          <p>${escapeHTML(record.note)}</p>

          <button
            class="btn secondary"
            data-repeat="${escapeHTML(record.id)}"
            style="margin-top:10px">
            다시 기록
          </button>

          <button
            class="btn danger"
            data-delete-record="${escapeHTML(record.id)}"
            style="margin-top:10px">
            삭제
          </button>

        </article>

      `).join("")
    : `<div class="empty">
        첫 번째 식물 사진을 등록해 보세요.
       </div>`;

  const schedules = records
    .filter(record => record.nextDate)
    .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

  $("schedule-list").innerHTML = schedules.length
    ? schedules.map(record => `

        <div class="info-row">

          <div>
            <strong>${escapeHTML(record.name)}</strong>

            <p>${escapeHTML(record.nextDate)}</p>

            <p>
              ${
                record.nextDate <= today()
                  ? "흙 상태 확인이 필요해요."
                  : "흙 상태 점검 예정"
              }
            </p>
          </div>

          <button class="btn secondary"
                  data-done="${escapeHTML(record.id)}">
            확인 완료
          </button>

        </div>

      `).join("")
    : `<p>등록된 점검 일정이 없습니다.</p>`;
}


/* 커뮤니티 */

$("post-form").addEventListener("submit", async event => {
  event.preventDefault();

  const submit = event.currentTarget.querySelector(
    'button[type="submit"]'
  );

  const title = $("post-title").value.trim();
  const body = $("post-body").value.trim();
  const file = $("post-photo").files[0];

  if (!title || !body) {
    toast("제목과 내용을 입력해 주세요.");
    return;
  }

  submit.disabled = true;

  try {
    const photo = file ? await compressImage(file) : "";

    const post = {
      id: uid(),
      category: $("post-category").value,
      title,
      body,
      photo,
      date: today(),
      liked: false,
      comments: []
    };

    if (!updateState(next => next.posts.unshift(post))) {
      return;
    }

    $("post-form").reset();

    currentCategory = "전체";

    document.querySelectorAll("[data-category]")
      .forEach(button => {
        button.classList.toggle(
          "active",
          button.dataset.category === "전체"
        );
      });

    renderPosts();

    toast("게시글을 등록했습니다.");

  } catch (error) {
    toast(error.message);

  } finally {
    submit.disabled = false;
  }
});

function renderPosts() {
  const posts = state.posts.filter(post =>
    currentCategory === "전체" ||
    post.category === currentCategory
  );

  $("post-list").innerHTML = posts.length
    ? posts.map(post => `

      <article class="card">

        <span class="blue-text">
          ${escapeHTML(post.category)}
        </span>

        <h3>${escapeHTML(post.title)}</h3>

        <p>${escapeHTML(post.date)}</p>

        ${
          safePhoto(post.photo)
            ? `<img
                class="post-image"
                src="${safePhoto(post.photo)}"
                alt="게시글 사진">`
            : ""
        }

        <p class="post-content">${escapeHTML(post.body)}</p>

        <div class="post-actions">

          <button class="btn secondary"
                  data-like="${escapeHTML(post.id)}">

            ${post.liked ? "♥" : "♡"}
            좋아요 ${post.liked ? 1 : 0}

          </button>

          <span>댓글 ${post.comments.length}</span>

          <button data-delete-post="${escapeHTML(post.id)}">
            삭제
          </button>

        </div>

        ${post.comments.map(comment => `
          <div class="comment">
            <strong>나</strong>
            <p>${escapeHTML(comment)}</p>
          </div>
        `).join("")}

        <form class="button-grid"
              data-comment-form="${escapeHTML(post.id)}">

          <input class="comment-input"
                 name="comment"
                 maxlength="300"
                 required
                 placeholder="댓글 작성">

          <button class="btn secondary" type="submit">
            등록
          </button>

        </form>

      </article>

    `).join("")
    : `<div class="empty">
        아직 게시글이 없습니다.<br>
        첫 번째 이야기를 남겨주세요.
       </div>`;
}

document.addEventListener("submit", event => {
  const form = event.target.closest("[data-comment-form]");

  if (!form) return;

  event.preventDefault();

  const text = form.elements.comment.value.trim();

  if (!text) return;

  const id = form.dataset.commentForm;

  if (updateState(next => {
    const post = next.posts.find(item => item.id === id);
    if (post) post.comments.push(text);
  })) {
    renderPosts();
  }
});


/* 공통 클릭 이벤트 */

document.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  const data = button.dataset;

  if (data.bookmark) {
    const id = data.bookmark;

    const saved = state.bookmarks.includes(id);

    if (updateState(next => {
      next.bookmarks = saved
        ? next.bookmarks.filter(item => item !== id)
        : [...next.bookmarks, id];
    })) {
      renderPlants();

      toast(saved
        ? "책갈피를 해제했습니다."
        : "책갈피에 저장했습니다.");
    }

    return;
  }

  if (data.filter) {
    currentFilter = data.filter;

    document.querySelectorAll("[data-filter]")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    renderPlants();
    return;
  }

  if (data.category) {
    currentCategory = data.category;

    document.querySelectorAll("[data-category]")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    renderPosts();
    return;
  }

  if (data.search) {
    $("search-input").value = data.search;

    location.hash =
      "#search/" + encodeURIComponent(data.search);

    return;
  }

  if (data.answer) {
    const guide = GUIDES.find(
      item => item.id === data.guide
    );

    const question = guide?.questions[Number(data.question)];

    if (!question) return;

    const answer = $("answer-" + data.question);

    answer.hidden = false;

    answer.textContent =
      data.answer === "unknown"
        ? "현재 상태를 확인한 후 다시 선택해 주세요."
        : question[data.answer];

    button.parentElement.querySelectorAll("button")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    return;
  }

  if (data.register) {
    const plant = PLANTS.find(
      item => item.id === data.register
    );

    if (plant) {
      $("photo-name").value = plant.name;
      location.hash = "#photo";
    }

    return;
  }

  if (data.repeat) {
    const record = state.records.find(
      item => item.id === data.repeat
    );

    if (record) {
      $("photo-name").value = record.name;
      location.hash = "#photo";
    }

    return;
  }

  if (data.done) {
    if (updateState(next => {
      const record = next.records.find(
        item => item.id === data.done
      );

      if (record) record.nextDate = "";
    })) {
      renderMyPlants();
      toast("점검 완료 처리했습니다.");
    }

    return;
  }

  if (data.deleteRecord) {
    if (!confirm("이 식물 기록을 삭제할까요?")) return;

    if (updateState(next => {
      next.records = next.records.filter(
        item => item.id !== data.deleteRecord
      );
    })) {
      renderMyPlants();
    }

    return;
  }

  if (data.like) {
    if (updateState(next => {
      const post = next.posts.find(
        item => item.id === data.like
      );

      if (post) post.liked = !post.liked;
    })) {
      renderPosts();
    }

    return;
  }

  if (data.deletePost) {
    if (!confirm("게시글을 삭제할까요?")) return;

    if (updateState(next => {
      next.posts = next.posts.filter(
        item => item.id !== data.deletePost
      );
    })) {
      renderPosts();
    }
  }
});


/* 전자책 체크리스트 */

document.addEventListener("change", event => {
  const input = event.target;

  if (!input.dataset.check) return;

  const checked = input.checked;

  if (!updateState(next => {
    next.checklist[input.dataset.check] = checked;
  })) {
    input.checked = !checked;
  }

  renderBooks();
});


/* 페이지 전환 */

const availablePages = [
  "home",
  "search",
  "catalog",
  "plant-detail",
  "guide",
  "guide-detail",
  "book",
  "chapter",
  "lab",
  "story",
  "community",
  "my",
  "photo",
  "bookmark"
];

function route() {
  const hash = location.hash.slice(1);

  const slash = hash.indexOf("/");

  const rawPage = slash === -1
    ? hash
    : hash.slice(0, slash);

  let id = slash === -1
    ? ""
    : hash.slice(slash + 1);

  const page = availablePages.includes(rawPage)
    ? rawPage
    : "home";

  document.querySelectorAll(".page").forEach(section => {
    section.hidden = section.id !== page;
  });

  const parents = {
    "plant-detail": "catalog",
    "guide-detail": "guide",
    "chapter": "book",
    "story": "lab",
    "photo": "my"
  };

  const activePage = parents[page] || page;

  document.querySelectorAll(".navigation a")
    .forEach(link => {
      const active =
        link.getAttribute("href") === "#" + activePage;

      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

  switch (page) {
    case "plant-detail":
      renderPlantDetail(id);
      break;

    case "guide-detail":
      renderGuideDetail(id);
      break;

    case "chapter":
      renderChapter(id);
      break;

    case "story":
      renderStory(id);
      break;

    case "search":
      try {
        id = decodeURIComponent(id);
      } catch {
        id = "";
      }

      searchContent(id);
      break;

    case "book":
      renderBooks();
      break;

    case "my":
      renderMyPlants();
      break;

    case "community":
      renderPosts();
      break;

    case "bookmark":
    case "catalog":
      renderPlants();
      break;
  }

  window.scrollTo({
    top: 0,
    behavior: "instant"
  });
}


/* 최초 실행 */

window.addEventListener("hashchange", route);

renderPlants();
renderGuides();
renderBooks();
renderLab();
renderPosts();
renderMyPlants();
route();