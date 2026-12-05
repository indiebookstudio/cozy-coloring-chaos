import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

BASE_DIR = Path(__file__).resolve().parents[1]
MANIFEST_PATH = BASE_DIR / "config" / "asset-manifest.json"
BOOK_DIR = Path.home() / "Desktop" / "LIBRI" / "Books" / "Lucas.C.Morica" / "Trivia"


def main():
    parser = argparse.ArgumentParser(description="Rebuild the WebP images listed in the asset manifest.")
    parser.add_argument("--book-dir", type=Path, default=BOOK_DIR)
    parser.add_argument("asset_ids", nargs="*", help="Asset IDs to rebuild. Defaults to all source-backed assets.")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    assets = manifest["assets"]
    edition_assets = args.book_dir / "WORK" / "Edizione.KDP" / "sorgente" / "risorse"
    figures = args.book_dir / "Figure"

    for asset_id in args.asset_ids or assets:
        asset = assets[asset_id]
        destination = BASE_DIR / asset["path"].removeprefix("/alibi-per-due/")
        source_name = Path(asset["sourceFile"])
        if source_name.name == destination.name:
            continue

        edition_source = edition_assets / source_name
        source = edition_source if edition_source.is_file() else figures / source_name
        with Image.open(source) as opened:
            picture = ImageOps.exif_transpose(opened).convert("RGB")
        max_width = 800 if asset["role"] in {"culprit", "investigator"} else 1400
        if picture.width > max_width:
            picture.thumbnail((max_width, picture.height), Image.Resampling.LANCZOS)
        picture.save(destination, "WEBP", quality=85, method=6)
        asset.update(width=picture.width, height=picture.height, bytes=destination.stat().st_size)
        print(f"{asset_id}: {source_name} -> {destination.name}")

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
