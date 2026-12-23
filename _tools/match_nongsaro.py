import json
import sys

from pathlib import Path
from collections import defaultdict, Counter

from taxonomy import norm, build


# ----------------------------------------
# JSON 파일 읽기
# ----------------------------------------

def read(file):

    return json.loads(

        Path(file).read_text(
            encoding="utf-8"
        )

    )


# ----------------------------------------
# 기존 도감 불러오기
# ----------------------------------------

plants = read(
    "v33/data/plants.json"
)

demo = len(sys.argv) == 1


# ----------------------------------------
# 샘플 데이터
# ----------------------------------------

rows = [

    {
        "id": "T1",
        "latin": " MONSTERA  deliciosa "
    },

    {
        "id": "T2",
        "latin": "Monstera adansonii"
    },

    {
        "id": "T3",
        "latin": "Calla pertusa"
    },

    {
        "id": "T4",
        "latin": "Phalaenopsis spp."
    },

    {
        "id": "T5",
        "latin": "Stromanthe thalia"
    },

    {
        "id": "T6",
        "latin": "Citrus × limon"
    },

    {
        "id": "T7",
        "latin": "Rosmarinus officinalis"
    },

    {
        "id": "T8",
        "latin": "Sansevieria trifasciata"
    },

    {
        "id": "T9",
        "latin": "Philodendron xanadu"
    },

    {
        "id": "T10",
        "latin": "Aloe vera"
    }

] if demo else read(sys.argv[1])


# ----------------------------------------
# 데이터 유효성 검사
# ----------------------------------------

for group in (plants, rows):

    if not isinstance(group, list) or not group:

        raise ValueError(
            "빈 목록 또는 형식 오류"
        )

    ids = [

        str(x["id"]).strip()

        if x["id"] is not None

        else ""

        for x in group

    ]

    if not all(ids) or len(ids) != len(set(ids)):

        raise ValueError(
            "ID 누락 또는 중복"
        )


# ----------------------------------------
# Kew 학명 사전 생성
# ----------------------------------------

tax = build(plants)


# ----------------------------------------
# 농사로 데이터 검색 인덱스
# ----------------------------------------

index = defaultdict(set)

for row in rows:

    key = norm(
        row.get("latin") or ""
    )

    if key:

        index[key].add(
            str(row["id"]).strip()
        )

if not index:

    raise ValueError(
        "비교할 학명이 없습니다"
    )


# ----------------------------------------
# 학명과 이명별 식물 ID 연결
# ----------------------------------------

owners = defaultdict(set)

for pid, t in tax.items():

    names = [

        t["latin"],

        t["reference"]

    ] + t["synonyms"]

    for n in names:

        owners[norm(n)].add(pid)


# ----------------------------------------
# 자동 매칭 실행
# ----------------------------------------

report = {}

for pid, t in tax.items():

    found = {

        k

        for k in index

        if pid in owners.get(k, ())

    }

    hits = sorted({

        i

        for k in found

        for i in index[k]

    })

    allowed = set(
        map(norm, t["auto"])
    )

    # 학명 검수 대상

    if not allowed:

        status = "review_name"

    # 중복 후보 발견

    elif (

        len(hits) > 1

        or any(

            len(owners[k]) > 1

            for k in found

        )

    ):

        status = "review_duplicate"

    # 일치 데이터 없음

    elif not hits:

        status = "unmatched"

    # 자동 연결 제외 대상

    elif not found <= allowed:

        status = "review_name"

    # 기존 학명 완전 일치

    elif norm(t["latin"]) in found:

        status = "exact"

    # 정명 또는 이명 기반 매칭

    else:

        status = "synonym"

    report[pid] = {

        "status": status,

        "candidates": hits,

        "matched": sorted(found),

        "latin": t["latin"],

        "reference": t["reference"]

    }


# ----------------------------------------
# 샘플 데이터 테스트
# ----------------------------------------

if demo:

    expected = {

        "monstera": "exact",

        "lemon": "exact",

        "adanson": "review_duplicate",

        "orchid": "review_name",

        "peace": "review_name",

        "triostar": "review_name",

        "aloe": "review_name",

        "rosemary": "synonym",

        "snake": "synonym",

        "xanadu": "synonym"

    }

    for pid, expected_status in expected.items():

        actual = report[pid]["status"]

        if actual != expected_status:

            raise ValueError(

                "테스트 실패 "

                + pid

                + " / 실제 결과 "

                + actual

            )

    print("샘플 테스트 PASS")


# ----------------------------------------
# 결과 통계
# ----------------------------------------

stats = Counter(

    x["status"]

    for x in report.values()

)

print("--------------------------------")

print("RoomPlantLab 매칭 결과")

print("--------------------------------")

print("전체 식물:", len(plants))

print("학명 일치:", stats["exact"])

print("이명 매칭:", stats["synonym"])

print(
    "학명 검수 필요:",
    stats["review_name"]
)

print(
    "중복 후보:",
    stats["review_duplicate"]
)

print(
    "미매칭:",
    stats["unmatched"]
)

print("--------------------------------")


# ----------------------------------------
# 매칭 보고서 JSON 저장
# ----------------------------------------

Path("match-report.json").write_text(

    json.dumps(

        {

            "demo": demo,

            "plants": report

        },

        ensure_ascii=False,

        indent=2

    ),

    encoding="utf-8"

)

print("매칭 보고서 저장 완료")
