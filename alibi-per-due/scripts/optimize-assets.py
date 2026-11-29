import os
import json
from PIL import Image

FIG_DIR = r"C:\Users\Marco\Desktop\LIBRI\Books\Lucas.C.Morica\Trivia\Figure"
REPO_DIR = r"c:\Users\Marco\Documents\GitHub\cozy-coloring-chaos"
OUT_DIR = os.path.join(REPO_DIR, "alibi-per-due", "assets", "shared")
MANIFEST_PATH = os.path.join(REPO_DIR, "alibi-per-due", "config", "asset-manifest.json")

os.makedirs(OUT_DIR, exist_ok=True)

ASSETS = [
    {"id": "mara_portrait", "caseId": None, "role": "investigator", "src": "Introduzione_02.jpg", "dest": "mara-vale.webp", "max_width": 800},
    {"id": "elias_portrait", "caseId": None, "role": "investigator", "src": "Introduzione_03.jpg", "dest": "elias-ward.webp", "max_width": 800},

    {"id": "case_01_scene", "caseId": "01", "role": "scene", "src": "Caso_01_01.jpg", "dest": "case-01-scene.webp", "max_width": 1400},
    {"id": "case_01_culprit", "caseId": "01", "role": "culprit", "src": "Caso_01_04.jpg", "dest": "case-01-culprit.webp", "max_width": 800},
    {"id": "case_01_epilogue", "caseId": "01", "role": "epilogue", "src": "Caso_01_10.jpg", "dest": "case-01-epilogue.webp", "max_width": 1400},

    {"id": "case_02_scene", "caseId": "02", "role": "scene", "src": "Caso_02_01.png", "dest": "case-02-scene.webp", "max_width": 1400},
    {"id": "case_02_culprit", "caseId": "02", "role": "culprit", "src": "Caso_02_05.png", "dest": "case-02-culprit.webp", "max_width": 800},
    {"id": "case_02_epilogue", "caseId": "02", "role": "epilogue", "src": "Caso_02_09.png", "dest": "case-02-epilogue.webp", "max_width": 1400},

    {"id": "case_03_scene", "caseId": "03", "role": "scene", "src": "Caso_03_01.png", "dest": "case-03-scene.webp", "max_width": 1400},
    {"id": "case_03_culprit", "caseId": "03", "role": "culprit", "src": "Caso_03_04.png", "dest": "case-03-culprit.webp", "max_width": 800},
    {"id": "case_03_epilogue", "caseId": "03", "role": "epilogue", "src": "Caso_03_09.png", "dest": "case-03-epilogue.webp", "max_width": 1400},

    {"id": "case_04_scene", "caseId": "04", "role": "scene", "src": "Caso_04_01.png", "dest": "case-04-scene.webp", "max_width": 1400},
    {"id": "case_04_culprit", "caseId": "04", "role": "culprit", "src": "Caso_04_05.png", "dest": "case-04-culprit.webp", "max_width": 800},
    {"id": "case_04_epilogue", "caseId": "04", "role": "epilogue", "src": "Caso_04_10.png", "dest": "case-04-epilogue.webp", "max_width": 1400},

    {"id": "case_05_scene", "caseId": "05", "role": "scene", "src": "Caso_05_01.png", "dest": "case-05-scene.webp", "max_width": 1400},
    {"id": "case_05_culprit", "caseId": "05", "role": "culprit", "src": "Caso_05_04.png", "dest": "case-05-culprit.webp", "max_width": 800},
    {"id": "case_05_epilogue", "caseId": "05", "role": "epilogue", "src": "Caso_05_10.png", "dest": "case-05-epilogue.webp", "max_width": 1400},

    {"id": "case_06_scene", "caseId": "06", "role": "scene", "src": "Caso_06_01.png", "dest": "case-06-scene.webp", "max_width": 1400},
    {"id": "case_06_culprit", "caseId": "06", "role": "culprit", "src": "Caso_06_04.png", "dest": "case-06-culprit.webp", "max_width": 800},
    {"id": "case_06_epilogue", "caseId": "06", "role": "epilogue", "src": "Caso_06_10.png", "dest": "case-06-epilogue.webp", "max_width": 1400},

    {"id": "case_07_scene", "caseId": "07", "role": "scene", "src": "Caso_07_01.png", "dest": "case-07-scene.webp", "max_width": 1400},
    {"id": "case_07_culprit", "caseId": "07", "role": "culprit", "src": "Caso_07_04.png", "dest": "case-07-culprit.webp", "max_width": 800},
    {"id": "case_07_epilogue", "caseId": "07", "role": "epilogue", "src": "Caso_07_10.png", "dest": "case-07-epilogue.webp", "max_width": 1400},

    {"id": "case_08_scene", "caseId": "08", "role": "scene", "src": "Caso_08_01.png", "dest": "case-08-scene.webp", "max_width": 1400},
    {"id": "case_08_culprit", "caseId": "08", "role": "culprit", "src": "Caso_08_04.png", "dest": "case-08-culprit.webp", "max_width": 800},
    {"id": "case_08_epilogue", "caseId": "08", "role": "epilogue", "src": "Caso_08_09.png", "dest": "case-08-epilogue.webp", "max_width": 1400},

    {"id": "case_09_scene", "caseId": "09", "role": "scene", "src": "Caso_09_01.png", "dest": "case-09-scene.webp", "max_width": 1400},
    {"id": "case_09_culprit", "caseId": "09", "role": "culprit", "src": "Caso_09_04.png", "dest": "case-09-culprit.webp", "max_width": 800},
    {"id": "case_09_epilogue", "caseId": "09", "role": "epilogue", "src": "Caso_09_08.png", "dest": "case-09-epilogue.webp", "max_width": 1400},

    {"id": "case_10_scene", "caseId": "10", "role": "scene", "src": "Caso_10_01.png", "dest": "case-10-scene.webp", "max_width": 1400},
    {"id": "case_10_culprit", "caseId": "10", "role": "culprit", "src": "Caso_10_04.png", "dest": "case-10-culprit.webp", "max_width": 800},
    {"id": "case_10_epilogue", "caseId": "10", "role": "epilogue", "src": "Caso_10_08.png", "dest": "case-10-epilogue.webp", "max_width": 1400},
]

manifest = {
    "version": 1,
    "sharedAcrossLocales": True,
    "baseWebPath": "/alibi-per-due/assets/shared/",
    "assets": {}
}

total_src_bytes = 0
total_out_bytes = 0

for item in ASSETS:
    src_path = os.path.join(FIG_DIR, item["src"])
    dest_path = os.path.join(OUT_DIR, item["dest"])
    if not os.path.isfile(src_path):
        raise FileNotFoundError(f"Missing source asset: {src_path}")

    total_src_bytes += os.path.getsize(src_path)
    im = Image.open(src_path)
    if im.mode not in ("RGB", "L"):
        im = im.convert("RGB")
    elif im.mode == "L":
        im = im.convert("RGB")

    w, h = im.size
    max_w = item["max_width"]
    if w > max_w:
        new_h = round(h * (max_w / w))
        im = im.resize((max_w, new_h), Image.Resampling.LANCZOS)
        w, h = im.size

    im.save(dest_path, "WEBP", quality=85, method=6)
    out_bytes = os.path.getsize(dest_path)
    total_out_bytes += out_bytes

    manifest["assets"][item["id"]] = {
        "caseId": item["caseId"],
        "role": item["role"],
        "sourceFile": item["src"],
        "path": f"/alibi-per-due/assets/shared/{item['dest']}",
        "width": w,
        "height": h,
        "bytes": out_bytes
    }

with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"Optimized {len(ASSETS)} assets: {total_src_bytes/1024/1024:.2f} MB -> {total_out_bytes/1024:.1f} KB")
