import json
import re
import shutil
import sys

from pathlib import Path
from urllib.parse import urlsplit


# ==========================================
# RoomPlantLab 신규 식물 자동 등록
# ==========================================

DATA = Path("v33/data")

IMAGES = Path("v33/images")

BOX = Path("plant-inbox")


# ==========================================
# 01. 기본 함수
# ==========================================

def read(path):

    return json.loads(

        path.read_text(
            encoding="utf-8"
        )

    )


def need(condition, message):

    if not condition:

        raise ValueError(message)


def valid_link(value):

    parsed = urlsplit(value)

    return (

        parsed.scheme == "https"

        and bool(parsed.hostname)

        and not re.search(
            r"""[\s<>"']""",
            value
        )

    )


# ==========================================
# 02. 실행 모드
# ==========================================

mode = sys.argv[1] if len(sys.argv) > 1 else "demo"

need(

    mode in ("demo", "register"),

    "잘못된 실행 모드"

)

print("--------------------------------")

print("RoomPlantLab 신규 식물 등록 시작")

print("실행 모드:", mode)

print("--------------------------------")


# ==========================================
# 03. 기존 데이터 읽기
# ==========================================

plants = read(
    DATA / "plants.json"
)

pets = read(
    DATA / "pets.json"
)

manifest = read(
    DATA / "manifest.json"
)

content = read(
    DATA / "content.json"
)

before_count = len(plants)

print("기존 식물:", before_count, "종")


# ==========================================
# 04. 자동 테스트용 샘플 생성
# ==========================================

if mode == "demo":

    BOX = Path("demo-inbox")

    BOX.mkdir(
        exist_ok=True
    )

    shutil.copyfile(

        IMAGES / "balm.webp",

        BOX / "qa-test.webp"

    )

    sample = {

        key: plants[-1][key]

        for key in (

            "level",

            "light",

            "water",

            "tip",

            "dry",

            "shade"

        )

    }

    sample.update(

        name="검수식물",

        latin="Testus fictus",

        alias="검수별칭",

        categories=["허브"],

        feed="테스트용 비료 안내",

        credit=content["credits"]["balm"]

    )

    (
        BOX / "qa-test.json"
    ).write_text(

        json.dumps(

            sample,

            ensure_ascii=False

        ),

        encoding="utf-8"

    )

    print("테스트용 식물 생성 완료")


# ==========================================
# 05. 등록 대상 파일 확인
# ==========================================

files = sorted(

    BOX.glob("*.json")

)

need(

    files,

    "등록할 JSON 파일이 없습니다."

)

json_names = {

    file.stem

    for file in files

}

image_names = {

    file.stem

    for file in BOX.glob("*.webp")

}

need(

    json_names == image_names,

    "JSON과 WebP 파일명이 일치하지 않습니다."

)

print("신규 등록 대상:", len(files), "종")


# ==========================================
# 06. 카테고리 기준
# ==========================================

allowed_categories = {
    "관엽식물",
    "다육식물",
    "야자류",
    "고사리류",
    "꽃식물",
    "과실수",
    "허브",
    "텃밭·작물",
    "정원수·조경",
    "자원식물",
    "식충식물",
    "수생식물"
}

registered = []


# ==========================================
# 07. 식물별 등록
# ==========================================

for file in files:

    plant_id = file.stem

    print("--------------------------------")

    print("등록 검수:", plant_id)


    # --------------------------------------
    # ID 중복 및 형식 검사
    # --------------------------------------

    need(

        re.fullmatch(

            "[a-z][a-z0-9-]*",

            plant_id

        )

        and plant_id not in pets

        and plant_id not in manifest["plant_ids"]

        and not (

            IMAGES / (plant_id + ".webp")

        ).exists(),

        "ID 중복 또는 형식 오류: " + plant_id

    )


    # --------------------------------------
    # 기본 데이터 검사
    # --------------------------------------

    row = read(file)

    required = [

        "name",

        "latin",

        "light",

        "water",

        "tip",

        "level",

        "feed"

    ]

    for key in required + ["alias"]:

        value = row.get(key, "")

        need(

            isinstance(value, str)

            and not re.search(
                "[<>]",
                value
            )

            and (
                key == "alias"
                or value.strip()
            ),

            plant_id + " / 입력 확인: " + key

        )

        row[key] = value.strip()


    # --------------------------------------
    # 식물명 및 학명 중복 검사
    # --------------------------------------

    for key in ("name", "latin"):

        incoming = " ".join(

            row[key].casefold().split()

        )

        need(

            all(

                " ".join(

                    plant[key].casefold().split()

                ) != incoming

                for plant in plants

            ),

            key + " 중복: " + row[key]

        )


    # --------------------------------------
    # 카테고리 검사
    # --------------------------------------

    categories = row.get("categories")

    need(

        isinstance(categories, list)

        and categories

        and set(categories) <= allowed_categories,

        "카테고리 확인 필요: " + plant_id

    )


    # --------------------------------------
    # 관리 난이도 검사
    # --------------------------------------

    need(

        row["level"] in (

            "쉬움",

            "보통",

            "세심한 관리"

        ),

        "관리 난이도 오류: " + plant_id

    )


    # --------------------------------------
    # 필터 형식 검사
    # --------------------------------------

    for key in ("shade", "dry"):

        need(

            type(row.get(key)) is bool,

            "필터 형식 오류: " + key

        )


    # --------------------------------------
    # 이미지 출처 검사
    # --------------------------------------

    credit = row.get("credit")

    need(

        isinstance(credit, list)

        and len(credit) == 5

        and all(

            isinstance(value, str)

            and value.strip()

            for value in credit

        )

        and valid_link(credit[1])

        and valid_link(credit[4]),

        "이미지 출처 확인 필요: " + plant_id

    )


    # --------------------------------------
    # WebP 이미지 파일 검사
    # --------------------------------------

    image_file = BOX / (plant_id + ".webp")

    binary = image_file.read_bytes()

    need(

        len(binary) > 20

        and binary[:4] == b"RIFF"

        and binary[8:12] == b"WEBP"

        and int.from_bytes(

            binary[4:8],

            "little"

        ) + 8 == len(binary),

        "WebP 이미지 오류: " + plant_id

    )


    # --------------------------------------
    # 식물 데이터 자동 생성
    # --------------------------------------

    plant = {

        key: row[key]

        for key in required + [

            "shade",

            "dry",

            "alias",

            "categories"

        ]

    }

    plant["id"] = plant_id


    # --------------------------------------
    # 통합검색 자동 생성
    # --------------------------------------

    plant["_search"] = {

        "key": "plant-" + plant_id,

        "group": "식물 도감",

        "title": plant["name"] + " 키우기",

        "img": "images/" + plant_id + ".webp",

        "text": " ".join(

            [

                plant[key]

                for key in required + ["alias"]

            ]

            + categories

        )

    }


    # --------------------------------------
    # 비료 관리 HTML 자동 생성
    # --------------------------------------

    plant["feed"] = (

        '<section class="feeding">'

        + "<h2>"

        + plant["name"]

        + " 비료 관리</h2>"

        + "<p>"

        + plant["feed"]

        + "</p></section>"

    )


    # --------------------------------------
    # 식물도감 등록
    # --------------------------------------

    plants.append(plant)


    # --------------------------------------
    # manifest 자동 등록
    # --------------------------------------

    manifest["plant_ids"].append(

        plant_id

    )


    # --------------------------------------
    # 이미지 출처 자동 등록
    # --------------------------------------

    content["credits"][plant_id] = credit


    # --------------------------------------
    # 반려동물 안전 초기값 자동 생성
    # --------------------------------------

    pets[plant_id] = {

        "name": plant["name"],

        "latin": plant["latin"],

        "dog": "U",

        "cat": "U",

        "recommend": False,

        "basis": "자료 검토 전",

        "sourceName": "",

        "urls": [],

        "reviewed": None,

        "note": (

            "강아지와 고양이에 대한 독성 자료를 "

            "아직 확인하지 못했어요."

        )

    }


    # --------------------------------------
    # 대표 이미지 이동
    # --------------------------------------

    image_file.rename(

        IMAGES / (plant_id + ".webp")

    )


    # 등록 완료된 대기 파일 제거

    file.unlink()


    registered.append({

        "id": plant_id,

        "name": plant["name"],

        "latin": plant["latin"]

    })

    print("등록 완료:", plant["name"])


# ==========================================
# 08. 등록 결과 저장
# ==========================================

outputs = {

    "plants": plants,

    "pets": pets,

    "manifest": manifest,

    "content": content

}

for filename, value in outputs.items():

    path = DATA / (filename + ".json")

    path.write_text(

        json.dumps(

            value,

            ensure_ascii=False,

            indent=2

        ) + "\n",

        encoding="utf-8"

    )


# ==========================================
# 09. 등록 결과 보고서
# ==========================================

report = {

    "mode": mode,

    "before": before_count,

    "added": len(registered),

    "after": len(plants),

    "registered": registered

}

Path(

    "plant-registration-report.json"

).write_text(

    json.dumps(

        report,

        ensure_ascii=False,

        indent=2

    ),

    encoding="utf-8"

)


# ==========================================
# 10. 최종 결과
# ==========================================

need(

    len(plants) == before_count + len(files),

    "등록 수량 불일치"

)

print("--------------------------------")

print("신규 식물 등록 완료")

print("기존 식물:", before_count, "종")

print("추가 식물:", len(registered), "종")

print("전체 식물:", len(plants), "종")

print("--------------------------------")
