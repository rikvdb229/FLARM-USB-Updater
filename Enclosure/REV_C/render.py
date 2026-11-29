"""Shaded PNG previews of out/*.stl with the board (from board_cache) for review.

Usage: python render.py   -> out/render_*.png
"""
from pathlib import Path

import numpy as np
import pyvista as pv
from build123d import import_brep

HERE = Path(__file__).parent
OUT = HERE / "out"
C = (22.6, 10.0, 6.0)


def board_mesh():
    meshes = []
    for f in sorted((HERE / "board_cache").glob("*.brep")):
        verts, tris = import_brep(str(f)).tessellate(0.05)
        pts = np.array([(v.X, v.Y, v.Z) for v in verts])
        faces = np.hstack([np.full((len(tris), 1), 3), np.array(tris)]).ravel()
        meshes.append(pv.PolyData(pts, faces))
    return pv.merge(meshes)


def scene(name, items, position, focal=C, zoom=1.0, clip=None):
    p = pv.Plotter(off_screen=True, window_size=(1400, 1000))
    p.set_background("white")
    for mesh, color in items:
        if clip:
            mesh = mesh.clip(**clip)
        p.add_mesh(mesh, color=color, smooth_shading=False, specular=0.2)
    p.camera_position = [position, focal, (0, 0, 1)]
    p.camera.zoom(zoom)
    p.enable_anti_aliasing("ssaa")
    p.screenshot(str(OUT / f"render_{name}.png"))
    p.close()
    print("wrote", f"render_{name}.png")


if __name__ == "__main__":
    base = pv.read(OUT / "base.stl")
    lid = pv.read(OUT / "lid.stl")
    board = board_mesh()
    lid_up = lid.translate((0, 0, 22))
    grey, light, pcb = "#9aa0a8", "#d5d8dc", "#2e7d4f"
    closed = [(base, grey), (lid, light), (board, pcb)]
    scene("exploded", [(base, grey), (board, pcb), (lid_up, light)], (-55, 75, 75), (22, 10, 14))
    scene("closed_usb_led", closed, (-55, 70, 45))
    scene("closed_rj45", closed, (105, -45, 45))
    scene("usb_face", closed, (-90, 10, 6), zoom=1.6)
    scene("rj45_face", closed, (140, 10, 6), zoom=1.6)
    scene("led_face", closed, (10, 110, 6), (10, 10, 6), zoom=1.6)
    scene("base_with_board", [(base, grey), (board, pcb)], (0, -50, 85))
    scene("base_inside", [(base, grey)], (22, -40, 80))
    scene("lid_inside", [(lid.rotate_x(180, point=C), light)], (22, -50, 75))
    sec = [(m.clip(normal="x", origin=(25, 0, 0)), c) for m, c in closed]
    scene("section_snap", sec, (140, 10, 6), zoom=1.5)
