"""Check the website's active App screen pixels, not the device mesh or brand icon."""
import hashlib
import json
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
root = repo / 'assets' / 'duo'
manifest = json.loads((root / 'captures.json').read_text())
assert manifest['app'] == 'com.ianchen.NostalgiaAlbum'
assert manifest['installed_simulator_readback']['marketing_version'] == manifest['release']['marketing_version']
assert manifest['installed_simulator_readback']['build'] == manifest['release']['build']
paths = {
    p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
    for p in root.rglob('*') if p.suffix in ('.webp', '.mp4')
}
assert paths == {p: e['sha256'] for p, e in manifest['outputs'].items()}, 'Unknown, old, missing, or modified UI asset'
for p, digest in paths.items():
    assert digest not in manifest['superseded_ui_hashes'], 'Old UI rediscovered: ' + p
print(f'Verified {len(paths)} active captures/derivatives for {manifest["release"]}')
