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

import ast

print("V33 데이터 변환을 시작합니다.")


# ------------------------------------------
# JavaScript 객체 데이터 읽기
# ------------------------------------------

def read_data(text, start):

    token = re.compile(
        r"""\s+|[A-Za-z_$][\w$]*|.""",
        re.S
    )

    parts = []

    depth = 0

    i = start

    while i < len(text):

        # 문자열 내부의 문장과 HTML 보존

        if text[i] in ('"', "'"):

            quote = text[i]

            j = i + 1

            while (
                j < len(text)
                and text[j] != quote
            ):

                j += (
                    2
                    if text[j] == '\\'
                    else 1
                )

            if j >= len(text):

                raise ValueError(
                    f"문자열 종료 누락 {i}"
                )

            value = text[i:j + 1]

            # 작은따옴표 문자열 변환

            if quote == "'":

                value = json.dumps(
                    ast.literal_eval(value),
                    ensure_ascii=False
                )

            parts.append(value)

            i = j + 1

            continue

        # 일반 데이터 읽기

        m = token.match(text, i)

        t = m.group()

        i = m.end()

        # 불필요한 공백 제거

        if t.isspace():

            continue

        # 객체 및 배열 시작

        if t in ('{', '['):

            depth += 1

        # 객체 및 배열 종료

        elif t in ('}', ']'):

            # 마지막 쉼표 제거

            if parts and parts[-1] == ',':

                parts.pop()

            depth -= 1

        # 따옴표 없는 속성명 변환

        elif (
            t.isidentifier()
            and re.compile(r'\s*:').match(text, i)
        ):

            t = json.dumps(t)

        parts.append(t)

        # 최상위 객체 종료 시 반환

        if depth == 0:

            return json.loads(
                ''.join(parts)
            ), i

    raise ValueError(
        "데이터 끝을 찾지 못했습니다."
    )


# ------------------------------------------
# 데이터 선언 위치 검색
# ------------------------------------------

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

start = match.end()

print(f"데이터 시작 위치 확인 {start}")


# ------------------------------------------
# 데이터 변환 실행
# ------------------------------------------

try:

    data, end = read_data(
        javascript,
        start
    )

except Exception as error:

    print("데이터 변환 실패")

    print(f"오류 내용 {error}")

    raise


# ------------------------------------------
# 데이터 유효성 확인
# ------------------------------------------

if not isinstance(data, dict):

    raise ValueError(
        "추출한 데이터가 객체 형식이 아닙니다."
    )

print("JavaScript 데이터 변환 성공")

print(
    "확인된 데이터 항목",
    list(data.keys())
)


# ------------------------------------------
# 필수 데이터 확인
# ------------------------------------------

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


# ------------------------------------------
# 식물 데이터 분리
# ------------------------------------------

plants = data.pop("plants")

if len(plants) < 100:

    raise ValueError(
        f"식물 데이터가 부족합니다. {len(plants)}종"
    )


# ------------------------------------------
# JSON 파일 생성
# ------------------------------------------

save_json(
    "data/plants.json",
    plants
)

save_json(
    "data/content.json",
    data
)


# ------------------------------------------
# 생성 결과
# ------------------------------------------

print("--------------------------------")

print(f"식물 데이터 {len(plants)}종")

print(
    f"콘텐츠 데이터 {len(data['entries'])}개"
)

print(
    f"사진 데이터 {len(data['photos'])}개"
)

print("V33 데이터 분리 완료")

print("--------------------------------")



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
