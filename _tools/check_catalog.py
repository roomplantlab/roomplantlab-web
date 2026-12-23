import json
import re
import html
import os

from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit


# ==========================================
# RoomPlantLab
# 식물도감 데이터 품질 자동 검수
# ==========================================

ROOT = Path("v33")

DATA = ROOT / "data"

IMAGES = ROOT / "images"

errors = []

warnings = []


# ==========================================
# 01. JSON 중복 키 검사
# ==========================================

def unique(pairs):

    result = {}

    for key, value in pairs:

        if key in result:

            raise ValueError(
                "중복 JSON 키 발견: " + key
            )

        result[key] = value

    return result


# ==========================================
# 02. JSON 불러오기
# ==========================================

def read(name):

    path = DATA / (name + ".json")

    if not path.is_file():

        raise FileNotFoundError(
            "파일 누락: " + str(path)
        )

    return json.loads(

        path.read_text(
            encoding="utf-8"
        ),

        object_pairs_hook=unique

    )


# ==========================================
# 03. HTML 태그 제거
# ==========================================

def text(value):

    if not isinstance(value, str):

        return ""

    return html.unescape(

        re.sub(
            "<[^>]*>",
            "",
            value
        )

    ).strip()


# ==========================================
# 04. URL 형식 검사
# ==========================================

def valid_url(value):

    try:

        parsed = urlsplit(value)

        return (

            parsed.scheme in (
                "http",
                "https"
            )

            and bool(parsed.hostname)

        )

    except Exception:

        return False


# ==========================================
# 05. 상세페이지 별도 비료 정보 확인
# ==========================================

js = (

    ROOT / "js" / "screens.js"

).read_text(
    encoding="utf-8"
)

block = (

    js.split(
        "const bloomData = {"
    )[-1]

    .split("};")[0]

)


def feeding(plant_id):

    match = re.search(

        r"(?m)^\s*"

        + re.escape(plant_id)

        + r":\s*(\[.*?\]),",

        block,

        re.S

    )

    if match and "blossom(p.id)" in js:

        fields = re.findall(

            r'^\s*"(.*)",',

            match[1],

            re.M

        )

        return (

            len(fields) >= 3

            and "비료" in fields[2]

        )

    return False


# ==========================================
# 06. 데이터 불러오기
# ==========================================

plants = read("plants")

pets = read("pets")

content = read("content")

manifest = read("manifest")

credits = content["credits"]


if not isinstance(plants, list):

    raise ValueError(
        "plants.json 배열 형식 오류"
    )

if not isinstance(pets, dict):

    raise ValueError(
        "pets.json 객체 형식 오류"
    )


print("--------------------------------")

print("RoomPlantLab 식물도감 자동 검수")

print("--------------------------------")

print("식물도감:", len(plants), "종")

print("반려동물 정보:", len(pets), "종")


# ==========================================
# 07. 전체 식물 수 및 등록 순서 확인
# ==========================================

ids = [

    p["id"]

    for p in plants

]

if len(ids) < 100:

    errors.append(
        "기존 식물도감 100종 미만"
    )

if ids != manifest["plant_ids"]:

    errors.append(
        "manifest 식물 ID 또는 등록 순서 불일치"
    )


# ==========================================
# 08. ID / 학명 / 식물명 중복 검사
# ==========================================

for key in (

    "id",

    "latin",

    "name"

):

    counts = Counter(

        " ".join(

            p[key].casefold().split()

        )

        for p in plants

    )

    for value, count in counts.items():

        if count > 1:

            message = (

                key

                + " 중복: "

                + value

            )

            if key == "id":

                errors.append(message)

            else:

                warnings.append(message)


# ==========================================
# 09. 식물별 상세 검수
# ==========================================

for i, plant in enumerate(plants):

    plant_id = plant["id"]

    name = plant.get(
        "name",
        plant_id
    )

    def check(ok, label, soft=False):

        if not ok:

            message = (

                str(name)

                + " ["

                + str(plant_id)

                + "] / "

                + label

            )

            if soft:

                warnings.append(message)

            else:

                errors.append(message)


    # --------------------------------------
    # 09-1. 식물 ID 검사
    # --------------------------------------

    check(

        re.fullmatch(
            "[a-z0-9_-]+",
            plant_id
        ),

        "식물 ID 형식 오류"

    )


    # --------------------------------------
    # 09-2. 필수 정보 검사
    # --------------------------------------

    fields = {

        "name": "식물명",

        "latin": "학명",

        "light": "광도",

        "water": "물주기",

        "tip": "관리 가이드",

        "feed": "비료 정보"

    }

    for key, label in fields.items():

        value = text(
            plant.get(key)
        )

        available = bool(value)

        if key == "feed" and not available:

            available = feeding(plant_id)

        check(

            available,

            label + " 누락"

        )


        # 임시 문구 확인

        check(

            not re.search(

                r"TODO|작성 예정|준비 중|undefined|NaN",

                value

            ),

            label + " 임시 문구 확인",

            True

        )


    # --------------------------------------
    # 09-3. 관리 난이도 검사
    # --------------------------------------

    check(

        plant.get("level") in (

            "쉬움",

            "보통",

            "세심한 관리"

        ),

        "관리 난이도 오류"

    )


    # --------------------------------------
    # 09-4. 필터 데이터 검사
    # --------------------------------------

    for key in (

        "dry",

        "shade"

    ):

        check(

            type(plant.get(key)) is bool,

            key + " 필터 데이터 형식 오류"

        )


    # --------------------------------------
    # 09-5. 통합 검색 데이터 연결 검사
    # --------------------------------------

    check(

        plant.get(

            "_search",

            {}

        ).get("key")

        == "plant-" + plant_id,

        "통합검색 ID 연결 오류"

    )


    # --------------------------------------
    # 09-6. 관리정보 및 이미지 출처 검사
    # --------------------------------------

    if i < 8:

        check(

            plant.get(

                "_care",

                {}

            ).get("id")

            == plant_id,

            "관리 정보 연결 오류"

        )

    else:

        credit = credits.get(

            plant_id,

            []

        )

        check(

            len(credit) >= 4

            and valid_url(credit[1])

            and text(credit[2])

            and text(credit[3]),

            "이미지 출처 정보 확인 필요",

            True

        )


    # --------------------------------------
    # 09-7. 대표 이미지 검사
    # --------------------------------------

    image = IMAGES / (

        plant_id + ".webp"

    )

    binary = (

        image.read_bytes()

        if image.is_file()

        else b""

    )

    image_valid = (

        binary[:4] == b"RIFF"

        and binary[8:12] == b"WEBP"

        and len(binary) > 20

        and int.from_bytes(

            binary[4:8],

            "little"

        ) + 8 == len(binary)

    )

    check(

        image_valid,

        "대표 이미지 누락 또는 WebP 구조 오류"

    )


    # --------------------------------------
    # 09-8. 반려동물 정보 연결 검사
    # --------------------------------------

    row = pets.get(plant_id)

    check(

        isinstance(row, dict),

        "반려동물 정보 누락"

    )

    if not isinstance(row, dict):

        continue


    for key in (

        "name",

        "latin"

    ):

        check(

            row.get(key) == plant[key],

            "반려동물 데이터 "

            + key

            + " 불일치"

        )


    # --------------------------------------
    # 09-9. 반려동물 독성 코드 검사
    # --------------------------------------

    codes = [

        row.get("dog"),

        row.get("cat")

    ]

    check(

        all(

            value in (

                "T",

                "N",

                "U",

                "C",

                "X"

            )

            for value in codes

        ),

        "반려동물 독성 코드 오류"

    )


    # --------------------------------------
    # 09-10. 맞춤 추천 조건 검사
    # --------------------------------------

    recommend = row.get("recommend")

    check(

        type(recommend) is bool,

        "반려동물 추천 여부 형식 오류"

    )

    check(

        not recommend

        or (

            "N" in codes

            and row.get("basis") != "속 단위"

        ),

        "반려동물 추천 조건 충돌"

    )


    # --------------------------------------
    # 09-11. 반려동물 출처 검사
    # --------------------------------------

        links = row.get("urls")

    # 신규 등록 식물의 반려동물 자료 검토 대기

    pending_review = (

        links == []

        and codes == ["U", "U"]

        and recommend is False

        and row.get("basis") == "자료 검토 전"

        and row.get("reviewed") is None

    )

    if pending_review:

        check(

            False,

            "반려동물 자료 검토 전",

            True

        )

    else:

        check(

            isinstance(links, list)

            and links

            and all(

                map(valid_url, links)

            ),

            "반려동물 출처 URL 누락 또는 형식 오류"

        )

    check(

        text(row.get("basis")),

        "반려동물 판정 근거 누락"

    )


# ==========================================
# 10. 연결되지 않은 반려동물 데이터 검사
# ==========================================

for plant_id in set(pets) - set(ids):

    warnings.append(

        "식물도감에 없는 반려동물 ID: "

        + plant_id

    )


# ==========================================
# 11. 검수 결과 생성
# ==========================================

report = {

    "total_plants": len(plants),

    "total_pets": len(pets),

    "error_count": len(errors),

    "warning_count": len(warnings),

    "errors": errors,

    "warnings": warnings

}

Path(

    "catalog-quality-report.json"

).write_text(

    json.dumps(

        report,

        ensure_ascii=False,

        indent=2

    ),

    encoding="utf-8"

)


# ==========================================
# 12. GitHub Actions 로그 표시
# ==========================================

def log_message(value):

    return (

        str(value)

        .replace("%", "%25")

        .replace("\r", "%0D")

        .replace("\n", "%0A")

    )


for message in errors:

    print(

        "::error::"

        + log_message(message)

    )

for message in warnings:

    print(

        "::warning::"

        + log_message(message)

    )


# ==========================================
# 13. GitHub 요약 보고서
# ==========================================

summary = os.environ.get(

    "GITHUB_STEP_SUMMARY"

)

if summary:

    with open(

        summary,

        "a",

        encoding="utf-8"

    ) as f:

        print(

            "## 🌱 RoomPlantLab 식물도감 품질 검수",

            file=f

        )

        print("", file=f)

        print("| 검수 항목 | 결과 |", file=f)

        print("|---|---:|", file=f)

        print(

            f"| 전체 식물 | {len(plants)}종 |",

            file=f

        )

        print(

            f"| 반려동물 정보 | {len(pets)}종 |",

            file=f

        )

        print(

            f"| 오류 | {len(errors)}건 |",

            file=f

        )

        print(

            f"| 경고 | {len(warnings)}건 |",

            file=f

        )

        print("", file=f)

        if errors:

            print(

                "### ❌ 수정 필요",

                file=f

            )

            for message in errors:

                print(

                    "- " + html.escape(message),

                    file=f

                )

        if warnings:

            print(

                "### ⚠️ 확인 권장",

                file=f

            )

            for message in warnings:

                print(

                    "- " + html.escape(message),

                    file=f

                )

        if not errors and not warnings:

            print(

                "✅ 모든 데이터 품질 검수 통과",

                file=f

            )


# ==========================================
# 14. 최종 결과
# ==========================================

print("--------------------------------")

print("전체 식물:", len(plants), "종")

print("오류:", len(errors), "건")

print("경고:", len(warnings), "건")

print("--------------------------------")

if errors:

    raise SystemExit(

        "Catalog Quality Check FAILED"

    )

print("Catalog Quality Check PASS")
