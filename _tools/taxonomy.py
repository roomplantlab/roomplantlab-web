import hashlib
import json
import unicodedata
import zipfile

from collections import defaultdict
from pathlib import Path


# ----------------------------------------
# RoomPlantLab 식물 학명 사전 생성
# Source: Royal Botanic Gardens, Kew
# WCVP 2026-06-04
# ----------------------------------------

def norm(s):

    s = unicodedata.normalize(
        "NFKC",
        s
    ).casefold()

    s = s.replace("’", "'")
    s = s.replace("‘", "'")

    return " ".join(s.split())


def build(plants):

    print("--------------------------------")
    print("식물 학명 및 이명 사전 생성 시작")
    print("--------------------------------")

    raw = Path("wcvp.zip").read_bytes()

    sha = hashlib.sha256(raw).hexdigest()

    expected_sha = (
        "d32ea2b3a85e489b14e83bcc9eae7274532e1d113753f7be290d4b2dfde573fa"
    )

    if sha != expected_sha:

        raise ValueError(
            "WCVP 버전 변경 또는 파일 손상. "
            "원본 재검수 필요"
        )

    z = zipfile.ZipFile("wcvp.zip")

    # ------------------------------------
    # WCVP 원본 데이터 읽기
    # ------------------------------------

    def records():

        with z.open("wcvp_names.csv") as f:

            next(f)

            for line in f:

                a = (
                    line.decode("utf-8")
                    .rstrip("\r\n")
                    .split("|")
                )

                yield (
                    a[0],
                    a[3],
                    a[21],
                    a[23],
                    a[2]
                )

    # ------------------------------------
    # 자동 연결을 제한할 특수 식물
    # ------------------------------------

    special = {

        "Spathiphyllum spp.":
            "Spathiphyllum",

        "Phalaenopsis spp.":
            "Phalaenopsis",

        "Stromanthe thalia 'Triostar'":
            "Stromanthe thalia",

        "Hibiscus rosa-sinensis":
            "Hibiscus × rosa-sinensis",

        "Alocasia × amazonica":
            "Alocasia × amazonica"

    }

    wanted = {

        special.get(
            p["latin"],
            p["latin"]
        )

        for p in plants

    }

    targets = defaultdict(set)

    # ------------------------------------
    # 기존 식물의 WCVP 식별번호 검색
    # ------------------------------------

    for uid, status, name, aid, rank in records():

        if name not in wanted:
            continue

        valid = status in (
            "Accepted",
            "Synonym"
        )

        special_case = (

            name == "Alocasia × amazonica"

            and status == "Invalid"

        )

        if valid or special_case:

            if aid:

                targets[name].add(aid)

    ids = set().union(
        *targets.values()
    )

    ref = {}

    aliases = defaultdict(set)

    # ------------------------------------
    # 정명 및 이명 수집
    # ------------------------------------

    for uid, status, name, aid, rank in records():

        if (
            uid in ids
            and status in (
                "Accepted",
                "Artificial Hybrid"
            )
        ):

            ref[uid] = (
                name,
                rank
            )

        if (
            aid in ids
            and status == "Synonym"
            and rank == "Species"
        ):

            aliases[aid].add(name)

    # ------------------------------------
    # 다른 식물과 이름이 겹치는지 검사
    # ------------------------------------

    names = {

        norm(n)

        for group in aliases.values()

        for n in group

    }

    names.update(

        norm(n)

        for n, r in ref.values()

    )

    blocked = set()

    for uid, status, name, aid, rank in records():

        k = norm(name)

        if k not in names:
            continue

        if (
            aid not in ids

            or status not in (
                "Accepted",
                "Synonym"
            )
        ):

            blocked.add(k)

    # ------------------------------------
    # 학명별 식물 소유 관계 확인
    # ------------------------------------

    owners = defaultdict(set)

    for aid, (name, rank) in ref.items():

        for n in aliases[aid] | {name}:

            owners[norm(n)].add(aid)

    out = {}

    # ------------------------------------
    # 최종 학명 사전 생성
    # ------------------------------------

    for p in plants:

        n = p["latin"]

        hits = targets[
            special.get(n, n)
        ]

        if len(hits) != 1:

            raise ValueError(
                "분류 확인 필요 " + n
            )

        aid, = hits

        name, rank = ref[aid]

        if rank == "Species":

            syn = sorted(
                aliases[aid] - {name}
            )

        else:

            syn = []

        if n in special:

            safe = []

        else:

            safe = [

                s

                for s in [name] + syn

                if norm(s) not in blocked

                and len(
                    owners[norm(s)]
                ) == 1

                and (
                    ("×" in s)
                    ==
                    ("×" in name)
                )

            ]

        out[p["id"]] = {

            "latin": n,

            "reference": name,

            "wcvp": aid,

            "synonyms": syn,

            "auto": safe

        }

    z.close()

    # ------------------------------------
    # JSON 저장
    # ------------------------------------

    result = {

        "source": "Kew WCVP 2026-06-04",

        "sha256": sha,

        "plants": out

    }

    Path("taxonomy.json").write_text(

        json.dumps(

            result,

            ensure_ascii=False,

            indent=2

        ),

        encoding="utf-8"

    )

    print("--------------------------------")

    print("학명 사전 생성 완료")

    print("전체 도감:", len(out), "종")

    print(

        "수집한 이명:",

        sum(

            len(x["synonyms"])

            for x in out.values()

        ),

        "개"

    )

    print(

        "자동 연결 전체 보류:",

        [

            i

            for i, x in out.items()

            if not x["auto"]

        ]

    )

    print("--------------------------------")

    return out
