"""Build the React app and zip it with the Lambda handler.

The zip root contains app.py, engine.py, providers.py, and static/ (the Vite dist folder).
Lambda's Python 3.12 runtime supplies boto3, so it is not vendored here.
"""

import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "frontend" / "dist"
OUTPUT = ROOT / "ScamShield-Lambda.zip"


def build():
    subprocess.check_call("npm run build", cwd=ROOT / "frontend", shell=True)


def package():
    if not (DIST / "index.html").is_file():
        raise SystemExit("frontend/dist/index.html is missing. The Vite build did not finish.")
    if OUTPUT.exists():
        OUTPUT.unlink()
    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.write(ROOT / "backend" / "app.py", "app.py")
        archive.write(ROOT / "backend" / "engine.py", "engine.py")
        archive.write(ROOT / "backend" / "providers.py", "providers.py")
        for path in DIST.rglob("*"):
            if path.is_file() and path.suffix != ".map":
                archive.write(path, "static/" + path.relative_to(DIST).as_posix())
    print(f"Wrote {OUTPUT}")


if __name__ == "__main__":
    build()
    package()
