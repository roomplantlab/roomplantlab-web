/* ==========================================
   ROOMPLANTLAB V33
   공통 실행 및 데이터 로딩
   v33/js/app.js
========================================== */

(() => {
  "use strict";

  const VERSION = "33.0.0";

  const CONFIG = {
    plants: "./data/plants.json",
    content: "./data/content.json",
    screens: "./js/screens.js"
  };

  /* 데이터 불러오기 */

  async function loadJSON(url) {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `데이터 로딩 실패 ${response.status} ${url}`
      );
    }

    return response.json();
  }

  /* 화면 기능 불러오기 */

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src = url;
      script.async = false;

      script.onload = resolve;

      script.onerror = () => {
        reject(new Error(`스크립트 로딩 실패 ${url}`));
      };

      document.body.appendChild(script);
    });
  }

  /* 맞춤 추천 및 증상 체크 인터랙션 */

  function setupQuestionInteraction() {
    const selector = [
      ".qOptions button",
      ".qa29 div button",
      ".quiz-options button"
    ].join(",");

    function clearHover() {
      document
        .querySelectorAll(".mouseOver")
        .forEach((button) => {
          button.classList.remove("mouseOver");
        });
    }

    document.addEventListener("pointermove", (event) => {

      if (event.pointerType !== "mouse") {
        return;
      }

      const button = event.target.closest(selector);

      if (button) {
        button.classList.add("mouseOver");
      }

    });

    document.addEventListener("pointerout", (event) => {

      const button = event.target.closest(selector);

      if (
        button &&
        !button.contains(event.relatedTarget)
      ) {
        button.classList.remove("mouseOver");
      }

    });

    document.addEventListener(
      "pointerdown",
      clearHover,
      true
    );

    document.addEventListener(
      "touchstart",
      clearHover,
      { passive: true }
    );

    window.addEventListener(
      "popstate",
      clearHover
    );

    window.addEventListener(
      "hashchange",
      clearHover
    );
  }

  /* 하단 탭바 활성 상태 확인 */

  function setupMobileNavigation() {

    const nav = document.querySelector(".mobile");

    if (!nav) {
      return;
    }

    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "하단 주요 메뉴");

    function syncNavigation() {

      const buttons = nav.querySelectorAll("button");

      buttons.forEach((button) => {

        const current =
          button.getAttribute("aria-current") === "page";

        button.classList.toggle("active", current);

      });

    }

    const observer = new MutationObserver(() => {
      syncNavigation();
    });

    observer.observe(nav, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current"]
    });

    syncNavigation();
  }

  /* 로딩 실패 안내 */

  function showError(error) {

    console.error("[RoomPlantLab v33]", error);

    document.body.classList.add("v33-error");

    const loading = document.getElementById("v33Loading");

    if (!loading) {
      return;
    }

    loading.replaceChildren();

    const title = document.createElement("strong");

    title.textContent =
      "식물 정보를 불러오지 못했어요.";

    const description = document.createElement("p");

    description.textContent =
      "잠시 후 다시 시도해 주세요. 아래에서 간편 보기를 이용할 수 있어요.";

    const retry = document.createElement("button");

    retry.type = "button";
    retry.className = "primary";
    retry.textContent = "다시 불러오기";

    retry.addEventListener("click", () => {
      window.location.reload();
    });

    loading.append(title, description, retry);
  }

  /* 서비스 실행 */

  async function initialize() {

    try {

      setupQuestionInteraction();

      const [plants, content] = await Promise.all([
        loadJSON(CONFIG.plants),
        loadJSON(CONFIG.content)
      ]);

       // 반려동물 독성 정보 불러오기
const pets = await fetch("./data/pets.json")
  .then(response => {
    if (!response.ok) {
      throw new Error(
        "pets.json HTTP 오류: " + response.status
      );
    }

    return response.json();
  })
  .then(data => {
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      throw new Error("pets.json 데이터 형식 오류");
    }

    console.info(
      "[RoomPlantLab] 반려동물 정보 로딩 완료:",
      Object.keys(data).length + "종"
    );

    return data;
  })
  .catch(error => {
    console.error(
      "[RoomPlantLab] 반려동물 정보 로딩 실패",
      error
    );

    return {};
  });
       
      if (!Array.isArray(plants) || plants.length === 0) {
        throw new Error("식물 데이터가 없습니다.");
      }

      if (!Array.isArray(content.entries)) {
        throw new Error("콘텐츠 데이터가 올바르지 않습니다.");
      }

      window.rplData = {
        ...content,
        plants,
        pets
      };

      await loadScript(CONFIG.screens);

      if (!document.body.classList.contains("ready")) {
        throw new Error("화면 초기화에 실패했습니다.");
      }

      setupMobileNavigation();

      console.info(
        `[RoomPlantLab] v${VERSION} 실행 완료`
      );

      console.info(
        `[RoomPlantLab] 식물 ${plants.length}종 로딩 완료`
      );

    } catch (error) {

      showError(error);

    }

  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );

  } else {

    initialize();

  }

})();
