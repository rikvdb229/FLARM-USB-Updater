"""FLARM USB Updater REV C enclosure: base and snap-on lid, no screws.

Frame = the EasyEDA board STEP frame: board spans X 0..45, Y -1..21, PCB bottom at Z 0,
PCB top at Z 1.6. USB-C (J1) is on the -X end, RJ45 (RJ1) on the +X end, the three LEDs
(PWR, RX, TX) along the +Y edge next to the USB-C.

Assembly: the board has no mounting holes. It drops into the base (USB-C end first, at an
angle, so the USB-C shell enters its hole; then the RJ45 end goes down into its slot) and
rests on a ledge. The lid has a tongue inside each long wall. Each tongue has a bead that
snaps into a groove in the wall, and its tip stops just above the board edge to hold the
board down. Plug forces go from the board edge into the end walls.

Connector and LED openings are checked against the cached board parts (board_cache/, made
by cache_board.py), so a PCB revision needs a re-export and a re-run.

Run: python enclosure.py  -> out/*.step, out/*.stl, out/*.3mf and an interference report
"""
from pathlib import Path

from build123d import (Align, Axis, Box, Compound, Mesher, Plane, Polygon, Pos, RectangleRounded,
                       chamfer, export_step, export_stl, extrude, import_brep)

HERE = Path(__file__).parent
CACHE = HERE / "board_cache"
OUT = HERE / "out"

# ---------------------------------------------------------------- board facts (board_REV_C.step)
PCB_T = 1.6
BX0, BX1, BY0, BY1 = 0.0, 45.0, -1.0, 21.0
J1_Y, J1_Z = (5.53, 14.47), (1.65, 4.85)      # USB-C shell; its mouth is at X -0.49
RJ_Y, RJ_Z, RJ_FRONT = (2.77, 17.07), (1.65, 12.35), 47.06   # jack where it passes the wall
LED_X = (0.99, 9.81)                          # LED1 (PWR), LED3 (RX), LED2 (TX), tops at Z 2.61
LOWEST_Z = -0.30                              # RJ45 pegs under the board

# ---------------------------------------------------------------- process (FDM, 0.4 nozzle)
WALL = 1.6
FLOOR = 1.4
TOP = 1.6
GAP_X = 0.15            # board end to end wall: small, the end walls take the plug forces
GAP_Y = 0.3             # board side to side wall
FIT = 0.3               # clearance around connector openings
CORNER_R = 2.0
EDGE_C = 0.5            # chamfer on the bottom and top outer edges
LEDGE_W = 0.9           # how far the support ledge reaches under the board
UNDER = 0.8             # floor to PCB bottom (pegs need 0.3)
HEADROOM = 0.35         # RJ45 top to lid

XI0, XI1 = BX0 - GAP_X, BX1 + GAP_X           # inner wall faces
YI0, YI1 = BY0 - GAP_Y, BY1 + GAP_Y
XO0, XO1 = XI0 - WALL, RJ_FRONT               # RJ45 wall ends flush with the jack face
YO0, YO1 = YI0 - WALL, YI1 + WALL
ZF = -UNDER                                   # floor top
ZB = ZF - FLOOR                               # outside bottom
ZC = RJ_Z[1] + HEADROOM                       # top of the base walls = underside of the lid
ZT = ZC + TOP                                 # outside top

# USB-C: a hole for the shell, and a recess for the plug's overmould (USB-C spec max
# 12.35 x 6.5 mm) that leaves a thin lip in front of the board edge.
USB_LIP = 0.4
USB_RECESS = (13.0, 7.4)
# LED window in the +Y wall, from just above the PCB top.
LED_WIN_X = (LED_X[0] - 0.5, LED_X[1] + 0.5)
LED_WIN_Z = (PCB_T + 0.15, 4.4)

# Snap joint
TONGUE_T = 1.0
TONGUE_CLR = 0.15       # tongue to wall
TONGUE_Z0 = PCB_T + 0.15                      # tongue tip: holds the board down
TONGUE_X = {"-y": (1.5, 43.5), "+y": (LED_WIN_X[1] + 1.2, 43.5)}   # +Y tongue leaves the LEDs free
BEAD = 0.5              # bead height on the tongue: 0.35 of it enters the wall
GROOVE = 0.5            # groove depth in the wall
BEAD_Z = 5.0
SNAP_SLACK = 0.1        # vertical play of the bead in the groove
LIP_H = 1.5             # lid locating lips at the two ends
PRY = (6.0, 1.0, 1.0)   # fingernail notch under the lid, USB-C end: width, depth, height


def block(x0, x1, y0, y1, z0, z1):
    return Pos(x0, y0, z0) * Box(x1 - x0, y1 - y0, z1 - z0, align=Align.MIN)


def plate(z0, z1, chamfer_top=False, chamfer_bottom=False):
    """Outer rounded outline between two Z levels."""
    w, d = XO1 - XO0, YO1 - YO0
    s = Pos((XO0 + XO1) / 2, (YO0 + YO1) / 2, z0) * extrude(RectangleRounded(w, d, CORNER_R), z1 - z0)
    faces = s.faces().sort_by(Axis.Z)
    if chamfer_top:
        s = chamfer(faces[-1].edges(), EDGE_C)
    if chamfer_bottom:
        s = chamfer(s.faces().sort_by(Axis.Z)[0].edges(), EDGE_C)
    return s


def hole_x(y0, y1, z0, z1, x0, x1, r):
    """Rounded opening through a wall that faces X."""
    sk = Plane.YZ * RectangleRounded(y1 - y0, z1 - z0, r)
    return Pos(x0, (y0 + y1) / 2, (z0 + z1) / 2) * extrude(sk, x1 - x0, dir=(1, 0, 0))


def prism_x(profile_yz, x0, x1):
    """Extrude a (y, z) polygon along +X, whichever way the polygon is wound."""
    sk = Plane.YZ * Polygon(*profile_yz, align=None)
    return Pos(x0, 0, 0) * extrude(sk, x1 - x0, dir=(1, 0, 0))


def bead_profile(side, groove):
    """Bead on the tongue (groove=False) or the groove in the wall (groove=True), as (y, z)."""
    s = -1 if side == "-y" else 1
    wall = YI0 if side == "-y" else YI1
    if groove:
        y0, h = wall, GROOVE
        # upper ramp parallel to the bead's, SNAP_SLACK above it
        top = BEAD_Z + 0.8 - TONGUE_CLR + SNAP_SLACK
        zs = (BEAD_Z - 1.1, BEAD_Z - 0.6, top - GROOVE, top)
    else:
        y0, h = wall - s * TONGUE_CLR, BEAD
        zs = (BEAD_Z - 0.9, BEAD_Z - 0.4, BEAD_Z + 0.3, BEAD_Z + 0.8)
    e = 0.05  # overlap into the parent so the union / cut is clean
    return [(y0 - s * e, zs[0] - e), (y0 + s * h, zs[1]), (y0 + s * h, zs[2]), (y0 - s * e, zs[3] + e)]


def tongue_y(side):
    if side == "-y":
        return YI0 + TONGUE_CLR, YI0 + TONGUE_CLR + TONGUE_T
    return YI1 - TONGUE_CLR - TONGUE_T, YI1 - TONGUE_CLR


def make_base():
    b = plate(ZB, ZC, chamfer_bottom=True)
    b -= block(XI0, XI1, YI0, YI1, 0, ZC + 1)                       # board pocket
    b -= block(BX0 + LEDGE_W, BX1 - LEDGE_W, BY0 + LEDGE_W, BY1 - LEDGE_W, ZF, 1)   # leaves the ledge
    # USB-C
    yc, zc = sum(J1_Y) / 2, sum(J1_Z) / 2
    b -= hole_x(J1_Y[0] - FIT, J1_Y[1] + FIT, PCB_T - 0.1, J1_Z[1] + FIT, XO0 - 1, XI0 + 0.5, 1.0)
    b -= hole_x(yc - USB_RECESS[0] / 2, yc + USB_RECESS[0] / 2, zc - USB_RECESS[1] / 2,
                zc + USB_RECESS[1] / 2, XO0 - 1, XI0 - USB_LIP, 2.0)
    # RJ45: slot open to the top, the lid closes it
    b -= block(XI1 - 0.5, XO1 + 1, RJ_Y[0] - FIT, RJ_Y[1] + FIT, PCB_T - 0.1, ZC + 1)
    # LED window
    b -= block(LED_WIN_X[0], LED_WIN_X[1], YI1 - 0.5, YO1 + 1, LED_WIN_Z[0], LED_WIN_Z[1])
    # snap grooves
    for side, (x0, x1) in TONGUE_X.items():
        b -= prism_x(bead_profile(side, True), x0 - 0.6, x1 + 0.6)
    # fingernail notch under the lid edge
    yc = (YO0 + YO1) / 2
    b -= block(XO0 - 1, XO0 + PRY[1], yc - PRY[0] / 2, yc + PRY[0] / 2, ZC - PRY[2], ZC + 1)
    return b


def make_lid():
    lid = plate(ZC, ZT, chamfer_top=True)
    for side, (x0, x1) in TONGUE_X.items():
        y0, y1 = tongue_y(side)
        lid += block(x0, x1, y0, y1, TONGUE_Z0, ZC + 0.1)
        lid += prism_x(bead_profile(side, False), x0, x1)
        # lead-in chamfer on the tongue tip, wall side
        s = -1 if side == "-y" else 1
        yw = y0 if side == "-y" else y1
        lid -= prism_x([(yw + s * 0.1, TONGUE_Z0 - 0.1), (yw - s * 0.5, TONGUE_Z0 - 0.1),
                        (yw + s * 0.1, TONGUE_Z0 + 0.6)], x0 - 1, x1 + 1)
    # locating lips inside the end walls
    c = TONGUE_CLR
    lid += block(XI0 + c, XI0 + c + 1.0, YI0 + 1.5, YI1 - 1.5, ZC - LIP_H, ZC + 0.1)
    lid += block(XI1 - c - 1.0, XI1 - c, YI0 + c, RJ_Y[0] - 0.75, ZC - LIP_H, ZC + 0.1)
    lid += block(XI1 - c - 1.0, XI1 - c, RJ_Y[1] + 0.75, YI1 - c, ZC - LIP_H, ZC + 0.1)
    return lid


def load_board():
    return {p.stem: import_brep(str(p)) for p in sorted(CACHE.glob("*.brep"))}


def report(base, lid, board):
    print(f"outside: {XO1 - XO0:.1f} x {YO1 - YO0:.1f} x {ZT - ZB:.1f} mm")
    bad = 0
    for name, part in (("base", base), ("lid", lid)):
        for ref, s in board.items():
            v = (part & s).volume
            if v > 1e-4:
                bad += 1
                print(f"  INTERFERENCE {name} x {ref}: {v:.3f} mm3")
    v = (base & lid).volume
    if v > 1e-4:
        bad += 1
        print(f"  INTERFERENCE base x lid: {v:.3f} mm3")
    if not board:
        print("  no board_cache/: base and lid checked against each other only (see README)")
    print("interference check:", "FAILED" if bad else f"clean (base, lid, {len(board)} board parts)")
    for name, part in (("base", base), ("lid", lid)):
        print(f"  {name}: {len(part.solids())} solid, valid={part.is_valid}, volume {part.volume / 1000:.2f} cm3")
    return bad


def main():
    OUT.mkdir(exist_ok=True)
    base, lid = make_base(), make_lid()
    board = load_board()
    bad = report(base, lid, board)
    base.label, lid.label = "base", "lid"
    for name, part in (("base", base), ("lid", lid)):
        export_step(part, str(OUT / f"{name}.step"))
        export_stl(part, str(OUT / f"{name}.stl"), tolerance=0.01, angular_tolerance=0.1)
        m = Mesher()
        m.add_shape(part)
        m.write(str(OUT / f"{name}.3mf"))
    # Fit reference: the board, connectors and LEDs as plain blocks, to keep the file small.
    ref = []
    for k in ("Board", "J1", "RJ1", "LED1", "LED2", "LED3"):
        if k in board:
            bb = board[k].bounding_box()
            blk = block(bb.min.X, bb.max.X, bb.min.Y, bb.max.Y, max(bb.min.Z, 0 if k == "Board" else PCB_T), bb.max.Z)
            blk.label = k
            ref.append(blk)
    export_step(Compound(children=[base, lid] + ref, label="enclosure-assembly"),
                str(OUT / "enclosure-assembly.step"))
    return bad


if __name__ == "__main__":
    raise SystemExit(1 if main() else 0)
