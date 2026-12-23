"""
RoomPlantLab V33
기존 데이터 및 이미지 일회성 독립 프로그램
"""

import base64
import json
import re
import shutil

from pathlib import Path


# ==========================================
# 01. 작업 경로
# ==========================================

ROOT = Path("_site/v33")

DATA = ROOT / "data"

IMAGES = ROOT / "images"

TARGET = Path("v33")


print("V33 데이터 독립 작업 시작")


# ==========================================
# 02. JSON 읽기 및 저장
# ==========================================

def read_json(name):

    return json.loads(
        (DATA / name).read_text(
            encoding="utf-8"
        )
    )


def save_json(name, obj):

    (DATA / name).write_text(
        json.dumps(
            obj,
            ensure_ascii=False,
            indent=2
        ) + "\n",
        encoding="utf-8"
    )

    print(f"저장 완료 {name}")


# ==========================================
# 03. 기존 데이터 읽기
# ==========================================

plants = read_json("plants.json")

content = read_json("content.json")

entries = content.pop("entries")

questions = content.pop("questions")

photos = content.pop("photos")


# ==========================================
# 04. 기존 데이터 검증
# ==========================================

if len(plants) != 100:

    raise ValueError(
        f"식물 데이터 수량 오류 {len(plants)}"
    )

if len(entries) != 159:

    raise ValueError(
        f"검색 데이터 수량 오류 {len(entries)}"
    )

if len(photos) != 92:

    raise ValueError(
        f"기존 사진 수량 오류 {len(photos)}"
    )

if len(questions) != 50:

    raise ValueError(
        f"증상 데이터 수량 오류 {len(questions)}"
    )

if len(content["care"]) != 8:

    raise ValueError(
        "기본 관리 데이터 수량 오류"
    )

print("기존 데이터 검증 완료")


# ==========================================
# 05. 식물 ID 검증
# ==========================================

ids = [
    plant["id"]
    for plant in plants
]

if len(set(ids)) != 100:

    raise ValueError(
        "중복 식물 ID 발견"
    )

for plant_id in ids:

    if not re.fullmatch(
        r"[a-z0-9-]+",
        plant_id
    ):

        raise ValueError(
            f"잘못된 식물 ID {plant_id}"
        )

expected_keys = [
    "plant-" + plant_id
    for plant_id in ids
]

actual_keys = [
    entry["key"]
    for entry in entries[:100]
]

if expected_keys != actual_keys:

    raise ValueError(
        "식물 정보와 검색 데이터 순서 불일치"
    )

guide_keys = {
    entry["key"]
    for entry in entries[100:150]
}

if set(questions) != guide_keys:

    raise ValueError(
        "증상 질문과 검색 데이터 불일치"
    )

for i in range(8):

    if content["care"][i]["id"] != ids[i]:

        raise ValueError(
            f"기본 식물 관리 데이터 불일치 {ids[i]}"
        )


# ==========================================
# 06. 이미지 저장 폴더 생성
# ==========================================

if IMAGES.exists():

    raise FileExistsError(
        "이미 이미지 폴더가 존재합니다. "
        "중복 실행 여부를 확인하세요."
    )

IMAGES.mkdir(
    parents=True
)


# ==========================================
# 07. Base64 이미지를 WebP로 변환
# ==========================================

def save_image(name, url):

    if not url.startswith(
        "data:image/webp;base64,"
    ):

        raise ValueError(
            f"지원하지 않는 이미지 {name}"
        )

    binary = base64.b64decode(
        url.split(",", 1)[1],
        validate=True
    )

    if (
        binary[:4] != b"RIFF"
        or binary[8:12] != b"WEBP"
    ):

        raise ValueError(
            f"WebP 파일 오류 {name}"
        )

    path = IMAGES / f"{name}.webp"

    if path.exists():

        if path.read_bytes() != binary:

            raise ValueError(
                f"동일 파일명 이미지 충돌 {name}"
            )

    path.write_bytes(binary)

    return f"images/{path.name}"


# ==========================================
# 08. 기존 식물 이미지 92개 분리
# ==========================================

for plant_id, url in zip(
    ids[8:],
    photos
):

    save_image(
        plant_id,
        url
    )

print("식물 이미지 92개 분리 완료")


# ==========================================
# 09. JavaScript 내부 이미지 분리
# ==========================================

pattern = (
    r"data:image/webp;base64,"
    r"[A-Za-z0-9+/=]+"
)

js_path = ROOT / "js" / "screens.js"

javascript = js_path.read_text(
    encoding="utf-8"
)

image_names = ids[:8] + [
    "lab-1",
    "lab-2",
    "lab-3",
    "lab-4",
    "compare-hydrangea"
]

found_images = re.findall(
    pattern,
    javascript
)

if len(found_images) != 13:

    raise ValueError(
        "JavaScript 내 이미지 수량 오류 "
        f"{len(found_images)}개"
    )

name_iterator = iter(image_names)


def replace_js_image(match):

    name = next(name_iterator)

    return save_image(
        name,
        match.group(0)
    )


javascript = re.sub(
    pattern,
    replace_js_image,
    javascript
)

js_path.write_text(
    javascript,
    encoding="utf-8"
)

print("JavaScript 이미지 13개 분리 완료")


# ==========================================
# 10. 홈 메인 이미지 분리
# ==========================================

css_path = ROOT / "css" / "screens.css"

css = css_path.read_text(
    encoding="utf-8"
)


def replace_css_image(match):

    path = save_image(
        "hero",
        match.group(0)
    )

    return "../" + path


css, image_count = re.subn(
    pattern,
    replace_css_image,
    css
)

if image_count < 1:

    raise ValueError(
        "홈 메인 이미지를 찾을 수 없습니다."
    )

css_path.write_text(
    css,
    encoding="utf-8"
)

print("홈 메인 이미지 분리 완료")


# ==========================================
# 11. 식물별 검색 및 관리 정보 통합
# ==========================================

for index, plant in enumerate(plants):

    plant["_search"] = entries[index]

    if index < 8:

        plant["_care"] = content["care"][index]


del content["care"]


# ==========================================
# 12. 증상 가이드 50개 독립
# ==========================================

symptoms = []

for entry in entries[100:150]:

    key = entry["key"]

    symptoms.append({
        "entry": entry,
        "questions": questions[key]
    })


# ==========================================
# 13. 기타 콘텐츠 분리
# ==========================================

content["entries"] = entries[150:]


# ==========================================
# 14. 독립 JSON 파일 저장
# ==========================================

save_json(
    "plants.json",
    plants
)

save_json(
    "symptoms.json",
    symptoms
)

save_json(
    "content.json",
    content
)


# ==========================================
# 15. 파일 순서 보호용 정보 생성
# ==========================================

manifest = {
    "plant_ids": ids,
    "symptom_keys": [
        item["entry"]["key"]
        for item in symptoms
    ]
}

save_json(
    "manifest.json",
    manifest
)


# ==========================================
# 16. 이미지 최종 검증
# ==========================================

image_files = list(
    IMAGES.glob("*.webp")
)

if len(image_files) != 106:

    raise ValueError(
        f"이미지 수량 불일치 {len(image_files)}개"
    )

for file in image_files:

    if file.stat().st_size == 0:

        raise ValueError(
            f"빈 이미지 발견 {file.name}"
        )


# ==========================================
# 17. 기존 파일 덮어쓰기 보호
# ==========================================

new_paths = [
    "data",
    "images",
    "css/screens.css",
    "js/screens.js"
]

for relative_path in new_paths:

    if (TARGET / relative_path).exists():

        raise FileExistsError(
            f"덮어쓰기 방지 {relative_path}"
        )


# ==========================================
# 18. GitHub 작업 폴더로 복사
# ==========================================

shutil.copytree(
    DATA,
    TARGET / "data"
)

shutil.copytree(
    IMAGES,
    TARGET / "images"
)

shutil.copy2(
    js_path,
    TARGET / "js" / "screens.js"
)

shutil.copy2(
    css_path,
    TARGET / "css" / "screens.css"
)

shutil.copy2(
    ROOT / "index.html",
    TARGET / "index.html"
)


# ==========================================
# 19. 최종 결과 출력
# ==========================================

total_size = sum(
    file.stat().st_size
    for file in image_files
)

print("--------------------------------")

print("V33 데이터 독립 작업 완료")

print(f"식물 {len(plants)}종")

print(f"증상 가이드 {len(symptoms)}개")

print(f"이미지 {len(image_files)}개")

print(
    f"이미지 용량 {total_size / 1024 / 1024:.2f}MB"
)

print("--------------------------------")
