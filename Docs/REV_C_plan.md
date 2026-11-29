# REV C: design changes and status

**Status (2026-11-29):** schematic and PCB layout are done and pass all checks. **REV C has not been built or tested.** REV B stays the released, validated board (branch `master`). REV C work lives on branch `rev-c`.

REV C is a respin of REV B. It does the same job (USB-C to FLARM RJ45, with 12 V and 3.3 V from USB) on a smaller board, with a cheaper RS-232 chip and better protection.

## What changed

| Area | REV B | REV C | Why |
|---|---|---|---|
| Board | 55 × 30 mm, 4 mounting holes | 45 × 22 mm, no holes | About 40 % less area. The enclosure holds the board. |
| 12 V input | Boost fed straight from VUSB | U5 SY6280AAC current-limited switch (always on) ahead of the boost; new net `VBST_IN`, C17 10 µF, R10 sets the limit | A short on the 12 V pins, or a FLARM on a low aircraft battery, can no longer draw unlimited current from the PC. Softer start at plug-in. |
| RS-232 | U2 MAX3232CSE+T, SOIC-16 (Extended) | SP3232EEY-L/TR, TSSOP-16, C13482 (Basic); C7–C9 220 nF | Cheaper, no Extended fee, ESD-rated on the cable side. Proven on OpenSoaringBridge V1.0. |
| 3.3 V | U4 AMS1117 (SOT-223), 2 × 22 µF | XC6206P332MR (SOT-23, C5446), C15/C16 1 µF | Small, ceramic-stable, no minimum load. 200 mA limit. |
| RJ45 pin 3 feed | R6 10 Ω 0402 | R6 1 Ω 0805 | A 100 mA display now gets about 3.2 V instead of 2.3 V. |
| 12 V output caps | C3 22 µF 25 V 0805 | C3 + C18, 10 µF 50 V 1206 each | More effective capacitance at 12 V, more voltage margin. |
| Boost layout | Diode and output cap 10–12 mm from U3 | D1 under the SW pin, output caps next to it | Smaller switching loop. |
| UART tap | J3 1×3 header, driven directly by U2 | TX / RX solder pads; R11 1 kΩ between U2 R1OUT and `UART_RX` | An external 3.3 V device can drive RX without fighting U2. No through-hole part mid-board. |
| Test pads | None | 5V, 12V, 3V3, GND | Bring-up probing. |
| LEDs | PWR · TX · RX | PWR · RX · TX, top edge above the USB-C | Order follows the FT232 pin order so the board routes without extra vias. |
| Back silkscreen | RJ45 legend numbered by pad (reversed) | Legend by RJ45 pin: 1-2 +12V, 3 +3V3, 4 GND, 5 FLARM TX, 6 FLARM RX, 7-8 GND | REV B's legend was mirrored. |

Unchanged: J1 USB-C, D2 USBLC6, U1 FT232RL and its decoupling, U3 MT3608 with R1/R2 (12.37 V), L1, D1, the RJ45 jack and its pinout.

## Layout

- 2 layers. Everything is routed on top; the bottom is a ground plane with three short links: FT_3V3 under U1, V3V3 to U2 pin 16, and the tie between the two USB-C VBUS pads.
- Track widths follow the board rules: VUSB ≥ 20 mil, V12_OUT ≥ 15 mil.
- No tracks under the USB-C connector: it has locating pegs there.
- Stitching vias only on the two edge strips and around the RJ45.
- Part designators are hidden on the silkscreen.

## Checks run on the 2026-11-29 files

- EasyEDA schematic check and PCB DRC: 0 errors.
- `pcb_audit.py connectivity` on the exported project: all nets routed.
- Gerber opens/shorts check (copper bodies vs netlist): 0 opens, 0 shorts.
- Bottom layer: 99 % one copper body.
- Pin-level netlist diff REV B → REV C: only the changes in the table above.
- BOM: 25 lines, 39 parts, all with LCSC numbers. Extended parts: U1, U3, U5, L1, D2, J1, RJ1.

## Open points

1. **R10 value.** R10 is 8.2 kΩ, which sets the limit to 0.83 A typical. The SY6280 tolerance is ±25 %, so the worst case is about 0.62 A, and a PowerFLARM needs about 0.52 A from USB. 6.8 kΩ (C17772, Basic, same footprint) gives 0.75 / 1.0 / 1.25 A, the point the datasheet specifies, with more margin. Decide before ordering.
2. JLCPCB's own DFM check and parts-placement review at order time.
3. New enclosure for the 45 × 22 mm board (no screw holes).
4. Build, bring-up and a real FLARM update before REV C replaces REV B.
5. README and design document still describe REV B.

## Files

- `EDA/REV_C/ProPrj_USB_FLARM_UPDATER_REV_C_2026-11-29.epro`: EasyEDA Pro project (holds both boards, REV_B and REV_C).
- `EDA/REV_C/Gerber_REV_C_2026-11-29.zip`, `BOM_REV_C_2026-11-29.csv`, `PickAndPlace_REV_C_2026-11-29.csv`.
