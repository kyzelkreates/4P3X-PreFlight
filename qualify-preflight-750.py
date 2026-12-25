# 4P3X PreFlight™ · 4P3X AI™ · Kyzel Kreates™ · MIT
"""Verify and unpack the exact candidate, then compare reproducible file content."""
import hashlib
import re
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
PREFIX = "4P3X-PreFlight-v7.5.0"
SOURCE = ROOT / f"{PREFIX}-Source.zip"
WORK = ROOT / "_preflight_750_qualification"
EXPECTED_SOURCE = "c68f757b76165c920701ca1761ffc3457561bb1ae729bc365e99f92141442a1a"
SUFFIXES = ("Branded-Offline.html", "CLI.mjs", "PWA.zip", "Source.zip")

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def files(path):
    with ZipFile(path) as archive:
        entries = archive.infolist()
        names = [entry.filename for entry in entries]
        if not names or len(names) != len(set(names)) or len(names) > 300:
            raise ValueError("Invalid archive entries")
        if sum(entry.file_size for entry in entries) > 20_000_000:
            raise ValueError("Archive exceeds qualification bounds")
        for entry in entries:
            name = entry.filename
            if not re.fullmatch(r"[a-zA-Z0-9_.-]+(?:/[a-zA-Z0-9_.-]+)*", name):
                raise ValueError("Invalid archive path")
            if any(part in (".", "..") for part in name.split("/")) or entry.is_dir():
                raise ValueError("Invalid archive path")
            if (entry.external_attr >> 16) & 0o170000 not in (0, 0o100000):
                raise ValueError("Archive contains indirect files")
        return {entry.filename: archive.read(entry) for entry in entries}

def verify():
    if digest(SOURCE) != EXPECTED_SOURCE:
        raise ValueError("Source candidate changed")
    manifest = (ROOT / f"{PREFIX}-SHA256.txt").read_text(encoding="utf-8").splitlines()
    expected = {f"{PREFIX}-{suffix}" for suffix in SUFFIXES}
    seen = set()
    for line in manifest:
        match = re.fullmatch(r"([a-f0-9]{64})  ([a-zA-Z0-9_.-]+)", line)
        if not match:
            raise ValueError("Invalid digest manifest")
        value, name = match.groups()
        if name not in expected or name in seen or digest(ROOT / name) != value:
            raise ValueError("Unexpected or changed candidate artefact")
        seen.add(name)
    if seen != expected:
        raise ValueError("Incomplete digest manifest")
    print("All four candidate digests verified")

def prepare():
    verify()
    contents = files(SOURCE)
    if contents["source-files.txt"].decode().splitlines() != sorted(contents):
        raise ValueError("Source contents do not match allowlist")
    WORK.mkdir(exist_ok=False)
    for name, data in contents.items():
        target = WORK / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    print("Extracted reviewed source manifest into new isolated directory")

def compare():
    verify()
    for original, generated in (
        (ROOT / f"{PREFIX}-Branded-Offline.html", WORK / f"{PREFIX}-Branded-Offline.html"),
        (ROOT / f"{PREFIX}-CLI.mjs", WORK / "4p3x-preflight.mjs"),
    ):
        if original.read_bytes() != generated.read_bytes():
            raise ValueError(f"Build mismatch: {original.name}")
        print("Byte-identical:", original.name)
    for suffix in ("PWA.zip", "Source.zip"):
        name = f"{PREFIX}-{suffix}"
        if files(ROOT / name) != files(WORK / name):
            raise ValueError(f"Archive content mismatch: {name}")
        print("All extracted entries identical:", name)
    print("Rebuild matches the exact candidate; ZIP compression may differ by runner.")

if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ("prepare", "compare"):
        raise SystemExit("Usage: python qualify-preflight-750.py prepare|compare")
    {"prepare": prepare, "compare": compare}[sys.argv[1]]()
