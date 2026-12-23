"""
RoomPlantLab V33
기존 미리보기에서 화면 및 데이터 자동 분리
"""

import json
import re
from pathlib import Path


# ==========================================
# 01. 경로 설정
# ==========================================

SOURCE = Path("assets/preview-v32.html")

OUTPUT = Path("_site/v33")

CSS_DIR = OUTPUT / "css"
JS_DIR = OUTPUT / "js"
DATA_DIR = OUTPUT / "data"


# ==========================================
# 02. 필수 파일 확인
# ==========================================

required_files = [
    SOURCE,
    Path("v33/index.html"),
    Path("v33/css/site.css"),
    Path("v33/css/mobile.css"),
    Path("v33/css/home.css"),
    Path("v33/js/app.js"),
]

for file in required_files:

    if not file.is_file():
        raise FileNotFoundError(
            f"필수 파일을 찾을 수 없습니다. {file}"
        )


# ==========================================
# 03. 디렉터리 생성
# ==========================================

for directory in [
    OUTPUT,
    CSS_DIR,
    JS_DIR,
    DATA_DIR,
]:
    directory.mkdir(
        parents=True,
        exist_ok=True
    )


# ==========================================
# 04. 파일 저장 함수
# ==========================================

def save_file(filename, text):

    destination = OUTPUT / filename

    destination.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    destination.write_text(
        text,
        encoding="utf-8"
    )

    print(f"생성 완료 {destination}")


def save_json(filename, data):

    save_file(
        filename,
        json.dumps(
            data,
            ensure_ascii=False,
            indent=2
        )
    )


# ==========================================
# 05. 기존 미리보기 읽기
# ==========================================

print("RoomPlantLab V33 자동 생성을 시작합니다.")

source = SOURCE.read_text(
    encoding="utf-8"
)

parts = re.split(
    r"</?script>",
    source
)

if len(parts) != 3:

    raise ValueError(
        "기존 미리보기의 script 구조를 확인해 주세요."
    )

head, javascript, tail = parts


# ==========================================
# 06. 식물 및 콘텐츠 데이터 추출
# ==========================================

# 식물 데이터 선언 위치 검색

data_pattern = re.compile(
    r"(?:const|let|var)\s*"
    r"\{[^{}]*\bplants\b[^{}]*\}"
    r"\s*=\s*",
    re.S
)

match = data_pattern.search(javascript)

if match is None:

    raise ValueError(
        "식물 데이터 선언 위치를 찾을 수 없습니다."
    )

# 공백과 줄바꿈을 제외한 실제 데이터 시작 위치

start = match.end()

print(f"데이터 시작 위치 확인 {start}")

# JSON 데이터 추출

try:

    data, end = json.JSONDecoder().raw_decode(
        javascript,
        start
    )

except json.JSONDecodeError as error:

    print("JSON 데이터 추출 실패")
    print(f"오류 위치 {error.pos}")
    print(f"오류 행 {error.lineno}")
    print(f"오류 열 {error.colno}")

    print(
        "데이터 시작 부분",
        repr(javascript[start:start + 100])
    )

    raise

# 데이터 형식 검증

if not isinstance(data, dict):

    raise ValueError(
        "추출한 데이터가 JSON 객체 형식이 아닙니다."
    )

print("JSON 데이터 추출 성공")

required_keys = [
    "plants",
    "entries",
    "questions",
    "credits",
    "care",
    "photos",
]

for key in required_keys:

    if key not in data:

        raise ValueError(
            f"필수 데이터가 없습니다. {key}"
        )

plants = data.pop("plants")

if len(plants) < 100:

    raise ValueError(
        f"식물 데이터가 부족합니다. {len(plants)}종"
    )

save_json(
    "data/plants.json",
    plants
)

save_json(
    "data/content.json",
    data
)

print(f"식물 데이터 {len(plants)}종")
print(f"콘텐츠 데이터 {len(data['entries'])}개")
print(f"사진 데이터 {len(data['photos'])}개")


# ==========================================
# 07. 기존 화면 JavaScript 분리
# ==========================================

javascript = (
    javascript[:start]
    + "window.rplData"
    + javascript[end:]
)


# ==========================================
# 08. 모바일 메뉴 개선
# ==========================================

javascript = javascript.replace(
    "innerWidth>820",
    "innerWidth>960"
)

javascript = javascript.replace(
    "['탐색',",
    "['주요 메뉴',"
)

javascript = javascript.replace(
    "['나의 식물',",
    "['기록과 보관',"
)

javascript = javascript.replace(
    "&&(!q||q===$('find')?.value)",
    "&&(path!=='list1'||"
    "(q||'')===(categories.find("
    "c=>c.label===$('find')?.value"
    ")?.label||''))"
)

save_file(
    "js/screens.js",
    javascript
)


# ==========================================
# 09. 기존 화면 디자인 분리
# ==========================================

styles = re.findall(
    r"<style>(.*?)</style>",
    head,
    re.S
)

if not styles:

    raise ValueError(
        "기존 디자인을 찾을 수 없습니다."
    )

css = "\n".join(styles)


# ==========================================
# 10. 하단 탭바 홈 고정 색상 제거
# ==========================================

css = css.replace(
    ".mobile button:first-child{color:var(--b)}",
    ""
)

css = css.replace(
    ".mobile button.active",
    ".mobile button[aria-current=page]"
)


# ==========================================
# 11. 터치 기기 호버 잔류 방지
# ==========================================

css = css.replace(
    "button:hover,a:hover{color:var(--b)}",
    "@media (hover:hover) and (pointer:fine)"
    "{button:hover,a:hover{color:var(--b)}}"
)

css = css.replace(
    ".qOptions button:hover",
    ".qOptions button.mouseOver"
)

css = css.replace(
    ".qa29 div button:is(:hover,:focus-visible)",
    ".qa29 div button:is(.mouseOver,:focus-visible)"
)

css = css.replace(
    ",#menuLinks button:hover",
    ""
)

save_file(
    "css/screens.css",
    css
)


# ==========================================
# 12. 기존 페이지 본문 추출
# ==========================================

body_start = head.index(
    '<main id="reader"'
)

body = head[body_start:]


# ==========================================
# 13. V33 HTML 생성
# ==========================================

html = """<!DOCTYPE html>
<html lang="ko">

<head>

  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0, viewport-fit=cover"
  >

  <meta
    name="robots"
    content="noindex,nofollow"
  >

  <meta
    name="referrer"
    content="no-referrer"
  >

  <title>roomplantlab · v33 미리보기</title>

  <meta
    name="description"
    content="식물도감, 증상 체크, 맞춤 식물 추천과 성장 기록을 제공하는 식물 연구소입니다."
  >

  <link
    rel="stylesheet"
    href="./css/site.css"
  >

  <link
    rel="stylesheet"
    href="./css/screens.css"
  >

  <link
    rel="stylesheet"
    href="./css/mobile.css"
  >

  <link
    rel="stylesheet"
    href="./css/home.css"
  >

</head>

<body>

  <div
    id="v33Loading"
    role="status"
    aria-live="polite"
  >
    <strong>roomplantlab</strong>
    식물 정보를 불러오고 있어요.
  </div>

  <noscript>
    <style>
      #reader {
        display: block !important;
      }

      #v33Loading {
        display: none !important;
      }
    </style>

    <p>
      전체 기능을 이용하려면
      자바스크립트를 활성화해 주세요.
    </p>
  </noscript>

"""

html += body

html += """
<script src="./js/app.js"></script>
"""

html += tail

save_file(
    "index.html",
    html
)


# ==========================================
# 14. 결과 파일 검수
# ==========================================

generated_files = [
    OUTPUT / "index.html",
    CSS_DIR / "site.css",
    CSS_DIR / "mobile.css",
    CSS_DIR / "home.css",
    CSS_DIR / "screens.css",
    JS_DIR / "app.js",
    JS_DIR / "screens.js",
    DATA_DIR / "plants.json",
    DATA_DIR / "content.json",
]

for file in generated_files:

    if not file.is_file():

        raise FileNotFoundError(
            f"생성 파일 누락 {file}"
        )

    if file.stat().st_size == 0:

        raise ValueError(
            f"빈 파일이 생성되었습니다. {file}"
        )


# ==========================================
# 15. 최종 결과
# ==========================================

print("--------------------------------")
print("RoomPlantLab V33 생성 완료")
print(f"식물도감 {len(plants)}종")
print(f"생성 및 검수 파일 {len(generated_files)}개")
print("기존 운영 페이지 유지")
print("--------------------------------")
