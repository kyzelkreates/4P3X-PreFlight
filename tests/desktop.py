# 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
"""Opt-in high-memory synthetic CLI exercise. Run from the project root."""
from tempfile import TemporaryDirectory
import zipfile, subprocess, json
from pathlib import Path
with TemporaryDirectory() as root:
    path = Path(root) / 'large.zip'
    for entries, size, stored in [(10000, 0, False), (50, 10000000, False), (25, 9999800, True), (51, 9900000, False)]:
        with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_STORED if stored else zipfile.ZIP_DEFLATED) as z:
            for i in range(entries):
                z.writestr(str(i) + '.mp4', bytes(size))
        r = subprocess.run(['node', '4p3x-preflight.mjs', str(path), '--desktop', '--budget-kb', '500000'], capture_output=True)
        print('Entries', entries, 'ZIP bytes', path.stat().st_size, 'expanded', size * entries, 'exit', r.returncode, flush=True)
        assert r.returncode == (2 if size * entries > 500000000 else 0)
        if r.returncode == 0:
            assert json.loads(r.stdout)['expandedBytes'] == size * entries
