# REV C: design changes and status

**Status (2026-11-29):** schematic and PCB layout are done and pass all checks. **REV C has not been built or tested.** REV B stays the released, validated board (branch `master`). REV C work lives on branch `rev-c`.

REV C is a respin of REV B. It does the same job (USB-C to FLARM RJ45, with 12 V and 3.3 V from USB) on a smaller board, with a cheaper RS-232 chip and better protection.

## What changed

| Area | REV B | REV C | Why |
|---|---|---|---|
| Board | 55 × 30 mm, 4 mounting holes | 45 × 22 mm, no holes | About 40 % less area. The enclosure holds the board. |
| 12 V input | Boost fed straight from VUSB | U5 SY6280AAC current-limited switch (always on) ahead of the boost; new net `VBST_IN`, C17 10 µF, R10 6.8 kΩ sets the limit to 1.0 A (0.75 A minimum) | A short on the 12 V pins, or a FLARM on a low aircraft battery, can no longer draw unlimited current from the PC. Softer start at plug-in. |
| RS-232 | U2 MAX3232CSE+T, SOIC-16 (Extended) | SP3232EEY-L/TR, TSSOP-16, C13482 (Basic); C7–C9 220 nF | Cheaper, no Extended fee, ESD-rated on the cable side. Proven on OpenSoaringBridge V1.0. |
| 3.3 V | U4 AMS1117 (SOT-223), 2 × 22 µF | XC6206P332MR (SOT-23, C5446), C15/C16 1 µF | Small, ceramic-stable, no minimum load. 200 mA limit. |
| RJ45 pin 3 feed | R6 10 Ω 0402 | R6 1 Ω 0805 | A 100 mA display now gets about 3.2 V instead of 2.3 V. |
| 12 V output caps | C3 22 µF 25 V 0805 | C3 + C18, 10 µF 50 V 1206 each | More effective capacitance at 12 V, more voltage margin. |
| Boost layout | Diode and output cap 10–12 mm from U3 | D1 under the SW pin, output caps next to it | Smaller switching loop. |
| UART tap | J3 1×3 header, driven directly by U2 | TX / RX solder pads; R11 1 kΩ between U2 R1OUT and `UART_RX` | An external 3.3 V device can drive RX without fighting U2. No through-hole part mid-board. |
| Test pads | None | 5V, 12V, 3V3, GND | Bring-up probing. |
| LEDs | PWR · TX · RX; green, yellow, yellow | PWR · RX · TX, top edge above the USB-C; **red, yellow, green**. LED1 (PWR) is NCD0805R1 (C84256), LED3 (RX) KT-0805Y (C2296), LED2 (TX) KT-0805G (C2297); all Basic | Order follows the FT232 pin order so the board routes without extra vias. One colour per LED, so they can be told apart through the case window without labels. Red is on PWR only: the RX/TX LEDs see about 1.7 V when idle (5 V anode, FT232 pin at 3.3 V), and red can start to conduct at 1.6 V. |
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
- BOM: 26 lines, 39 parts, all with LCSC numbers. Extended parts: U1, U3, U5, L1, D2, J1, RJ1.
- After the LED colour change (LED1 has a new footprint, LED0805-RD): DRC 0 errors, all nets routed, Gerbers 0 opens / 0 shorts, new Gerbers exported.
- JLCDFM (JLCPCB's online DFM tool) on the Gerbers, with REV B as a baseline: four vias on or next to pads (D2 pin 2, C17, C10, U1 pin 4) were flagged and moved at least 0.2 mm clear. Remaining notes are the kinds REV B also has (mask between fine-pitch pins, silkscreen over pads, connector slots) plus warnings for the 0.3 / 0.6 mm vias. The assembly (SMT) part of the tool could not be run: its BOM dialog did not open.
- Silkscreen: the PWR / RX / TX labels moved from between the LED resistors to the free strip above the LEDs, and the 5V label moved off a via. Copper and drill data unchanged; DRC 0 errors, Gerbers 0 opens / 0 shorts, netlist identical.
- Track widths against current (IPC-2221, 1 oz outer copper, 10 °C rise): VUSB 0.51 mm carries 1.47 A against 1.5 A in a fault and about 0.55 A in normal use; VBST_IN 0.6 mm to the coil (1.65 A against 1.25 A); SW 0.5 mm (1.45 A); V12_OUT 0.6 mm (1.65 A against 0.45 A); V3V3 and V3V3_OUT 0.4 mm (1.2 A against 0.2 A). The 0.3 mm VBST_IN branch only feeds the MT3608 supply and enable pins. No changes needed.
- After the R10 value change: schematic check and PCB DRC 0 errors, netlist identical to before.
- Enclosure: no overlap between base, lid and any board part (`Enclosure/REV_C/enclosure.py`).

## Current limit (R10)

R10 is 6.8 kΩ (C17772, Basic, 0805). The SY6280 datasheet specifies this point: 0.75 A minimum, 1.0 A typical, 1.25 A maximum. A PowerFLARM needs about 0.52 A from USB, so the minimum leaves margin. The first draft used 8.2 kΩ (0.83 A typical, about 0.62 A worst case), which was too close. Under a fault the limit can be as high as 1.25 A, above the continuous rating of the coil and diode; the SY6280's thermal shutdown covers a sustained short.

## Enclosure

`Enclosure/REV_C/`: a base and a snap-on lid, 48.8 × 25.8 × 16.5 mm, no screws, generated by a build123d script. The board rests on a ledge; the lid's tongues snap into the base walls and hold the board down. LED window in the side wall next to the USB-C. Not printed yet.

## Open points

1. JLCPCB's parts-placement and polarity review at order time. Look at LED1 (red, new part) in the placement preview.
2. Test print of the enclosure: snap force, USB-C plug seating, LED visibility.
3. Build, bring-up and a real FLARM update before REV C replaces REV B.

## Files

- `EDA/REV_C/ProPrj_USB_FLARM_UPDATER_REV_C_2026-11-29.epro`: EasyEDA Pro project (holds both boards, REV_B and REV_C).
- `EDA/REV_C/Gerber_REV_C_2026-11-29.zip`, `BOM_REV_C_2026-11-29.csv`, `PickAndPlace_REV_C_2026-11-29.csv`.
- `Enclosure/REV_C/`: enclosure script, printable files in `out/`.
