"""
RoomPlantLab V33
독립형 데이터 빌드 및 검수

기존 preview-v32.html을 사용하지 않습니다.
"""

import json
import re

from pathlib import Path


# ==========================================
# 01. 기본 경로
# ==========================================

ROOT = Path("_site/v33")

DATA = ROOT / "data"

IMAGES = ROOT / "images"


print("RoomPlantLab V33 독립 빌드 시작")


# ==========================================
# 02. JSON 읽기 및 저장
# ==========================================

def read_json(name):

    path = DATA / name

    if not path.is_file():

        raise FileNotFoundError(
            f"데이터 파일 누락 {path}"
        )

    return json.loads(
        path.read_text(
            encoding="utf-8"
        )
    )


def save_json(name, obj):

    (DATA / name).write_text(
        json.dumps(
            obj,
            ensure_ascii=False,
            separators=(",", ":")
        ),
        encoding="utf-8"
    )


# ==========================================
# 03. 필수 파일 확인
# ==========================================

required_files = [
    ROOT / "index.html",
    ROOT / "css" / "site.css",
    ROOT / "css" / "mobile.css",
    ROOT / "css" / "home.css",
    ROOT / "css" / "screens.css",
    ROOT / "js" / "app.js",
    ROOT / "js" / "screens.js",
    DATA / "plants.json",
    DATA / "symptoms.json",
    DATA / "content.json",
    DATA / "manifest.json"
]

for file in required_files:

    if not file.is_file():

        raise FileNotFoundError(
            f"필수 파일 누락 {file}"
        )

    if file.stat().st_size == 0:

        raise ValueError(
            f"빈 파일 발견 {file}"
        )


# ==========================================
# 04. 독립 데이터 읽기
# ==========================================

plants = read_json("plants.json")

symptoms = read_json("symptoms.json")

content = read_json("content.json")

manifest = read_json("manifest.json")


# ==========================================
# 05. 식물 데이터 검증
# ==========================================

ids = [
    plant["id"]
    for plant in plants
]

if len(plants) < 100:

    raise ValueError(
        f"식물 수량 오류 {len(plants)}종"
    )

if len(ids) != len(set(ids)):

    raise ValueError(
        "식물 ID 중복"
    )

if ids != manifest["plant_ids"]:

    raise ValueError(
        "식물 순서 또는 ID 변경 감지"
    )

for plant in plants:

    plant_id = plant["id"]

    if not re.fullmatch(
        r"[a-z0-9-]+",
        plant_id
    ):

        raise ValueError(
            f"잘못된 식물 ID {plant_id}"
        )

    if not plant.get("name"):

        raise ValueError(
            f"식물명 누락 {plant_id}"
        )

    if plant["_search"]["key"] != (
        "plant-" + plant_id
    ):

        raise ValueError(
            f"식물 검색 연결 오류 {plant_id}"
        )


# ==========================================
# 06. 증상 가이드 검증
# ==========================================

if len(symptoms) != 50:

    raise ValueError(
        f"증상 수량 오류 {len(symptoms)}개"
    )

symptom_keys = [
    item["entry"]["key"]
    for item in symptoms
]

if len(set(symptom_keys)) != 50:

    raise ValueError(
        "증상 ID 중복"
    )

if symptom_keys != manifest["symptom_keys"]:

    raise ValueError(
        "증상 가이드 순서 또는 ID 변경 감지"
    )

for item in symptoms:

    if not item.get("questions"):

        raise ValueError(
            f"증상 질문 누락 {item['entry']['key']}"
        )


# ==========================================
# 07. 이미지 검증
# ==========================================

image_names = ids + [
    "hero",
    "lab-1",
    "lab-2",
    "lab-3",
    "lab-4",
    "compare-hydrangea"
]

for name in image_names:

    image = IMAGES / f"{name}.webp"

    if not image.is_file():

        raise FileNotFoundError(
            f"이미지 누락 {image.name}"
        )

    with image.open("rb") as file:

        header = file.read(12)

    if (
        header[:4] != b"RIFF"
        or header[8:12] != b"WEBP"
    ):

        raise ValueError(
            f"이미지 형식 오류 {image.name}"
        )


# ==========================================
# 08. 기존 화면 기능과 데이터 연결
# ==========================================

if len(content["entries"]) != 9:

    raise ValueError(
        "기타 콘텐츠 데이터 수량 오류"
    )

plant_entries = [
    plant.pop("_search")
    for plant in plants
]

symptom_entries = [
    item["entry"]
    for item in symptoms
]

other_entries = content["entries"]

content["entries"] = (
    plant_entries
    + symptom_entries
    + other_entries
)

content["questions"] = {
    item["entry"]["key"]: item["questions"]
    for item in symptoms
}

content["care"] = [
    plant.pop("_care")
    for plant in plants[:8]
]

content["photos"] = [
    f"images/{plant_id}.webp"
    for plant_id in ids[8:]
]


# ==========================================
# 08-1. 대표 사진 및 상세 사진 자동 연결
# ==========================================

photo_file = DATA / "photos.json"

photo_count = 0

if photo_file.is_file():

    by_id = {
        p["id"]: p
        for p in plants
    }

    seen = set()

    for row in read_json("photos.json"):

        path = row["detail"]

        match = re.fullmatch(
            r"detail/([a-z][a-z0-9-]*)[.]webp",
            path
        )

        # 상세 사진 경로 및 중복 검사
        if not match or path in seen:

            raise ValueError(
                f"상세 사진 경로 확인: {path}"
            )

        seen.add(path)

        plant = by_id.get(match[1])

        file = IMAGES / path

        # 아직 등록되지 않은 식물 또는 사진은 건너뛰기
        if plant is None or not file.is_file():

            continue

        # 식물 학명과 사진 데이터 학명 대조
        if (
            plant["latin"].strip().casefold()
            != row["latin"].strip().casefold()
        ):

            raise ValueError(
                f"상세 사진 학명 불일치: {path}"
            )

        # WebP 이미지 형식 검사
        with file.open("rb") as stream:

            header = stream.read(12)

        if (
            header[:4] != b"RIFF"
            or header[8:12] != b"WEBP"
        ):

            raise ValueError(
                f"상세 WebP 오류: {path}"
            )

        # 대표 및 상세 사진 출처 검사
        for key in ("credit", "detailCredit"):

            a = row[key]

            if not (
                isinstance(a, list)
                and len(a) == 5
                and all(
                    isinstance(v, str)
                    and v.strip()
                    for v in a
                )
                and all(
                    a[j].startswith("https://")
                    for j in (1, 4)
                )
            ):

                raise ValueError(
                    f"사진 출처 확인: {path}"
                )

        # 대표 사진 출처 연결
        plant["coverCredit"] = row["credit"]

        # 동일 사진은 중복 연결하지 않음
        if row["credit"] == row["detailCredit"]:

            continue

        # 상세 사진 및 출처 연결
        plant["detailPhoto"] = "images/" + path

        plant["detailCredit"] = row["detailCredit"]

        photo_count += 1

print(
    "상세 사진 별도 연결:",
    photo_count,
    "종"
)

if len(content["entries"]) != len(plants) + len(symptoms) + len(other_entries):

    raise ValueError(
        "최종 검색 데이터 수량 오류"
    )

keys = [e["key"] for e in content["entries"]]
if len(keys) != len(set(keys)):
    raise ValueError("통합 검색 ID 중복")
if len(set(image_names)) != len(image_names):
    raise ValueError("이미지 ID 충돌")
if len(content["questions"]) != 50:

    raise ValueError(
        "최종 증상 데이터 수량 오류"
    )


# ==========================================
# 10. 배포 데이터 생성
# ==========================================

save_json(
    "plants.json",
    plants
)

save_json(
    "content.json",
    content
)


# ==========================================
# 11. 빌드 전용 파일 제외
# ==========================================

(DATA / "symptoms.json").unlink()

(DATA / "manifest.json").unlink()


# ==========================================
# 12. 기존 대용량 이미지 포함 여부 확인
# ==========================================

check_files = [
    ROOT / "js" / "screens.js",
    ROOT / "css" / "screens.css",
    DATA / "plants.json",
    DATA / "content.json"
]

for file in check_files:

    text = file.read_text(
        encoding="utf-8"
    )

    if "data:image/webp;base64," in text:

        raise ValueError(
            f"분리되지 않은 WebP 이미지 발견 {file}"
        )


# ==========================================
# 13. 최종 완료
# ==========================================

print("--------------------------------")

print("RoomPlantLab V33 독립 빌드 성공")

print(f"식물도감 {len(plants)}종")

print(f"증상 가이드 {len(symptoms)}개")

print(f"이미지 {len(image_names)}개")

print(
    f"통합 검색 데이터 {len(content['entries'])}개"
)

print("독립 데이터 연결 정상")

print("--------------------------------")
