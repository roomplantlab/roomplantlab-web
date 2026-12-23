import json
import hashlib
import os
import tempfile

from pathlib import Path
from copy import deepcopy


# ==========================================
# RoomPlantLab
# 농사로 공공데이터 검증 및 백업
# ==========================================


# ==========================================
# 01. 기본 검증 함수
# ==========================================

def require(ok, reason):

    if not ok:

        raise ValueError(reason)


# ==========================================
# 02. JSON 중복 키 검사
# ==========================================

def unique(pairs):

    obj = dict(pairs)

    require(

        len(obj) == len(pairs),

        "JSON 키 중복"

    )

    return obj


def parse(raw):

    return json.loads(

        raw,

        object_pairs_hook=unique

    )


def encode(rows):

    return json.dumps(

        rows,

        ensure_ascii=False,

        indent=2

    ).encode("utf-8")


# ==========================================
# 03. 안전한 파일 교체
# ==========================================

def atomic(path, raw):

    path.parent.mkdir(

        parents=True,

        exist_ok=True

    )

    with tempfile.NamedTemporaryFile(

        dir=path.parent,

        delete=False

    ) as file:

        temp = Path(file.name)

        file.write(raw)

    try:

        os.replace(

            temp,

            path

        )

    finally:

        temp.unlink(

            missing_ok=True

        )


# ==========================================
# 04. 공공데이터 형식 검사
# ==========================================

def validate(raw, catalog):

    rows = parse(raw)

    require(

        type(rows) is list and rows,

        "빈 응답"

    )

    index = {}

    seen = set()

    allowed_fields = {

        "spring",

        "summer",

        "autumn",

        "winter",

        "light",

        "feed"

    }

    for row in rows:

        require(

            type(row) is dict

            and set(row) == {

                "id",

                "latin",

                "source_id",

                "fields"

            },

            "항목 구조 오류"

        )

        pid = row["id"]

        sid = row["source_id"]


        # 기존 도감 식물 확인

        require(

            type(pid) is str

            and pid in catalog,

            "미등록 식물"

        )


        # 농사로 식별번호 확인

        require(

            type(sid) is str

            and sid.strip(),

            "출처 ID 누락"

        )


        # 중복 식물 확인

        require(

            pid not in index

            and sid not in seen,

            "ID 중복"

        )


        # 기존 도감 학명 일치 확인

        require(

            row["latin"] == catalog[pid],

            "도감 학명 불일치"

        )


        # 관리 정보 확인

        fields = row["fields"]

        require(

            type(fields) is dict

            and fields,

            "관리 정보 누락"

        )

        for key, value in fields.items():

            require(

                key in allowed_fields,

                "허용 필드 외 데이터"

            )

            require(

                type(value) is str

                and value.strip()

                and "<" not in value

                and ">" not in value,

                "빈값 또는 HTML 태그 발견"

            )

        seen.add(sid)

        index[pid] = row

    return index


# ==========================================
# 05. 기존 정상 데이터 백업
# ==========================================

def backup(path, folder, catalog):

    raw = path.read_bytes()

    validate(

        raw,

        catalog

    )

    checksum = hashlib.sha256(

        raw

    ).hexdigest()

    target = folder / (

        checksum + ".json"

    )

    if not target.exists():

        atomic(

            target,

            raw

        )

    require(

        target.read_bytes() == raw,

        "백업 파일 손상"

    )

    return target


# ==========================================
# 06. 기존 데이터와 신규 데이터 비교
# ==========================================

def update(path, raw, folder, catalog):

    old = validate(

        path.read_bytes(),

        catalog

    )

    new = validate(

        raw,

        catalog

    )

    for pid, row in old.items():


        # 기존 식물 삭제 방지

        require(

            pid in new,

            "기존 식물 누락"

        )


        # 농사로 식별번호 변경 방지

        require(

            row["source_id"]

            == new[pid]["source_id"],

            "출처 ID 변경"

        )


        # 기존 관리 정보 삭제 방지

        require(

            row["fields"].keys()

            <= new[pid]["fields"].keys(),

            "기존 항목 누락"

        )


    # 정상 데이터 백업

    saved = backup(

        path,

        folder,

        catalog

    )


    # 신규 데이터 반영

    atomic(

        path,

        raw

    )

    return saved


# ==========================================
# 07. 백업 데이터 복구
# ==========================================

def restore(path, saved, catalog):

    raw = saved.read_bytes()

    checksum = hashlib.sha256(

        raw

    ).hexdigest()

    require(

        checksum == saved.stem,

        "백업 파일 손상"

    )

    validate(

        raw,

        catalog

    )

    atomic(

        path,

        raw

    )


# ==========================================
# 08. 모의 테스트
# ==========================================

def demo():

    print("--------------------------------")

    print("농사로 공공데이터 모의 검수 시작")

    print("--------------------------------")


    # 기존 식물도감 불러오기

    plants = parse(

        Path(

            "v33/data/plants.json"

        ).read_bytes()

    )

    catalog = {

        plant["id"]: plant["latin"]

        for plant in plants

    }

    require(

        len(catalog) == len(plants) >= 100,

        "도감 수량 또는 ID 오류"

    )

    print(

        "기존 식물도감:",

        len(catalog),

        "종"

    )


    # 테스트 전용 폴더

    root = Path("guard-demo")

    path = root / "current.json"

    folder = root / "backups"


    # 모의 공공데이터 생성

    rows = [

        {

            "id": key,

            "latin": value,

            "source_id": f"TEST-{i}",

            "fields": {

                "spring": "샘플 A",

                "light": "테스트"

            }

        }

        for i, (key, value)

        in enumerate(catalog.items())

    ]

    original = encode(rows)

    validate(

        original,

        catalog

    )

    atomic(

        path,

        original

    )


    # --------------------------------------
    # 오류 테스트 데이터 생성
    # --------------------------------------

    cases = {

        "잘못된 JSON": b"[",

        "빈 목록": b"[]",

        "식물 누락": encode(rows[:-1])

    }

    changes = [

        (

            "ID 중복",

            {

                "id": rows[1]["id"]

            }

        ),

        (

            "학명 오류",

            {

                "latin": "test"

            }

        ),

        (

            "출처 변경",

            {

                "source_id": "TEST-X"

            }

        ),

        (

            "항목 누락",

            {

                "fields": {

                    "light": "테스트"

                }

            }

        ),

        (

            "빈값",

            {

                "fields": {

                    "spring": " ",

                    "light": "테스트"

                }

            }

        ),

        (

            "HTML",

            {

                "fields": {

                    "spring": "<b>A</b>",

                    "light": "테스트"

                }

            }

        )

    ]

    for name, patch in changes:

        cases[name] = encode(

            [

                {

                    **rows[0],

                    **patch

                }

            ] + rows[1:]

        )


    # --------------------------------------
    # 오류 데이터 차단 검사
    # --------------------------------------

    results = []

    for name, bad in cases.items():

        try:

            update(

                path,

                bad,

                folder,

                catalog

            )

        except ValueError:

            require(

                path.read_bytes() == original,

                "기존 정상 데이터 변경 발생"

            )

            print(

                "차단 PASS:",

                name

            )

            results.append({

                "name": name,

                "result": "PASS"

            })

        else:

            raise RuntimeError(

                name + " 차단 실패"

            )


    # --------------------------------------
    # 정상 데이터 변경 검사
    # --------------------------------------

    changed = deepcopy(rows)

    changed[0]["fields"]["spring"] = "샘플 B"

    saved = update(

        path,

        encode(changed),

        folder,

        catalog

    )

    require(

        path.read_bytes() == encode(changed),

        "정상 데이터 갱신 실패"

    )

    print("정상 데이터 갱신 PASS")


    # 변경 후 데이터 백업

    backup(

        path,

        folder,

        catalog

    )

    print("변경 전후 백업 PASS")


    # --------------------------------------
    # 이전 데이터 복구 검사
    # --------------------------------------

    restore(

        path,

        saved,

        catalog

    )

    require(

        path.read_bytes() == original,

        "복구 데이터 불일치"

    )

    print("정상 데이터 복구 PASS")


    # --------------------------------------
    # 결과 보고서 생성
    # --------------------------------------

    backup_count = len(

        list(folder.glob("*.json"))

    )

    report = {

        "mode": "demo",

        "plant_count": len(rows),

        "blocked_count": len(cases),

        "backup_count": backup_count,

        "restore": "PASS",

        "tests": results

    }

    atomic(

        root / "report.json",

        encode(report)

    )

    print("--------------------------------")

    print("검수 대상:", len(rows), "종")

    print("오류 차단:", len(cases), "건")

    print("백업 생성:", backup_count, "개")

    print("데이터 복구: PASS")

    print("Nongsaro Guard Test PASS")

    print("--------------------------------")


# ==========================================
# 09. 프로그램 실행
# ==========================================

if __name__ == "__main__":

    demo()
