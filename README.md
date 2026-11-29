# FLARM USB Updater — REV C

USB-to-RS232 adapter with a 12 V boost converter, for updating FLARM firmware without external power.

Plug it into a PC USB port, connect an RJ45 cable to the FLARM, and run the firmware update tool. No 12 V bench supply is needed. FLARM displays can be updated through the same connector.

> **Status: REV C is designed but not yet built.** The schematic and layout are finished and pass all design checks, but no REV C board has been made or tested. **REV B is the built and validated board**: it is on the [`master` branch](../../tree/master), and it is the board in the photos and the one offered ready-made. Build REV C only if you accept that you are the first to test it.

![FLARM USB Updater REV B — assembled board](Images/board-top.jpg)

*The photos on this page show REV B. REV C does the same job on a smaller board (45 × 22 mm instead of 53 × 30 mm).*

![In use — USB-C from the PC, RJ45 to the FLARM](Images/board-in-use.jpg)

> **Disclaimer:** This is an unofficial, community-built project. It is **not affiliated with, authorized, sponsored, or endorsed by FLARM Technology Ltd.** "FLARM" and "PowerFLARM" are trademarks of FLARM Technology Ltd.; they are used here only to describe device compatibility. Firmware updates are performed using FLARM's own official update tool — this project supplies power and a serial connection only. Use at your own risk; you are responsible for any device you connect it to.

> 🛒 **Want one ready-made?** Pre-built, tested **REV B** boards for fellow pilots — **~€40, shipping excluded** (cost-share to fund the next batch). Start a [Discussion](../../discussions) or email [flarm@rvdb.dev](mailto:flarm@rvdb.dev).

## What REV C changes

REV C has the same function and the same RJ45 pinout as REV B. The differences:

| Area | REV B | REV C |
| --- | --- | --- |
| Board | 53.4 × 30.5 mm, 4 mounting holes | 45 × 22 mm, no holes; the case holds the board |
| 12 V supply | Boost fed straight from USB | A current-limited switch (1 A) ahead of the boost: a short on the 12 V pins can no longer overload the PC's USB port |
| RS-232 chip | MAX3232, SOIC-16 | SP3232EEY, TSSOP-16: cheaper, ESD-rated on the cable side |
| 3.3 V regulator | AMS1117, 2 × 22 µF | XC6206, 2 × 1 µF: smaller, 200 mA |
| RJ45 pin 3 feed | 10 Ω in series | 1 Ω in series: a 100 mA display gets about 3.2 V instead of 2.3 V |
| 12 V output capacitors | 1 × 22 µF 25 V | 2 × 10 µF 50 V, next to the diode |
| UART tap | 3-pin header J3 | TX and RX solder pads, with 1 kΩ in the RX line so an external 3.3 V device can drive it |
| Test pads | None | 5V, 12V, 3V3, GND |
| LEDs | Green, yellow, yellow | Red (power), yellow (RX), green (TX) |
| Back silkscreen | Legend numbered by pad | Legend numbered by RJ45 pin |

The full list, with the reason for each change, is in [Docs/REV_C_plan.md](Docs/REV_C_plan.md).

## Features

- Powered entirely from USB (5 V)
- 5 V → 12.4 V boost converter (MT3608) supplies the FLARM through RJ45 pins 1 and 2
- Current-limited input switch (SY6280AAC, 1 A typical) ahead of the boost converter
- FT232RL USB-to-UART bridge. Windows 10 and 11 install the FTDI driver automatically through Windows Update
- SP3232EEY RS-232 level shifter on the 3.3 V rail
- B5819W Schottky boost diode, which also blocks current from a live 12 V aircraft bus flowing back into the board
- USB ESD protection (USBLC6-2SC6) on D+ and D−
- USB-C connector with CC pull-downs
- Power, RX and TX LEDs in three colours
- XC6206 3.3 V regulator for FLARM accessories on RJ45 pin 3, up to 200 mA
- TX and RX solder pads at 3.3 V logic level, and test pads for 5 V, 12 V, 3.3 V and GND

## Hardware

Designed in **EasyEDA Pro** for JLCPCB SMT assembly.

**PCB REV C:** 45 × 22 mm, 2-layer FR4, 1 oz copper. All routing is on the top layer; the bottom is a ground plane with three short links. 51 vias. No mounting holes.

### Component list (REV C)

| Ref | Description | JLCPCB # | Class |
| --- | --- | --- | --- |
| U1 | FT232RL USB-UART, SSOP-28 | C8690 | Extended |
| U2 | SP3232EEY-L/TR RS-232 transceiver, TSSOP-16 | C13482 | Basic |
| U3 | MT3608 boost converter, SOT-23-6 | C84817 | Extended |
| U4 | XC6206P332MR 3.3 V regulator, SOT-23 | C5446 | Basic |
| U5 | SY6280AAC current-limited switch, SOT-23-5 | C55136 | Extended |
| L1 | 22 µH shielded inductor, 1 A (SMNR4020) | C135264 | Extended |
| D1 | B5819W SL Schottky 40 V / 1 A, SOD-123 | C8598 | Basic |
| D2 | USBLC6-2SC6 USB ESD clamp, SOT-23-6 | C7519 | Extended |
| J1 | USB-C receptacle TYPE-C-31-M-12 | C165948 | Extended |
| RJ1 | RJ45 SMD 8P8C (RJ-064-1) | C7205199 | Extended |
| LED1 | Red LED 0805, power (NCD0805R1) | C84256 | Basic |
| LED2 | Green LED 0805, TX (KT-0805G) | C2297 | Basic |
| LED3 | Yellow LED 0805, RX (KT-0805Y) | C2296 | Basic |
| R1 | 100 kΩ 0402, boost feedback top | C25741 | Basic |
| R2 | 5.1 kΩ 0402, boost feedback bottom | C25905 | Basic |
| R4, R5 | 5.1 kΩ 0402, USB-C CC1 / CC2 | C25905 | Basic |
| R6 | 1 Ω 0805, RJ45 pin 3 series resistor | C25271 | Basic |
| R7, R8, R9 | 680 Ω 0402, LED resistors | C25130 | Basic |
| R10 | 6.8 kΩ 0805, sets the current limit | C17772 | Basic |
| R11 | 1 kΩ 0402, in the UART RX line | C11702 | Basic |
| C1 | 22 µF 0805, boost input | C45783 | Basic |
| C3, C18 | 10 µF 50 V 1206, boost output | C13585 | Basic |
| C5 | 100 nF 0402, SP3232 supply bypass | C307331 | Basic |
| C6 | 100 nF 0402, SP3232 charge pump | C307331 | Basic |
| C7, C8, C9 | 220 nF 0402, SP3232 charge pump and V+ / V− | C16772 | Basic |
| C10 | 4.7 µF 0805, FT232RL supply | C1779 | Basic |
| C11, C13 | 100 nF 0402, FT232RL supply | C307331 | Basic |
| C12 | 100 nF 0402, FT232RL 3.3 V output | C307331 | Basic |
| C14 | 100 nF 0402, USBLC6 | C307331 | Basic |
| C15, C16 | 1 µF 0603, XC6206 input and output | C15849 | Basic |
| C17 | 10 µF 0805, SY6280 input | C15850 | Basic |

**39 components, all SMT, 26 BOM lines. 7 Extended parts ($21 JLCPCB setup fees).** The authoritative list is the [BOM file](EDA/REV_C/BOM_REV_C_2026-11-29.csv).

### Net names

| Net | Description | Track width |
| --- | --- | --- |
| VUSB | USB 5 V | ≥ 20 mil |
| GND | Ground (pour on both layers) | pour |
| VBST_IN | 5 V after the current-limited switch U5, feeds the boost | 12–24 mil |
| SW | Boost switching node (L1, U3, D1 anode) | 20 mil |
| V12_OUT | 12.4 V after D1, to RJ45 pins 1 and 2 | ≥ 15 mil |
| FB | Boost feedback | default |
| V3V3 | XC6206 output; also supplies the SP3232 | default |
| V3V3_OUT | After R6, to RJ45 pin 3 | default |
| FT_3V3 | FT232RL 3.3 V output and I/O supply | default |
| UART_TX | FT232RL TXD → SP3232 T1IN, and the TX pad | default |
| UART_RX | SP3232 R1OUT → R11 → FT232RL RXD, and the RX pad | default |
| RS232_TX | SP3232 T1OUT → RJ45 pin 6 | default |
| RS232_RX | RJ45 pin 5 → SP3232 R1IN | default |
| UD+, UD− | USB data, FT232RL side | 8 mil |
| UD_IN+, UD_IN− | USB data, connector side | 8 mil |
| CC1, CC2 | USB-C configuration channel | default |
| TXLED, RXLED | FT232RL CBUS0 / CBUS1 (active low) to the LEDs | default |
| CP1P, CP1N, CP2P, CP2N | SP3232 charge pump | default |
| VS_POS, VS_NEG | SP3232 V+ / V− | default |
| LED1_K, LED2_K, LED3_K | LED cathodes | default |

### FLARM RJ45 pinout (8P8C)

| Pin | Signal | This device |
| --- | --- | --- |
| 1, 2 | +12 V | From the boost converter, about 12.4 V |
| 3 | FLARM 3V3 | From the XC6206 (U4) through R6 (1 Ω) |
| 4, 7, 8 | GND | PCB ground |
| 5 | FLARM TX | RS-232 input (SP3232 R1IN) |
| 6 | FLARM RX | RS-232 output (SP3232 T1OUT) |

The pinout is printed on the back of the board, numbered by RJ45 pin.

> **SMD RJ45 note:** the RJ-064-1 connector numbers its pads in reverse (pad 1 = RJ45 pin 8). The PCB routing compensates for this, so pad numbers in the netlist differ from the RJ45 pin numbers in this table.

**Pin 3:** a FLARM puts out 3.3 V on pin 3 to power accessories, and this board also supplies 3.3 V there so that a display can be updated on its own.

- **FLARM update:** both regulators hold pin 3 at about 3.3 V. The XC6206 cannot sink current, so if the FLARM's regulator is slightly higher, the XC6206 simply supplies nothing.
- **Display update:** the display is powered from the XC6206 through R6. At 100 mA the drop across R6 is 0.1 V.

**Display updates need a crossover cable:** for a display, TX and RX are swapped compared with a FLARM. Use an RJ45 cable with pins 5 and 6 swapped, and label it "DISPLAY". RS-232 lines are not damaged if they are crossed.

### UART pads and test pads

REV C has no header. Instead there are round solder pads on the top side, each labelled on the silkscreen:

| Pad | Net | Use |
| --- | --- | --- |
| TX | UART_TX | 3.3 V logic output from the FT232RL |
| RX | UART_RX | 3.3 V logic input to the FT232RL |
| 5V | VUSB | USB supply |
| 12V | V12_OUT | Boost output |
| 3V3 | V3V3 | Regulator output |
| GND | GND | Reference |

The FT232RL's I/O supply is its own 3.3 V output, so TX and RX are 3.3 V logic and can connect directly to a 3.3 V microcontroller. R11 (1 kΩ) sits between the SP3232 output and the RX line, so an external device can drive the RX pad without fighting the SP3232.

### LED indicators

The LEDs sit along the board edge next to the USB-C connector, in this order from the connector end:

| LED | Colour | Circuit | Current | Behaviour |
| --- | --- | --- | --- | --- |
| LED1, PWR | Red (C84256) | VUSB → LED → R7 → GND | about 4.4 mA | On whenever USB is connected |
| LED3, RX | Yellow (C2296) | VUSB → LED → R9 → RXLED# | about 4.3 mA | Flashes on data from the FLARM |
| LED2, TX | Green (C2297) | VUSB → LED → R8 → TXLED# | about 3.1 mA | Flashes on data to the FLARM |

TXLED# and RXLED# are the FT232RL's factory-default CBUS0 / CBUS1 functions, so no EEPROM programming is needed.

## What else can it do?

With the FLARM cable connected, the board gives a full RS-232 link plus power, not only firmware updates:

- **IGC flight log download** with FLARM Tool, for OLC or competition submission.
- **FLARM configuration:** aircraft type, competition ID, NMEA sentences, baud rate and other settings.
- **Live NMEA diagnostics:** open a serial terminal (PuTTY, Tera Term) at 19200 baud to watch GPS, traffic and error sentences.
- **General-purpose RS-232 adapter:** make an RJ45 cable with only GND (pins 4, 7, 8), pin 5 and pin 6 connected. Leave pins 1, 2 (12 V) and 3 (3.3 V) unconnected.

## Cable configurations

| Cable | Wiring | Use |
| --- | --- | --- |
| **FLARM** (straight) | All pins 1:1 | Firmware update, configuration, IGC download, diagnostics |
| **DISPLAY** (crossover) | Pins 5 and 6 swapped | Display firmware update |
| **RS-232 only** | Pins 4, 5, 6, 7, 8 only | General RS-232, no 12 V or 3.3 V |

## FT232RL EEPROM customization (optional)

FTDI's free **FT_PROG** tool (Windows) can program the FT232RL's internal EEPROM:

- **Device description:** for example "FLARM USB Updater".
- **Serial number:** unique per board, which helps to pick the right COM port when several FTDI devices are connected.

This is a one-time step per board and is not needed for normal use.

## Power path and boost converter

```
VUSB ── U5 (1 A limit) ── VBST_IN ── L1 (22 µH) ── SW ── D1 ── V12_OUT ── RJ45 pins 1, 2
                                                   │
                                                 U3 switch
```

The feedback divider is connected after D1, so the regulated voltage is the voltage at the RJ45:

Vout = 0.6 V × (1 + R1/R2) = 0.6 × (1 + 100k/5.1k) ≈ **12.4 V**, inside the FLARM's 8–36 V input range.

**Current limit.** U5 (SY6280AAC) is always on and limits the current into the boost converter. R10 = 6.8 kΩ sets the limit to 1.0 A typical (0.75 A minimum, 1.25 A maximum), the point the SY6280 datasheet specifies. A short circuit on the 12 V pins, or a FLARM that draws far more than expected, trips the limit instead of overloading the USB port. A sustained short is covered by the SY6280's thermal shutdown.

## Power budget

| Consumer | Current from USB (mA) |
| --- | --- |
| FT232RL | 15 |
| SP3232EEY | 1 |
| USBLC6 | 0.5 |
| LED1 (power) | 4.4 |
| LED2 + LED3 (average) | about 4 |
| Boost converter with an 85 mA load at 12 V | about 250 |
| **Total** | **about 275** |

A **classic FLARM runs on any standard USB port**. REV B, which has the same boost converter, was bench-tested with a classic FLARM.

A **PowerFLARM** draws more: about 165 mA at 12 V, which is about 520 mA from USB. That is fine on USB 3.0 and USB-C ports. On an old 500 mA USB 2.0 port it is at the limit, so if the PowerFLARM does not start, use a USB-C port or a USB-C charger.

> **Connection order:** connect the RJ45 to the FLARM *before* plugging the adapter into the PC. On REV B, hot-plugging a FLARM while the adapter is already on USB can make the COM port disconnect and reappear for a moment, because charging the FLARM's input capacitors dips the USB 5 V rail. REV C's current limit should reduce this dip, but that has not been tested yet.

## Design verification (REV C)

Checks run on the 2026-11-29 files:

- EasyEDA schematic check and PCB design rule check: 0 errors.
- Netlist compared pin by pin with REV B: only the intended changes.
- Independent connectivity check on the exported project: every net is one connected copper group.
- Gerber opens/shorts check (copper bodies against the netlist): 0 opens, 0 shorts.
- JLCPCB's online DFM tool (JLCDFM) on the Gerbers, with the REV B Gerbers run as a baseline. Its one real finding, four vias on or next to pads, was fixed. What remains are the same kinds of notes the validated REV B also gets (solder mask between fine-pitch pins, silkscreen over pads, the connector's slots), plus warnings for the smaller vias (0.3 mm hole, 0.15 mm ring).
- Pinouts of the three new parts (SY6280AAC, XC6206, SP3232EEY) checked against the schematic.

Not done yet: JLCPCB's assembly review of part placement and polarity, which happens when ordering, and any test on real hardware.

## Bring-up checklist (before connecting a FLARM)

1. Visual inspection: USB-C and RJ45 seated, no tombstoned 0402 parts, LED polarity.
2. Plug in USB: the red PWR LED lights and the PC shows a new FTDI serial port.
3. Multimeter on the test pads against GND: **5 V** on 5V, **3.3 V** on 3V3, **about 12.4 V** on 12V.
4. Run `flarm_query.py <COM port>`: the green TX LED flashes.
5. Optional: load the 12 V pad with a 150 Ω, 2 W resistor (about 80 mA) and check that the voltage holds.
6. First FLARM test on the bench, not in the aircraft.

## Files

REV C:

- [EDA/REV_C/ProPrj_USB_FLARM_UPDATER_REV_C_2026-11-29.epro](EDA/REV_C/ProPrj_USB_FLARM_UPDATER_REV_C_2026-11-29.epro): EasyEDA Pro project. It holds both boards, REV_B and REV_C.
- [EDA/REV_C/Gerber_REV_C_2026-11-29.zip](EDA/REV_C/Gerber_REV_C_2026-11-29.zip): Gerbers for JLCPCB.
- [EDA/REV_C/BOM_REV_C_2026-11-29.csv](EDA/REV_C/BOM_REV_C_2026-11-29.csv): BOM.
- [EDA/REV_C/PickAndPlace_REV_C_2026-11-29.csv](EDA/REV_C/PickAndPlace_REV_C_2026-11-29.csv): SMT pick-and-place.
- [Docs/REV_C_plan.md](Docs/REV_C_plan.md): every change from REV B, with reasons and the checks run.
- [Docs/FLARM_USB_Updater_Design_Document.docx](Docs/FLARM_USB_Updater_Design_Document.docx): design document for REV C.
- [Enclosure/REV_C/](Enclosure/REV_C/): 3D-printable snap-fit case for REV C, generated by a script.

REV B (built and validated) and older:

- [EDA/](EDA/): REV B project export, Gerbers, BOM, pick-and-place, netlist and 3D model (the files dated 2026-05).
- [Enclosure/](Enclosure/): the REV B case (`box`, `lid`, `lid_branded`).
- [Archive/REV_A/](Archive/REV_A/): REV A schematic, PCB, rework guide and bring-up log. REV A's 12 V rail did not work; REV B fixed the boost circuit.

Other:

- [flarm_query.py](flarm_query.py) asks a connected FLARM for its version; [flarm_monitor.py](flarm_monitor.py) logs the serial NMEA stream. Both take the COM port as an argument.
- [Images/](Images/): photos used in this README (REV B).
- Datasheets: look up each part's LCSC number from the BOM at lcsc.com.
- [LICENSE](LICENSE): CERN-OHL-S v2.

## Related project

**[OpenSoaringBridge](https://github.com/rikvdb229/OpenSoaringBridge)**: a box that stays in the glider and connects the FLARM to phones (WiFi, Bluetooth) and soaring instruments (RS-232), with flight download and task declaration from a web portal. Open hardware from the same author, on the same RJ45 FLARM pinout.

## Support the project

This is fully open hardware: anyone can build the board from the Gerbers and the BOM. If the design or documentation saved you time, or you'd like to back continued development:

- ☕ **[Buy Me a Coffee](https://buymeacoffee.com/rikvdb)** — one-time thanks, any amount
- 🛒 **Pre-built, tested REV B boards** (~€40, shipping excluded) — see the note at the top, or reach out via [Discussions](../../discussions) / [flarm@rvdb.dev](mailto:flarm@rvdb.dev)

Buying a board doesn't get you anything the open files don't: you're paying for assembly, testing, and the time saved. The repo is the canonical source either way.

## Questions & contact

- 🐛 **Bug or technical problem** → [open an issue](../../issues/new)
- 💬 **Question, build help, or interested in a board** → [GitHub Discussions](../../discussions)
- ✉️ **Private / direct** → [flarm@rvdb.dev](mailto:flarm@rvdb.dev)

## License

Copyright Rik Vanden Boer.

This source describes Open Hardware and is licensed under the **CERN-OHL-S v2** (CERN Open Hardware Licence Version 2 — Strongly Reciprocal). You may redistribute and modify this source and make products using it under the terms of CERN-OHL-S v2 ([LICENSE](LICENSE)).

This source is distributed WITHOUT ANY EXPRESS OR IMPLIED WARRANTY, INCLUDING OF MERCHANTABILITY, SATISFACTORY QUALITY AND FITNESS FOR A PARTICULAR PURPOSE. Please see the licence for the full text.

As a strongly reciprocal licence: if you make and distribute a (modified) board based on this design, you must make the complete source (schematics, PCB, BOM) available under the same licence.

"FLARM" and "PowerFLARM" are trademarks of FLARM Technology Ltd. and are **not** covered by this licence — see the disclaimer at the top of this document.
