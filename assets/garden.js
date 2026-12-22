(() => {
  "use strict";
  const SYMPTOMS = {
    healthy: "특별한 이상 없음",
    yellow: "잎이 노래짐",
    brown: "잎 끝 갈변",
    droop: "잎이 처짐",
    dry: "흙이 너무 빨리 마름",
    wet: "흙이 계속 젖어 있음",
    roots: "뿌리가 밖으로 나옴",
    pest: "반점·해충 의심",
  };
  const MOISTURE = {
    unknown: "미확인",
    dry: "건조한 편",
    moist: "촉촉함",
    wet: "지나치게 축축함",
  };
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[c])
    );
  const uid = () =>
    globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) + Math.random().toString(36).slice(2);
  const fresh = () => ({ plants: [], records: [], posts: [], media: null });
  let state = fresh(),
    db = null,
    persistent = false,
    saving = Promise.resolve();
  let selectedPlant = null,
    draft = null,
    diagnosisPhoto = null,
    postPhoto = null,
    filter = "all";
  let photoLoading = false,
    postLoading = false,
    toastTimer;
  let analysisController = null,
    photoGeneration = 0,
    analysisBusy = false,
    aiSaving = false;
  let aiEndpoint = "",
    aiCode = "";
  try {
    aiEndpoint = localStorage.getItem("roomplantlab-ai-endpoint") || "";
    aiCode = sessionStorage.getItem("roomplantlab-ai-code") || "";
  } catch {}

  const localDate = (d = new Date()) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  const localDateTime = () => {
    const d = new Date();
    return (
      localDate(d) +
      "T" +
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0")
    );
  };
  const plusDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + Number(n));
    return localDate(d);
  };
  const displayDate = (v) =>
    v ? v.slice(0, 10).replaceAll("-", ".") : "미설정";
  const dateTime = (v) =>
    v ? v.replace("T", " ").slice(0, 16).replaceAll("-", ".") : "";
  const plantById = (id) => state.plants.find((p) => p.id === id);
  const recordsFor = (id) =>
    state.records
      .filter((r) => r.plantId === id)
      .reverse()
      .sort((a, b) => b.at.localeCompare(a.at));
  function toast(message) {
    $("toast").textContent = message;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("toast").hidden = true), 4200);
  }
  function showError(id, message = "") {
    $(id).textContent = message;
  }
  function initDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
      let req = indexedDB.open("roomplantlab-mvp", 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("data");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("IndexedDB blocked"));
    });
  }
  function getStored() {
    return new Promise((res, rej) => {
      let tx = db.transaction("data", "readonly"),
        r = tx.objectStore("data").get("state");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  let initReady, channel;
  try {
    channel = new BroadcastChannel("roomplantlab-records");
  } catch {}
  const validStore = (s) =>
    !!s &&
    Array.isArray(s.plants) &&
    Array.isArray(s.records) &&
    Array.isArray(s.posts);
  function change(mutator) {
    const op = saving
      .catch(() => {})
      .then(async () => {
        await initReady;
        if (!persistent) {
          const next = structuredClone(state);
          mutator(next);
          state = next;
        } else {
          const next = await new Promise((resolve, reject) => {
            const tx = db.transaction("data", "readwrite"),
              store = tx.objectStore("data"),
              read = store.get("state");
            let current;
            read.onsuccess = () => {
              try {
                current = read.result ?? fresh();
                if (!validStore(current))
                  throw new Error("기존 데이터 형식을 확인해 주세요.");
                mutator(current);
                store.put(current, "state");
              } catch (err) {
                tx.abort();
                reject(err);
              }
            };
            tx.oncomplete = () => resolve(current);
            tx.onabort = () =>
              reject(tx.error || new Error("저장을 중단했습니다."));
          });
          state = next;
          try {
            channel?.postMessage("refresh");
          } catch {}
        }
        renderAll();
      });
    saving = op;
    return op;
  }
  function refreshRecords() {
    if (!persistent) return;
    saving = saving
      .catch(() => {})
      .then(async () => {
        const data = await getStored();
        if (validStore(data)) {
          state = data;
          renderAll();
        }
      })
      .catch(() => toast("다른 탭의 변경 사항을 불러오지 못했어요."));
  }
  if (channel) channel.onmessage = refreshRecords;
  else window.addEventListener("focus", refreshRecords);
  async function photoFrom(file) {
    if (!file || !file.type.startsWith("image/"))
      throw new Error("이미지 파일을 선택해 주세요.");
    if (file.size > 25 * 1024 * 1024)
      throw new Error("25MB 이하의 사진을 선택해 주세요.");
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      let scale = Math.min(
        1,
        1100 / Math.max(img.naturalWidth, img.naturalHeight)
      );
      let canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let data = canvas.toDataURL("image/jpeg", 0.79);
      if (data.length > 1_950_000) data = canvas.toDataURL("image/jpeg", 0.55);
      if (data.length > 1_950_000)
        throw new Error(
          "사진 용량이 너무 큽니다. 작은 사진으로 시도해 주세요."
        );
      // 사진의 저장 크기만 줄이며 식물 상태를 이미지 픽셀로 추측하지 않습니다.
      return { data, width: canvas.width, height: canvas.height };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function imageHTML(photo, alt, cls = "") {
    return photo?.data &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo.data)
      ? '<img class="' +
          cls +
          '" src="' +
          photo.data +
          '" alt="' +
          esc(alt) +
          '" loading="lazy">'
      : "";
  }
  // Community upload remains entirely local.
  $("post-photo").addEventListener("change", async () => {
    const file = $("post-photo").files[0];
    postPhoto = null;
    postLoading = !!file;
    $("post-preview").hidden = true;
    $("post-preview").removeAttribute("src");
    showError("post-error");
    if (!file) return;
    try {
      const photo = await photoFrom(file);
      if ($("post-photo").files[0] !== file) return;
      postPhoto = photo;
      $("post-record").value = "";
      $("post-preview").src = photo.data;
      $("post-preview").hidden = false;
    } catch (e) {
      if ($("post-photo").files[0] === file) {
        showError("post-error", e.message);
        $("post-photo").value = "";
      }
    } finally {
      if ($("post-photo").files[0] === file || !$("post-photo").files.length)
        postLoading = false;
    }
  });
  $("post-record").addEventListener("change", () => {
    if ($("post-record").value) {
      postPhoto = null;
      $("post-photo").value = "";
      $("post-preview").hidden = true;
      postLoading = false;
    }
  });
  function normalizeWorkerURL(value) {
    try {
      const u = new URL(value.trim());
      if (
        u.protocol !== "https:" ||
        !u.hostname.endsWith(".workers.dev") ||
        u.username ||
        u.password ||
        u.port ||
        u.search ||
        u.hash ||
        !["/", "/analyze", "/analyze/"].includes(u.pathname)
      )
        return "";
      return u.origin + "/analyze";
    } catch {
      return "";
    }
  }
  aiEndpoint = normalizeWorkerURL(aiEndpoint);
  function updateAIConnection() {
    $("ai-connection-status").textContent =
      aiEndpoint && aiCode
        ? "AI 연결 정보 설정됨 · 개인 테스트"
        : "AI 연결 설정 필요";
  }
  function openAISettings() {
    $("ai-worker-url").value = aiEndpoint;
    $("ai-access-code").value = "";
    showError("ai-config-error");
    $("ai-settings-dialog").showModal();
  }
  $("open-ai-settings").addEventListener("click", openAISettings);
  $("ai-settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    showError("ai-config-error");
    const endpoint = normalizeWorkerURL($("ai-worker-url").value),
      entered = $("ai-access-code").value;
    const code = entered || (endpoint === aiEndpoint ? aiCode : "");
    if (!endpoint) {
      showError(
        "ai-config-error",
        "https://…workers.dev 주소를 입력해 주세요."
      );
      return;
    }
    if (!/^[\x21-\x7E]{16,256}$/.test(code)) {
      showError(
        "ai-config-error",
        "16자 이상의 공백 없는 영문·숫자·기호 테스트 비밀번호를 입력하세요."
      );
      return;
    }
    aiEndpoint = endpoint;
    aiCode = code;
    try {
      localStorage.setItem("roomplantlab-ai-endpoint", aiEndpoint);
      sessionStorage.setItem("roomplantlab-ai-code", aiCode);
    } catch {}
    updateAIConnection();
    $("ai-settings-dialog").close();
    toast("연결 정보를 저장했어요.");
  });
  $("forget-ai").addEventListener("click", () => {
    aiEndpoint = "";
    aiCode = "";
    try {
      localStorage.removeItem("roomplantlab-ai-endpoint");
      sessionStorage.removeItem("roomplantlab-ai-code");
    } catch {}
    if (analysisController) analysisController.abort();
    updateAIConnection();
    $("ai-settings-dialog").close();
    toast("AI 연결 정보를 삭제했어요.");
  });
  function syncDiagnosisPlant() {
    $("new-plant-fields").hidden = $("diagnose-plant").value !== "new";
  }
  $("diagnose-plant").addEventListener("change", syncDiagnosisPlant);

  $("diagnose-date").value = localDateTime();
  $("diagnosis-form").addEventListener("submit", (e) => {
    e.preventDefault();
    saveDiagnosis();
  });
  $("analyze-btn").addEventListener("click", () => {
    if (diagnosisPhoto && !analysisBusy && !aiSaving) runAI();
  });
  function clearAnalysis() {
    ++photoGeneration;
    analysisController?.abort();
    analysisController = null;
    analysisBusy = false;
    draft = null;
    $("ai-schedule-label").hidden = true;
    $("ai-schedule").checked = false;
    $("diagnosis-result").hidden = true;
    $("diagnosis-result").textContent = "";
    $("analyze-btn").disabled = true;
  }
  const emptyPhotoHint = $("photo-info").textContent;
  function resetDiagnosis() {
    clearAnalysis();
    photoLoading = false;
    diagnosisPhoto = null;
    $("diagnosis-form").reset();
    $("ai-extra").open = false;
    $("diagnose-preview").hidden = true;
    $("diagnose-preview").removeAttribute("src");
    $("photo-info").textContent = emptyPhotoHint;
    $("diagnose-date").value = localDateTime();
    showError("diagnose-error");
    syncDiagnosisPlant();
  }
  async function usePicture(file) {
    if (!file || aiSaving) return;
    clearAnalysis();
    const g = photoGeneration;
    photoLoading = true;
    diagnosisPhoto = null;
    $("diagnose-preview").hidden = true;
    $("diagnose-preview").removeAttribute("src");
    showError("diagnose-error");
    $("photo-info").textContent = "사진을 준비하고 있어요.";
    try {
      const photo = await photoFrom(file);
      if (g !== photoGeneration) return;
      diagnosisPhoto = photo;
      $("diagnose-preview").src = photo.data;
      $("diagnose-preview").hidden = false;
      $("photo-info").textContent =
        photo.width +
        " × " +
        photo.height +
        "px · 잎과 줄기, 흙 표면이 잘 보이는지 확인해 주세요.";
      if (!$("diagnose-date").dataset.edited)
        $("diagnose-date").value = localDateTime();
      $("analyze-btn").disabled = false;
    } catch (e) {
      if (g === photoGeneration) {
        $("photo-info").textContent =
          "사진을 열 수 없어요. JPG, PNG 등 브라우저에서 보이는 사진을 다시 골라 주세요.";
        showError("diagnose-error", e.message);
      }
    } finally {
      if (g === photoGeneration) photoLoading = false;
    }
  }
  $("diagnose-date").addEventListener(
    "input",
    (e) => (e.target.dataset.edited = "1")
  );
  $("diagnosis-form").addEventListener(
    "reset",
    () => delete $("diagnose-date").dataset.edited
  );
  for (const id of ["diagnose-camera", "diagnose-photo"]) {
    $(id).addEventListener("change", (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      usePicture(f);
    });
  }
  $("open-album").onclick = () => $("diagnose-photo").click();
  const camera = $("plant-camera"),
    video = $("plant-video");
  let streaming = null,
    cameraSession = 0;
  function stopCamera() {
    ++cameraSession;
    streaming?.getTracks().forEach((t) => t.stop());
    streaming = null;
    video.srcObject = null;
    $("take-shot").disabled = true;
  }
  function closeCamera() {
    stopCamera();
    if (camera.open) camera.close();
  }
  camera.addEventListener("close", stopCamera);
  window.addEventListener("pagehide", closeCamera);
  window.addEventListener("hashchange", closeCamera);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && camera.open) closeCamera();
  });
  $("native-camera").onclick = () => {
    closeCamera();
    $("diagnose-camera").click();
  };
  $("open-cam").onclick = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      $("diagnose-camera").click();
      return;
    }
    const session = ++cameraSession;
    camera.showModal();
    $("camera-wrap").hidden = false;
    $("take-shot").hidden = false;
    $("take-shot").disabled = true;
    $("camera-state").textContent = "카메라 사용 권한을 확인하고 있어요.";
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (session !== cameraSession || !camera.open) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streaming = stream;
      video.srcObject = stream;
      await video.play();
      if (session !== cameraSession) return;
      $("take-shot").disabled = false;
      $("camera-state").textContent =
        "화면에 얼굴이나 주소가 보이지 않는지 확인해 주세요.";
    } catch {
      if (session !== cameraSession) return;
      stopCamera();
      $("camera-wrap").hidden = true;
      $("take-shot").hidden = true;
      $("camera-state").textContent =
        "카메라를 열 수 없어요. 잎과 줄기, 화분과 흙이 함께 보이는 사진을 직접 선택할 수 있어요.";
    }
  };
  $("take-shot").onclick = () => {
    if (!video.videoWidth || !video.videoHeight) return;
    const cv = document.createElement("canvas"),
      ratio = Math.min(1, 1400 / Math.max(video.videoWidth, video.videoHeight));
    cv.width = Math.round(video.videoWidth * ratio);
    cv.height = Math.round(video.videoHeight * ratio);
    cv.getContext("2d").drawImage(video, 0, 0, cv.width, cv.height);
    closeCamera();
    const g = photoGeneration;
    cv.toBlob(
      (blob) => {
        if (g !== photoGeneration) return;
        if (blob) usePicture(blob);
        else showError("diagnose-error", "다시 촬영해 주세요.");
      },
      "image/jpeg",
      0.94
    );
  };
  const confidenceLabels = { high: "높음", medium: "보통", low: "낮음" };
  const statusLabels = {
    normal: "뚜렷한 이상 징후 없음",
    attention: "추가 확인 권장",
    uncertain: "판단 어려움",
  };
  function renderAIResult(a) {
    const panel = $("diagnosis-result");
    if (!a.isPlant) {
      panel.innerHTML =
        "<h2>다시 촬영해 주세요</h2><p>" +
        esc(a.summary) +
        '</p><p style="margin-top:10px">' +
        esc(a.followUp) +
        "</p>";
      return;
    }
    const name = a.plantName || "식별 불가";
    const opts = a.possibleCauses.length
      ? '<h3 style="margin-top:20px">가능한 원인 · 추가 확인</h3><div class="result-list">' +
        a.possibleCauses
          .map(
            (c) =>
              '<div class="result-item"><strong>' +
              esc(c.name) +
              "</strong><p>" +
              esc(c.evidence) +
              '</p><p style="margin-top:6px">확인 방법: ' +
              esc(c.check) +
              "</p></div>"
          )
          .join("") +
        "</div>"
      : "";
    panel.innerHTML =
      '<div class="result-top">' +
      imageHTML(diagnosisPhoto, "분석한 식물 사진") +
      '<div><span class="badge blue">AI 사진 분석 · 추정</span><h2 style="margin:8px 0">' +
      esc(name) +
      "</h2><p><i>" +
      esc(a.scientificName || "학명 미확인") +
      '</i></p><p class="help">식별 신뢰도(정성): ' +
      esc(confidenceLabels[a.confidence] || "낮음") +
      "</p></div></div>" +
      '<div class="notice ' +
      (a.status === "normal" ? "" : "warn") +
      '" style="margin-top:16px"><strong>' +
      esc(statusLabels[a.status] || "판단 어려움") +
      "</strong><br>" +
      esc(a.summary) +
      "</div>" +
      (a.observations.length
        ? '<h3 style="margin-top:20px">사진에서 관찰한 특징</h3><div class="result-list">' +
          a.observations
            .map((o) => '<div class="result-item"><p>' + esc(o) + "</p></div>")
            .join("") +
          "</div>"
        : "") +
      opts +
      '<h3 style="margin-top:20px">추천 관리 방법</h3><div class="result-list">' +
      a.care
        .map(
          (c) =>
            '<div class="result-item"><strong>' +
            esc(c.title) +
            "</strong><p>" +
            esc(c.detail) +
            "</p></div>"
        )
        .join("") +
      "</div>" +
      (a.soilCheckDays
        ? '<div class="notice"><strong>흙 상태 다시 확인: ' +
          esc(a.soilCheckDays) +
          "일 후</strong><br>물 주기 날짜가 아닙니다. 실제 흙 수분을 확인하세요.</div>"
        : "") +
      '<div class="result-list"><div class="result-item"><strong>추가 관찰</strong><p>' +
      esc(a.followUp) +
      '</p></div><div class="result-item"><strong>분석 한계</strong><p>' +
      esc(a.limitations) +
      "</p></div></div>" +
      '<p class="notice" style="margin-bottom:16px">AI의 사진 기반 추정입니다. 실제 수분 및 영양 상태, 병해충의 정확한 원인은 사진만으로 확정하지 않습니다.</p>' +
      '<button type="button" class="btn primary full" id="review-record">기록 정보 확인하기</button>';
    if (!$("diagnose-name").value.trim())
      $("diagnose-name").value = a.plantName || "";
    if (!$("diagnose-species").value.trim())
      $("diagnose-species").value = a.scientificName || "";

    $("ai-schedule").checked = false;
    $("ai-schedule-label").hidden = !a.soilCheckDays;
    syncDiagnosisPlant();
    $("review-record").onclick = () =>
      $("ai-record-fields").scrollIntoView({ block: "start" });
    if (innerWidth <= 840) panel.scrollIntoView({ block: "start" });
  }
  async function runAI() {
    if (!diagnosisPhoto || photoLoading || analysisBusy) return;
    $("diagnosis-result").hidden = false;
    if (!aiEndpoint || !aiCode) {
      $("diagnosis-result").innerHTML =
        "<h2>AI 연결이 필요합니다</h2><p>주소와 테스트 비밀번호를 설정한 후 분석 버튼을 다시 누르세요. 연결하지 않아도 기록을 저장할 수 있어요.</p>";
      $("analyze-btn").hidden = false;
      openAISettings();
      return;
    }
    const generation = photoGeneration,
      photo = diagnosisPhoto,
      controller = new AbortController();
    analysisController = controller;
    analysisBusy = true;
    draft = null;
    $("ai-schedule-label").hidden = true;
    $("ai-schedule").checked = false;
    showError("diagnose-error");
    $("analyze-btn").hidden = true;
    $("diagnosis-result").innerHTML =
      '<h2>AI가 식물 사진을 분석하고 있어요</h2><div class="notice">식물 종류와 관찰되는 특징, 관리 방법을 확인하는 중입니다. 잠시만 기다려 주세요.</div>';
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      window.rplTrack?.("ai_diagnosis_start");
      const response = await fetch(aiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Test-Code": aiCode },
        body: JSON.stringify({ image: photo.data.split(",")[1] }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || !data.ok)
        throw new Error(data.error || "AI 분석 요청이 실패했습니다.");
      const a = data.analysis;
      if (
        !a ||
        typeof a.isPlant !== "boolean" ||
        !Array.isArray(a.observations) ||
        !Array.isArray(a.possibleCauses) ||
        !Array.isArray(a.care) ||
        !Array.isArray(a.symptoms)
      )
        throw new Error("AI 응답 형식이 올바르지 않습니다.");
      if (generation !== photoGeneration) return;
      if (a.isPlant) draft = { photo, analysis: a, model: data.model || "" };
      renderAIResult(a);
      if (a.isPlant) suggestFromAI(a);
    } catch (e) {
      if (generation !== photoGeneration) return;
      const message =
        e.name === "AbortError"
          ? "분석이 중단되었거나 시간이 초과되었습니다."
          : "AI 분석을 완료하지 못했어요. " +
            (e.message || "연결 정보를 확인해 주세요.");
      showError("diagnose-error", message);
      $("diagnosis-result").innerHTML =
        "<h2>분석을 완료하지 못했습니다</h2><p>" + esc(message) + "</p>";
      $("analyze-btn").hidden = false;
    } finally {
      clearTimeout(timer);
      if (generation === photoGeneration && analysisController === controller) {
        analysisBusy = false;
        analysisController = null;
        $("analyze-btn").hidden = false;
      }
    }
  }
  async function saveDiagnosis() {
    if (aiSaving) return;
    if (photoLoading || analysisBusy) {
      showError("diagnose-error", "사진 처리가 끝난 뒤 저장해 주세요.");
      return;
    }
    if (!diagnosisPhoto) {
      showError(
        "diagnose-error",
        "촬영하거나 앨범에서 사진 한 장을 골라 주세요."
      );
      $("open-album").focus();
      return;
    }
    const d = draft || { photo: diagnosisPhoto },
      a = d.analysis || { symptoms: [] },
      moisture = $("soil-check").value,
      plantId = $("diagnose-plant").value;
    if (plantId !== "new" && !plantById(plantId)) {
      showError("diagnose-error", "기록할 식물을 다시 선택하세요.");
      return;
    }
    const name =
      plantId === "new"
        ? $("diagnose-name").value.trim()
        : plantById(plantId).name;
    if (!name) {
      showError("diagnose-error", "기록할 식물 이름을 입력해 주세요.");
      return;
    }
    const id = plantId === "new" ? uid() : plantId,
      species = $("diagnose-species").value.trim();
    const at = $("diagnose-date").value || localDateTime(),
      note = $("diagnose-note").value.trim();
    const schedule =
      $("ai-schedule").checked &&
      Number.isInteger(a.soilCheckDays) &&
      a.soilCheckDays >= 1 &&
      a.soilCheckDays <= 14;
    const advice = d.analysis
      ? [
          ...a.observations.map((o) => ({ title: "사진 관찰", text: o })),
          ...a.possibleCauses.map((c) => ({
            title: "가능한 원인: " + c.name,
            text: c.evidence + " / 확인: " + c.check,
          })),
          ...a.care.map((c) => ({ title: c.title, text: c.detail })),
          {
            title: "추가 관찰",
            text: a.followUp || "추가 사진과 관찰을 기록해 주세요.",
          },
          {
            title: "분석 한계",
            text:
              a.limitations || "사진만으로 정확한 원인을 확정하지 않습니다.",
          },
        ]
      : [
          {
            title: "다음 기록에서 살펴볼 점",
            text: "같은 각도에서 찍은 사진과 비교해 보세요. 새잎이 나왔는지, 변색이 늘었는지 확인하고 흙이 마른 정도도 함께 적어 두세요.",
          },
        ];
    const btn = $("save-diagnosis");
    btn.disabled = true;
    aiSaving = true;
    $("diagnose-photo").disabled = true;
    showError("diagnose-error");
    try {
      await change((next) => {
        if (plantId === "new")
          next.plants.push({
            id,
            name,
            species,
            created: localDateTime(),
            waterInterval: null,
            waterDate: "",
            nutrientInterval: null,
            nutrientDate: "",
          });
        const target = next.plants.find((p) => p.id === id);
        if (!target) throw new Error("식물이 삭제되었습니다.");
        // Do not overwrite an already scheduled task. AI recommendation is one check, not watering.
        if (schedule && !target.waterDate) {
          target.waterDate = plusDays(a.soilCheckDays);
          target.waterInterval = null;
        }
        next.records.push({
          id: uid(),
          plantId: id,
          at,
          photo: d.photo,
          symptoms: a.symptoms.filter((x) => x in SYMPTOMS),
          moisture,
          note,
          advice,
          method: d.analysis ? "Gemini AI 사진 분석" : "직접 관찰",
          ai: d.analysis ? { ...a, model: d.model } : null,
        });
      });
      if (plantId === "new")
        window.rplTrack?.("plant_register", { rpl_method: "photo" });
      window.rplTrack?.("photo_upload", {
        rpl_method: d.analysis ? "ai_record" : "manual_record",
      });
      selectedPlant = id;
      resetDiagnosis();
      location.hash = "#plants";
      renderAll();
      toast(
        persistent
          ? "사진과 성장 기록을 저장했어요."
          : "기록을 현재 탭에 저장했어요."
      );
    } catch (e) {
      btn.disabled = false;
      showError("diagnose-error", "저장하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      btn.disabled = false;
      aiSaving = false;
      $("diagnose-photo").disabled = false;
    }
  }
  function taskList() {
    const out = [];
    state.plants.forEach((p) => {
      if (p.waterDate)
        out.push({
          p,
          type: "water",
          date: p.waterDate,
          label: "흙 상태 점검",
        });
      if (p.nutrientDate)
        out.push({
          p,
          type: "nutrient",
          date: p.nutrientDate,
          label: "영양 관리 검토",
        });
    });
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  function taskHTML(tasks) {
    if (!tasks.length)
      return '<div class="empty"><h3>등록된 관리 일정이 없어요</h3><p>식물을 등록하고 점검일을 설정하세요.</p><button type="button" class="btn soft small" data-new-schedule="1">관리 일정 만들기</button></div>';
    return tasks
      .map(
        (t) =>
          '<div class="task"><div><span class="badge ' +
          (t.date <= localDate() ? "orange" : "blue") +
          '">' +
          (t.date === localDate()
            ? "오늘"
            : t.date < localDate()
            ? "예정일 지남"
            : displayDate(t.date)) +
          "</span><strong>" +
          esc(t.p.name) +
          " · " +
          t.label +
          "</strong><small>점검 예정일 " +
          displayDate(t.date) +
          '</small></div><button class="btn soft small" data-done="' +
          esc(t.p.id) +
          '" data-type="' +
          t.type +
          '">확인 완료</button></div>'
      )
      .join("");
  }
  function renderCards(plants) {
    if (!plants.length)
      return '<div class="empty"><span class="empty-symbol">♧</span><h3>아직 등록한 식물이 없어요</h3><p>사진을 추가하거나 식물 이름을 먼저 등록해 보세요.</p><a class="btn primary small" href="#diagnose">첫 사진 기록하기</a></div>';
    return (
      '<div class="plant-list">' +
      plants
        .map((p) => {
          const rs = recordsFor(p.id),
            r = rs[0];
          return (
            '<article class="plant-card"><div class="plant-cover">' +
            (r
              ? imageHTML(r.photo, p.name + " 최근 사진")
              : '<span aria-hidden="true">♧</span>') +
            '</div><div class="plant-body"><div class="plant-title"><h3>' +
            esc(p.name) +
            '</h3><span class="badge blue">' +
            rs.length +
            "개 기록</span></div><p>" +
            esc(p.species || "종류 미등록") +
            " · " +
            (r ? "최근 " + displayDate(r.at) : "사진 미등록") +
            '</p><button class="btn soft full small" data-open-plant="' +
            esc(p.id) +
            '">성장 기록 보기</button></div></article>'
          );
        })
        .join("") +
      "</div>"
    );
  }
  // 외부 서비스 없이 현재 기기에서 성장 카드를 만듭니다.
  function drawPlantCard(pic) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = pic.data;
    });
  }
  async function downloadPlantCard(p, rs) {
    const records = rs.length > 1 ? [rs.at(-1), rs[0]] : [rs[0]];
    const pics = await Promise.all(records.map((r) => drawPlantCard(r.photo)));
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f1f7ff";
    ctx.fillRect(0, 0, 1080, 1350);
    function label(s, x, y, size, weight, color, w = 940) {
      ctx.fillStyle = color;
      ctx.font = weight + " " + size + 'px "Pretendard Variable", sans-serif';
      ctx.fillText(s, x, y, w);
    }
    label("roomplantlab", 64, 96, 40, 800, "#1b64da");
    label(p.name, 64, 214, 74, 760, "#142137");
    label(
      records.length === 1 ? "오늘의 식물 사진" : "첫 사진과 최근 사진",
      66,
      288,
      39,
      550,
      "#40597b"
    );
    const w = records.length === 1 ? 952 : 464,
      h = 780;
    pics.forEach((img, i) => {
      const x = 64 + i * 488,
        y = 350;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 30);
      ctx.clip();
      ctx.fillStyle = "#dbe7f4";
      ctx.fillRect(x, y, w, h);
      const scale = Math.min(w / img.width, h / img.height),
        iw = img.width * scale,
        ih = img.height * scale;
      ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
      ctx.restore();
      label(displayDate(records[i].at), x, 1201, 32, 620, "#243851", w);
    });
    label(
      "나의 성장 기록  ·  사진 " + rs.length + "장",
      64,
      1292,
      31,
      550,
      "#58708d"
    );
    canvas.toBlob((blob) => {
      if (!blob) {
        toast("카드를 만들지 못했어요.");
        return;
      }
      const url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = "roomplantlab-" + localDate() + ".png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, "image/png");
  }
  document.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-growth-card]");
    if (!button) return;
    const p = plantById(button.dataset.growthCard),
      rs = p && recordsFor(p.id);
    if (!rs?.length) return;
    button.disabled = true;
    try {
      await downloadPlantCard(p, rs);
    } catch {
      toast("사진을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      button.disabled = false;
    }
  });
  function suggestFromAI(a) {
    const map = {
      yellow: "yellow",
      brown: "brown",
      droop: "droop",
      roots: "roots",
      pest: "pests",
      dry: "roots",
      wet: "droop",
    };
    const ids = [
      ...new Set(
        a.symptoms
          .filter((s) => Object.hasOwn(map, s))
          .map((s) => "guide-" + map[s])
      ),
    ].slice(0, 2);
    if (/몬스테라|Monstera/i.test(a.plantName + " " + a.scientificName)) {
      ids.push(
        "plant-monstera",
        a.symptoms.includes("roots")
          ? "story-rootbound"
          : a.symptoms.includes("yellow")
          ? "story-yellow"
          : "story-growth"
      );
    }
    if (!ids.length) ids.push("chapter-leaves");
    const div = document.createElement("div");
    div.className = "button-row";
    div.style.marginTop = "14px";
    for (const id of ids) {
      const entry = RPL_DATA.entries.find((x) => x.key === id);
      if (!entry) continue;
      const link = document.createElement("a");
      link.href = typeof RPL_PAGES === "undefined" ? id + ".html" : "#" + id;
      link.textContent = entry.title + " ↗";
      link.className = "btn soft small";
      link.target = "_blank";
      link.rel = "noopener";
      div.append(link);
    }
    $("diagnosis-result").append(div);
  }

  function renderPlantDetail() {
    const p = plantById(selectedPlant);
    const panel = $("plant-detail");
    if (!p) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    const rs = recordsFor(p.id);
    const earliest = rs[rs.length - 1],
      latest = rs[0];
    panel.innerHTML =
      '<div class="section-head"><h2>' +
      esc(p.name) +
      '</h2><button class="btn outline small" data-edit-plant="' +
      esc(p.id) +
      '">식물·일정 수정</button></div><p>' +
      esc(p.species || "식물 종류 미등록") +
      " · 등록 " +
      displayDate(p.created) +
      '</p><div class="button-row" style="margin:14px 0"><button class="btn primary small" data-new-record="' +
      esc(p.id) +
      '">＋ 사진 기록 추가</button><button class="btn danger small" data-delete-plant="' +
      esc(p.id) +
      '">식물 삭제</button></div>' +
      (rs.length
        ? '<div class="button-row"><button class="btn soft small" data-growth-card="' +
          esc(p.id) +
          '">성장 카드 이미지 저장</button></div>'
        : "") +
      (rs.length > 1
        ? '<h3 style="margin-top:22px">첫 기록과 최근 기록 비교</h3><div class="compare">' +
          [earliest, latest]
            .map(
              (r, i) =>
                "<div>" +
                imageHTML(
                  r.photo,
                  i === 0 ? "첫 식물 기록" : "최근 식물 기록"
                ) +
                "<p>" +
                (i === 0 ? "첫 기록" : "최근 기록") +
                " · " +
                displayDate(r.at) +
                "</p></div>"
            )
            .join("") +
          "</div>"
        : "") +
      '<h3 style="margin-top:24px">성장 타임라인</h3><div class="timeline">' +
      (rs.length
        ? rs
            .map(
              (r) =>
                '<article class="record">' +
                imageHTML(r.photo, p.name + " 관찰 사진") +
                "<div><small>" +
                esc(dateTime(r.at)) +
                " · " +
                esc(r.method || "관찰 기록") +
                "</small><h3>" +
                esc(
                  r.ai?.summary ||
                    r.symptoms.map((x) => SYMPTOMS[x] || x).join(" · ") ||
                    "사진 기록"
                ) +
                "</h3><p>흙 상태: " +
                esc(MOISTURE[r.moisture] || "미확인") +
                "</p>" +
                (r.note
                  ? '<p style="white-space:pre-wrap">' + esc(r.note) + "</p>"
                  : "") +
                '<details><summary class="help" style="cursor:pointer">당시 관리 안내</summary>' +
                r.advice
                  .map(
                    (a) =>
                      '<p style="margin-top:6px"><strong>' +
                      esc(a.title) +
                      "</strong><br>" +
                      esc(a.text) +
                      "</p>"
                  )
                  .join("") +
                '</details><div class="button-row"><button class="btn soft small" data-share-record="' +
                esc(r.id) +
                '">게시글 작성</button><button class="btn outline small" data-delete-record="' +
                esc(r.id) +
                '">삭제</button></div></div></article>'
            )
            .join("")
        : '<div class="empty"><p>사진을 추가하면 성장 타임라인이 시작됩니다.</p></div>') +
      "</div>";
  }
  function fillSelects() {
    const dp = $("diagnose-plant"),
      current = dp.value;
    dp.innerHTML =
      '<option value="new">새 식물 등록</option>' +
      state.plants
        .map(
          (p) =>
            '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>"
        )
        .join("");
    if (plantById(current)) dp.value = current;
    syncDiagnosisPlant();
    const sp = $("post-record"),
      old = sp.value;
    sp.innerHTML =
      '<option value="">선택 안 함</option>' +
      state.records
        .slice()
        .sort((a, b) => b.at.localeCompare(a.at))
        .map(
          (r) =>
            '<option value="' +
            esc(r.id) +
            '">' +
            esc(plantById(r.plantId)?.name || "식물 사진") +
            " · " +
            displayDate(r.at) +
            "</option>"
        )
        .join("");
    if (state.records.some((r) => r.id === old)) sp.value = old;
  }

  const pendingComments = new Map();
  $("post-list").addEventListener("input", (e) => {
    const f = e.target.closest("[data-comment-form]");
    if (!f) return;
    pendingComments.set(f.dataset.commentForm, e.target.value);
  });
  function renderPosts() {
    const active = document.activeElement,
      focusId = active.closest("[data-comment-form]")?.dataset.commentForm;
    const caret = focusId ? active.selectionStart : 0;

    const arr = state.posts
      .slice()
      .reverse()
      .filter((p) => filter === "all" || p.category === filter);
    $("post-count").textContent = state.posts.length + "개";
    $("post-list").innerHTML = arr.length
      ? arr
          .map(
            (p) =>
              '<article class="post"><span class="badge blue">' +
              esc(p.category) +
              '</span><div class="post-title"><h3>' +
              esc(p.title) +
              '</h3></div><p class="post-meta">내 게시글 · ' +
              esc(dateTime(p.at)) +
              "</p>" +
              imageHTML(p.photo, p.title, "post-photo") +
              '<p class="content" style="margin-top:10px">' +
              esc(p.body) +
              '</p><div class="post-actions"><button class="btn ' +
              (p.liked ? "soft" : "outline") +
              ' small" data-like="' +
              esc(p.id) +
              '" aria-pressed="' +
              Boolean(p.liked) +
              '">♡ 좋아요 ' +
              (p.liked ? 1 : 0) +
              '</button><span class="badge">댓글 ' +
              p.comments.length +
              '</span><button class="btn outline small" data-delete-post="' +
              esc(p.id) +
              '">삭제</button></div><div style="margin-top:12px">' +
              p.comments
                .map(
                  (c) =>
                    '<div class="comment"><span class="help">나 · ' +
                    esc(dateTime(c.at)) +
                    "</span><br>" +
                    esc(c.text) +
                    "</div>"
                )
                .join("") +
              '</div><form class="comment-form" data-comment-form="' +
              esc(p.id) +
              '"><input name="comment" placeholder="댓글 쓰기" aria-label="댓글 내용" required maxlength="300"><button class="btn soft small" type="submit">등록</button></form></article>'
          )
          .join("")
      : '<div class="empty"><span class="empty-symbol">☏</span><h3>아직 게시글이 없어요</h3><p>첫 질문이나 성장 자랑을 등록해 보세요.</p></div>';

    $("post-list")
      .querySelectorAll("[data-comment-form]")
      .forEach((f) => {
        const k = f.dataset.commentForm,
          i = f.elements.comment;
        i.value = pendingComments.get(k) || "";
        if (k === focusId) {
          i.focus({ preventScroll: true });
          i.setSelectionRange(caret, caret);
        }
      });
  }
  function renderAll() {
    $("plant-count").textContent = state.plants.length + "개";
    $("plant-list").innerHTML = renderCards(state.plants);
    $("all-tasks").innerHTML = taskHTML(taskList());
    fillSelects();
    renderPlantDetail();
    renderPosts();
  }
  let initialEdit = "";
  window.prefillPlant = (name, latin) => {
    openPlantDialog();
    $("plant-name").value = String(name || "").slice(0, 80);
    $("plant-species").value = String(latin || "").slice(0, 100);
  };
  function openPlantDialog(id = null) {
    const p = id ? plantById(id) : null;
    initialEdit = p ? JSON.stringify(p) : "";
    $("plant-dialog-title").textContent = p ? "식물·일정 수정" : "식물 등록";
    $("plant-edit-id").value = p?.id || "";
    $("plant-name").value = p?.name || "";
    $("plant-species").value = p?.species || "";
    $("water-interval").value = p?.waterInterval || "";
    $("water-date").value = p?.waterDate || "";
    $("nutrient-interval").value = p?.nutrientInterval || "";
    $("nutrient-date").value = p?.nutrientDate || "";
    showError("plant-error");
    $("plant-dialog").showModal();
  }
  $("add-plant").addEventListener("click", () => openPlantDialog());
  $("plant-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    showError("plant-error");
    const id = $("plant-edit-id").value || uid(),
      name = $("plant-name").value.trim();
    if (!name) {
      showError("plant-error", "식물 이름을 입력해 주세요.");
      return;
    }
    const waterInterval = Number($("water-interval").value) || null,
      nutrientInterval = Number($("nutrient-interval").value) || null;
    const waterDate =
        $("water-date").value || (waterInterval ? plusDays(waterInterval) : ""),
      nutrientDate =
        $("nutrient-date").value ||
        (nutrientInterval ? plusDays(nutrientInterval) : "");
    const p = {
      id,
      name,
      species: $("plant-species").value.trim(),
      created: plantById(id)?.created || localDateTime(),
      waterInterval,
      waterDate,
      nutrientInterval,
      nutrientDate,
    };
    const original = initialEdit;
    let createdNow = false;
    try {
      await change((n) => {
        const i = n.plants.findIndex((x) => x.id === id);
        if (original && original !== JSON.stringify(n.plants[i]))
          throw new Error("conflict");
        if (i === -1) {
          n.plants.push(p);
          createdNow = true;
        } else n.plants[i] = p;
      });
      if (createdNow)
        window.rplTrack?.("plant_register", { rpl_method: "form" });
      selectedPlant = id;
      renderPlantDetail();
      $("plant-dialog").close();
      location.hash = "#plants";
      toast("식물과 관리 일정을 저장했어요.");
    } catch (err) {
      showError(
        "plant-error",
        err.message === "conflict"
          ? "다른 탭에서 식물이 변경되었어요. 창을 닫고 다시 열어 주세요."
          : "저장하지 못했습니다. 저장 공간을 확인해 주세요."
      );
    }
  });
  $("post-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    showError("post-error");
    if (postLoading) {
      showError("post-error", "사진 처리가 끝난 후 등록해 주세요.");
      return;
    }
    const title = $("post-title").value.trim(),
      body = $("post-body").value.trim();
    if (!title || !body) {
      showError("post-error", "제목과 내용을 입력해 주세요.");
      return;
    }
    const record = state.records.find((r) => r.id === $("post-record").value);
    const post = {
      id: uid(),
      category: $("post-category").value,
      title,
      body,
      photo: postPhoto || record?.photo || null,
      at: localDateTime(),
      liked: false,
      comments: [],
    };
    try {
      filter = "all";
      await change((n) => n.posts.push(post));
      $("post-form").reset();
      $("post-preview").hidden = true;
      postPhoto = null;
      document.querySelectorAll("#view-community .filter").forEach((x) => {
        x.classList.toggle("active", x.dataset.filter === "all");
        x.setAttribute("aria-pressed", String(x.dataset.filter === "all"));
      });
      toast("내 체험 게시판에 등록했어요.");
    } catch {
      showError(
        "post-error",
        "등록하지 못했습니다. 저장 공간을 확인해 주세요."
      );
    }
  });
  document.addEventListener("submit", async (e) => {
    const form = e.target.closest("[data-comment-form]");
    if (!form) return;
    e.preventDefault();
    const t = new FormData(form).get("comment")?.trim();
    if (!t) return;
    const postKey = form.dataset.commentForm;
    pendingComments.delete(postKey);
    try {
      await change((n) => {
        const p = n.posts.find((x) => x.id === form.dataset.commentForm);
        if (!p) throw new Error("missing");
        p.comments.push({ id: uid(), text: t, at: localDateTime() });
      });
      toast("댓글을 등록했어요.");
    } catch {
      pendingComments.set(postKey, t);
      toast("댓글 저장 실패");
    }
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (
      !b ||
      !b.closest(
        "#view-community,#view-diagnose,#view-plants,#ai-settings-dialog,#plant-dialog"
      )
    )
      return;
    if (b.dataset.newSchedule) {
      openPlantDialog(
        plantById(selectedPlant)?.id || state.plants[0]?.id || null
      );
      $("water-interval").focus();
      return;
    }
    try {
      if (b.dataset.close) {
        $(b.dataset.close).close();
        return;
      }
      if (b.dataset.openPlant) {
        selectedPlant = b.dataset.openPlant;
        location.hash = "#plants";
        renderPlantDetail();
        setTimeout(
          () => $("plant-detail").scrollIntoView({ block: "start" }),
          70
        );
        return;
      }
      if (b.dataset.editPlant) {
        openPlantDialog(b.dataset.editPlant);
        return;
      }
      if (b.dataset.newRecord) {
        resetDiagnosis();
        location.hash = "#diagnose";
        $("diagnose-plant").value = b.dataset.newRecord;
        syncDiagnosisPlant();
        return;
      }
      if (b.dataset.done) {
        const id = b.dataset.done,
          type = b.dataset.type;
        await change((n) => {
          const p = n.plants.find((x) => x.id === id);
          if (p)
            p[type + "Date"] = p[type + "Interval"]
              ? plusDays(p[type + "Interval"])
              : "";
        });
        toast("점검 완료 처리했어요.");
        return;
      }
      if (b.dataset.shareRecord) {
        location.hash = "#community";
        $("post-record").value = b.dataset.shareRecord;
        $("post-category").value = "성장 자랑";
        $("post-photo").value = "";
        $("post-preview").hidden = true;
        postPhoto = null;
        setTimeout(
          () => $("compose-card").scrollIntoView({ block: "start" }),
          80
        );
        return;
      }
      if (
        b.dataset.deleteRecord &&
        confirm(
          "이 사진 기록을 삭제할까요? 작성한 게시글의 복사본은 별도 삭제해야 합니다."
        )
      ) {
        await change((n) => {
          n.records = n.records.filter((r) => r.id !== b.dataset.deleteRecord);
        });
        toast("기록을 삭제했어요.");
        return;
      }
      if (
        b.dataset.deletePlant &&
        confirm(
          "식물과 연결된 성장 기록·일정을 삭제할까요? 작성한 게시글은 유지됩니다."
        )
      ) {
        await change((n) => {
          n.plants = n.plants.filter((p) => p.id !== b.dataset.deletePlant);
          n.records = n.records.filter(
            (r) => r.plantId !== b.dataset.deletePlant
          );
        });
        selectedPlant = null;
        renderPlantDetail();
        toast("식물을 삭제했어요.");
        return;
      }
      if (b.dataset.filter) {
        filter = b.dataset.filter;
        document.querySelectorAll("#view-community .filter").forEach((x) => {
          x.classList.toggle("active", x.dataset.filter === filter);
          x.setAttribute("aria-pressed", String(x.dataset.filter === filter));
        });
        renderPosts();
        return;
      }
      if (b.dataset.like) {
        await change((n) => {
          const p = n.posts.find((x) => x.id === b.dataset.like);
          if (p) p.liked = !p.liked;
        });
        return;
      }
      if (b.dataset.deletePost && confirm("게시글과 댓글을 삭제할까요?")) {
        await change((n) => {
          n.posts = n.posts.filter((p) => p.id !== b.dataset.deletePost);
        });
        toast("게시글을 삭제했어요.");
        return;
      }
    } catch (e) {
      toast("변경 사항을 저장하지 못했습니다.");
    }
  });
  function exportData() {
    const blob = new Blob(
      [
        JSON.stringify(
          { version: 1, exportedAt: new Date().toISOString(), ...state },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "roomplantlab-backup-" + localDate() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $("export-btn").addEventListener("click", exportData);
  async function init() {
    updateAIConnection();
    try {
      db = await initDB();
      const data = await getStored();
      if (data && !validStore(data)) throw new Error("Unknown data");
      state = data || fresh();
      persistent = true;
    } catch {
      persistent = false;
      const note =
        "이 브라우저에서는 기록이 현재 탭에만 남아요. 새로고침하기 전에 내 식물에서 기록을 백업하세요.";
      for (const k of ["plants", "diagnose", "community"]) {
        const message = document.createElement("p");
        message.className = "notice warn";
        message.textContent = note;
        $("view-" + k)
          .querySelector(".page-heading")
          .after(message);
      }
    }
    renderAll();
  }
  initReady = init();
})();
