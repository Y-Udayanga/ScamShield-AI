"""Zip the Lambda handler and the production React build.

The archive root contains app.py, engine.py, providers.py, and dist/.
The Python 3.12 Lambda runtime already provides boto3, so no third-party
packages are vendored. The console direct-upload limit is 50 MB.
"""

import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "frontend" / "dist"
OUTPUT = ROOT / "deployment" / "ScamShield-Lambda.zip"
MODULES = ("app.py", "engine.py", "providers.py", "quota.py")
FORBIDDEN = (".env", "node_modules", ".git", ".venv", "venv", "__pycache__")
LIMIT = 50 * 1024 * 1024


def package():
    if not (DIST / "index.html").is_file():
        raise SystemExit("frontend/dist/index.html is missing. Run npm run build in frontend first.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    if OUTPUT.exists():
        OUTPUT.unlink()
    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in MODULES:
            archive.write(ROOT / "backend" / name, name)
        for path in DIST.rglob("*"):
            if not path.is_file() or path.suffix == ".map":
                continue
            relative = path.relative_to(DIST).as_posix()
            if any(part in FORBIDDEN or part.startswith(".env") for part in Path(relative).parts):
                continue
            archive.write(path, "dist/" + relative)
    names = zipfile.ZipFile(OUTPUT).namelist()
    missing = [name for name in (*MODULES, "dist/index.html") if name not in names]
    if missing:
        raise SystemExit("Zip is missing: " + ", ".join(missing))
    if not any(name.startswith("dist/assets/") and name.endswith(".js") for name in names):
        raise SystemExit("Zip is missing the React JavaScript bundle in dist/assets.")
    blocked = [name for name in names if any(part in FORBIDDEN or part.startswith(".env") for part in name.split("/"))]
    if blocked:
        raise SystemExit("Zip contains forbidden paths: " + ", ".join(blocked))
    size = OUTPUT.stat().st_size
    if size >= LIMIT:
        raise SystemExit(f"Zip is {size} bytes, which is over the 50 MB console upload limit.")
    print(f"Wrote {OUTPUT} ({size} bytes, {len(names)} files)")
    return OUTPUT


if __name__ == "__main__":
    package()
