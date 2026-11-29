"""Split the EasyEDA board STEP into one BREP per part (board_cache/<ref>.brep).

Parsing the assembly STEP takes a while; the BREPs load in seconds.
Usage: python cache_board.py board_REV_C.step
"""
import sys
from pathlib import Path

from build123d import export_brep, import_step

out = Path(__file__).parent / "board_cache"
out.mkdir(exist_ok=True)
asm = import_step(sys.argv[1])
for old in out.glob("*.brep"):
    old.unlink()
seen = {}
for n in asm.children:
    ref = (n.label or "").split("~")[0]
    bb = n.bounding_box()
    if not ref or bb.size.X == 0:
        continue
    seen[ref] = seen.get(ref, 0) + 1
    name = ref if seen[ref] == 1 else f"{ref}_{seen[ref]}"
    export_brep(n, str(out / f"{name}.brep"))
    print(f"{name:10s} X {bb.min.X:7.2f} {bb.max.X:7.2f}  Y {bb.min.Y:7.2f} {bb.max.Y:7.2f}  Z {bb.min.Z:6.2f} {bb.max.Z:6.2f}")
