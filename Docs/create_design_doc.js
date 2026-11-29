// Generates Docs/FLARM_USB_Updater_Design_Document.docx (REV C).
// Usage, from the repo root:  npm install docx   then   node Docs/create_design_doc.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  HeadingLevel, AlignmentType, LevelFormat, BorderStyle, Footer, PageNumber, PageBreak,
} = require("docx");

const FONT = "Arial";
const W = 9026; // A4 text width in DXA with 1" margins

const p = (text, opts = {}) =>
  new Paragraph({
    spacing: { after: 120 },
    ...opts.para,
    children: [new TextRun({ text, font: FONT, size: 21, ...opts.run })],
  });
const rich = (parts) =>
  new Paragraph({
    spacing: { after: 120 },
    children: parts.map((t) =>
      typeof t === "string"
        ? new TextRun({ text: t, font: FONT, size: 21 })
        : new TextRun({ font: FONT, size: 21, ...t })
    ),
  });
const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
const bullet = (text) =>
  new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: FONT, size: 21 })],
  });
const num = (text) =>
  new Paragraph({
    numbering: { reference: "steps", level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: FONT, size: 21 })],
  });

const border = { style: BorderStyle.SINGLE, size: 4, color: "B0B0B0" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, header, rows) {
  const scale = W / widths.reduce((a, b) => a + b, 0);
  const cw = widths.map((w) => Math.round(w * scale));
  cw[cw.length - 1] += W - cw.reduce((a, b) => a + b, 0);
  const cell = (text, i, head) =>
    new TableCell({
      width: { size: cw[i], type: WidthType.DXA },
      borders,
      margins: { top: 50, bottom: 50, left: 90, right: 90 },
      shading: head ? { type: ShadingType.CLEAR, fill: "E3E8EF", color: "auto" } : undefined,
      children: [new Paragraph({ children: [new TextRun({ text: String(text), font: FONT, size: 18, bold: head })] })],
    });
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: cw,
    rows: [
      new TableRow({ tableHeader: true, children: header.map((t, i) => cell(t, i, true)) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, i, false)) })),
    ],
  });
}
const gap = () => new Paragraph({ spacing: { after: 120 }, children: [] });

const BOM = [
  ["U1", "FT232RL-REEL", "USB to UART bridge", "SSOP-28", "C8690", "Extended"],
  ["U2", "SP3232EEY-L/TR", "RS-232 transceiver", "TSSOP-16", "C13482", "Basic"],
  ["U3", "MT3608", "Boost converter", "SOT-23-6", "C84817", "Extended"],
  ["U4", "XC6206P332MR-G", "3.3 V regulator, 200 mA", "SOT-23", "C5446", "Basic"],
  ["U5", "SY6280AAC", "Current-limited switch", "SOT-23-5", "C55136", "Extended"],
  ["L1", "SMNR4020-22UH", "22 µH inductor, 1 A", "4 × 4 mm", "C135264", "Extended"],
  ["D1", "B5819W SL", "Schottky diode 40 V / 1 A", "SOD-123", "C8598", "Basic"],
  ["D2", "USBLC6-2SC6", "USB ESD protection", "SOT-23-6", "C7519", "Extended"],
  ["J1", "TYPE-C-31-M-12", "USB-C receptacle", "SMD", "C165948", "Extended"],
  ["RJ1", "RJ-064-1", "RJ45 jack 8P8C", "SMD", "C7205199", "Extended"],
  ["LED1", "NCD0805R1", "Power LED, red", "0805", "C84256", "Basic"],
  ["LED2", "KT-0805G", "TX LED, green", "0805", "C2297", "Basic"],
  ["LED3", "KT-0805Y", "RX LED, yellow", "0805", "C2296", "Basic"],
  ["R1", "0402WGF1003TCE", "100 kΩ, boost feedback top", "0402", "C25741", "Basic"],
  ["R2", "0402WGF5101TCE", "5.1 kΩ, boost feedback bottom", "0402", "C25905", "Basic"],
  ["R4, R5", "0402WGF5101TCE", "5.1 kΩ, USB-C CC1 / CC2", "0402", "C25905", "Basic"],
  ["R6", "0805W8F100KT5E", "1 Ω, RJ45 pin 3 series resistor", "0805", "C25271", "Basic"],
  ["R7, R8, R9", "0402WGF6800TCE", "680 Ω, LED resistors", "0402", "C25130", "Basic"],
  ["R10", "0805W8F6801T5E", "6.8 kΩ, sets the current limit", "0805", "C17772", "Basic"],
  ["R11", "0402WGF1001TCE", "1 kΩ, in the UART RX line", "0402", "C11702", "Basic"],
  ["C1", "CL21A226MAQNNNE", "22 µF, boost input", "0805", "C45783", "Basic"],
  ["C3, C18", "CL31A106KBHNNNE", "10 µF 50 V, boost output", "1206", "C13585", "Basic"],
  ["C5, C6", "CL05B104KB54PNC", "100 nF, SP3232 bypass and charge pump", "0402", "C307331", "Basic"],
  ["C7, C8, C9", "CL05B224KO5NNNC", "220 nF, SP3232 charge pump, V+ and V−", "0402", "C16772", "Basic"],
  ["C10", "CL21A475KAQNNNE", "4.7 µF, FT232RL supply", "0805", "C1779", "Basic"],
  ["C11, C12, C13", "CL05B104KB54PNC", "100 nF, FT232RL supply and 3.3 V output", "0402", "C307331", "Basic"],
  ["C14", "CL05B104KB54PNC", "100 nF, USBLC6", "0402", "C307331", "Basic"],
  ["C15, C16", "CL10A105KB8NNNC", "1 µF, XC6206 input and output", "0603", "C15849", "Basic"],
  ["C17", "CL21A106KAYNNNE", "10 µF, SY6280 input", "0805", "C15850", "Basic"],
];

const children = [
  new Paragraph({ spacing: { before: 2400, after: 120 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "FLARM USB Updater", font: FONT, size: 56, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "Hardware Design Document", font: FONT, size: 32 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 },
    children: [new TextRun({ text: "REV C", font: FONT, size: 40, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "PCB: 45 × 22 mm, 2-layer FR4, 1 oz copper", font: FONT, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "Design files dated 29 November 2026", font: FONT, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "Status: designed and checked, not yet built or tested", font: FONT, size: 22, bold: true })] }),
  new Paragraph({ children: [new PageBreak()] }),

  h1("1. Overview"),
  p("The FLARM USB Updater is a USB-to-RS-232 adapter with a built-in 12 V boost converter. It updates FLARM devices and FLARM displays from a PC without an external power supply: USB-C on one side, the FLARM's RJ45 connector on the other."),
  rich([{ text: "REV C is a respin of REV B. ", bold: true }, "It has the same function and the same RJ45 pinout on a smaller board, with a cheaper RS-232 chip and a current limit ahead of the boost converter. REV B is the board that has been built and validated with real FLARM hardware. REV C has passed all design checks but has not been built."]),
  h2("1.1 Key features"),
  bullet("Powered from USB-C; no external 12 V supply"),
  bullet("MT3608 boost converter: 5 V to 12.4 V for the FLARM"),
  bullet("SY6280AAC current-limited switch (1 A) ahead of the boost converter"),
  bullet("FT232RL USB-to-UART bridge (FTDI driver, installed automatically by Windows 10 and 11)"),
  bullet("SP3232EEY RS-232 transceiver on the 3.3 V rail"),
  bullet("XC6206 3.3 V regulator for RJ45 pin 3, up to 200 mA"),
  bullet("USBLC6-2SC6 ESD protection on the USB data lines"),
  bullet("Three LEDs: power (red), RX (yellow), TX (green)"),
  bullet("Solder pads for TX and RX at 3.3 V logic level, and test pads for 5 V, 12 V, 3.3 V and GND"),
  bullet("All parts SMT, sized for JLCPCB assembly; no mounting holes"),
  h2("1.2 Use cases"),
  bullet("FLARM firmware update (straight RJ45 cable)"),
  bullet("FLARM display update (crossover RJ45 cable, pins 5 and 6 swapped)"),
  bullet("IGC flight log download, FLARM configuration, live NMEA diagnostics"),
  bullet("General USB-to-RS-232 adapter (cable with GND, pin 5 and pin 6 only)"),

  h1("2. System architecture"),
  h2("2.1 Power path"),
  p("VUSB → U5 (current limit) → VBST_IN → L1 → SW → D1 → V12_OUT → RJ45 pins 1 and 2."),
  rich([{ text: "Current limit (U5, SY6280AAC). ", bold: true }, "U5 is always on (EN tied to IN). R10 = 6.8 kΩ sets the limit: Ilim = 6800 / R10 = 1.0 A typical, 0.75 A minimum, 1.25 A maximum. This is the point the SY6280 datasheet specifies. A PowerFLARM needs about 0.52 A from USB, so the minimum leaves margin. A short on the 12 V pins trips the limit instead of overloading the USB port; a sustained short is covered by the SY6280's thermal shutdown. C17 (10 µF) is the input capacitor."]),
  rich([{ text: "Boost converter (U3, MT3608). ", bold: true }, "Standard boost: L1 (22 µH) between VBST_IN and the switching node, D1 (B5819W) to the output, C3 and C18 (10 µF 50 V each) on the output. The feedback divider R1 / R2 is connected after D1, so Vout = 0.6 V × (1 + 100k / 5.1k) ≈ 12.4 V at the RJ45. D1 also blocks current from a live 12 V aircraft bus flowing back into the board."]),
  rich([{ text: "3.3 V regulator (U4, XC6206P332MR). ", bold: true }, "Supplies the SP3232 and RJ45 pin 3. C15 and C16 are 1 µF ceramics. R6 (1 Ω) is in series with pin 3: a display drawing 100 mA sees about 3.2 V. The XC6206 cannot sink current, so if a connected FLARM holds pin 3 slightly higher, the regulator simply supplies nothing."]),
  h2("2.2 USB interface"),
  p("USB-C receptacle J1 with 5.1 kΩ pull-downs on CC1 and CC2 (R4, R5), so that a USB-C host supplies 5 V. D2 (USBLC6-2SC6) protects D+ and D−. Both plug orientations work."),
  h2("2.3 USB-UART bridge"),
  p("U1 (FT232RL) converts USB to a 3.3 V UART. Its I/O supply pin VCCIO is connected to its own 3.3 V output (net FT_3V3, decoupled by C12), so all UART signals are 3.3 V logic. CBUS0 and CBUS1 keep their factory functions TXLED# and RXLED# and drive the activity LEDs. The FT232RL was chosen over the CH340C because a Windows update in November 2024 broke CH340 drivers."),
  h2("2.4 RS-232 level converter"),
  p("U2 (SP3232EEY) runs from the 3.3 V rail, so its logic levels match the FT232RL in both directions. Channel 1 carries the data; the unused driver input T2IN is tied to GND. C6 is 100 nF; C7, C8 and C9 are 220 nF. R11 (1 kΩ) sits between the receiver output R1OUT and the UART_RX net, so an external 3.3 V device on the RX pad can drive the line without fighting U2."),
  h2("2.5 LEDs"),
  p("All LEDs have their anode on VUSB and a 680 Ω series resistor. They sit along the board edge next to the USB-C connector so that they show through a window in the case."),
  table([14, 14, 30, 16, 26], ["LED", "Colour", "Circuit", "Current", "Behaviour"], [
    ["LED1, PWR", "Red", "VUSB → LED → R7 → GND", "about 4.4 mA", "On while USB is connected"],
    ["LED3, RX", "Yellow", "VUSB → LED → R9 → RXLED#", "about 4.3 mA", "Flashes on data from the FLARM"],
    ["LED2, TX", "Green", "VUSB → LED → R8 → TXLED#", "about 3.1 mA", "Flashes on data to the FLARM"],
  ]),
  gap(),
  p("Red is used for the power LED only. The RX and TX LEDs see about 1.7 V when idle (5 V on the anode, the FT232RL pin at 3.3 V), and a red LED can start to conduct at 1.6 V, so it could glow faintly. Green needs 2.6 V and yellow 1.8 V."),
  h2("2.6 UART pads and test pads"),
  p("REV C has no header. Round solder pads on the top side, labelled on the silkscreen, give access to: TX (UART_TX), RX (UART_RX), 5V (VUSB), 12V (V12_OUT), 3V3 (V3V3) and GND."),

  h1("3. RJ45 pinout"),
  p("Pin numbering follows the IGC specification for the FLARM RJ45 connector. The SMD jack RJ-064-1 numbers its pads in reverse (pad 1 = RJ45 pin 8); the PCB routing compensates for this."),
  table([12, 30, 58], ["Pin", "Signal", "This device"], [
    ["1, 2", "+12 V (V12_OUT)", "From the boost converter, about 12.4 V"],
    ["3", "+3.3 V (V3V3_OUT)", "From U4 through R6 (1 Ω)"],
    ["4, 7, 8", "GND", "PCB ground"],
    ["5", "FLARM TX (RS232_RX)", "RS-232 input, SP3232 R1IN"],
    ["6", "FLARM RX (RS232_TX)", "RS-232 output, SP3232 T1OUT"],
  ]),
  gap(),
  p("The same legend is printed on the back of the board, numbered by RJ45 pin."),

  h1("4. Net names"),
  table([26, 74], ["Net", "Description"], [
    ["VUSB", "USB 5 V. Tracks at least 20 mil wide"],
    ["GND", "Ground, poured on both layers"],
    ["VBST_IN", "5 V after the current-limited switch U5; feeds L1 and U3"],
    ["SW", "Boost switching node: L1, U3 pin SW, D1 anode"],
    ["V12_OUT", "Boost output after D1, about 12.4 V. Tracks at least 15 mil wide"],
    ["FB", "Boost feedback, 0.6 V"],
    ["V3V3", "XC6206 output; supplies the SP3232"],
    ["V3V3_OUT", "After R6, to RJ45 pin 3"],
    ["FT_3V3", "FT232RL 3.3 V output and I/O supply (pins 17 and 4), C12"],
    ["UART_TX", "FT232RL TXD to SP3232 T1IN, and the TX pad"],
    ["UART_RX", "SP3232 R1OUT through R11 to FT232RL RXD, and the RX pad"],
    ["RS232_TX, RS232_RX", "RS-232 lines to RJ45 pins 6 and 5"],
    ["UD+, UD−", "USB data between D2 and the FT232RL"],
    ["UD_IN+, UD_IN−", "USB data between J1 and D2"],
    ["CC1, CC2", "USB-C configuration channel"],
    ["TXLED, RXLED", "FT232RL CBUS0 and CBUS1, active low"],
    ["CP1P, CP1N, CP2P, CP2N", "SP3232 charge pump capacitors C6 and C7"],
    ["VS_POS, VS_NEG", "SP3232 V+ and V−, C8 and C9"],
    ["LED1_K, LED2_K, LED3_K", "LED cathodes"],
  ]),

  h1("5. Bill of materials"),
  p("39 components, all SMT, on 26 BOM lines. Seven are JLCPCB Extended parts (7 × $3 setup fee). The authoritative list is EDA/REV_C/BOM_REV_C_2026-11-29.csv."),
  table([12, 22, 34, 11, 11, 10], ["Ref", "Part", "Description", "Package", "LCSC", "Class"], BOM),

  h1("6. PCB design"),
  bullet("45 × 22 mm, 2 layers, no mounting holes. The enclosure holds the board by its edges."),
  bullet("All routing is on the top layer. The bottom layer is a ground plane with three short links: FT_3V3 under U1, V3V3 to U2 pin 16, and the tie between the two USB-C VBUS pads. 99 % of the bottom copper is one piece."),
  bullet("Boost loop kept small: D1 sits at the switch pin, the output capacitors next to it."),
  bullet("No tracks under the USB-C connector, where it has locating pegs."),
  bullet("51 vias (0.3 mm hole, 0.6 mm pad). Stitching vias only along the two long edges and around the RJ45."),
  bullet("Silkscreen: part designators are hidden. Only the LED names, the pad labels, the revision and the back legend are printed."),
  bullet("USB-C at one short edge, RJ45 at the other, LEDs on the long edge beside the USB-C."),

  h1("7. Power budget"),
  table([60, 40], ["Consumer", "Current from USB"], [
    ["FT232RL", "15 mA"],
    ["SP3232EEY", "1 mA"],
    ["USBLC6", "0.5 mA"],
    ["LED1 (power)", "4.4 mA"],
    ["LED2 and LED3 (average)", "about 4 mA"],
    ["Boost converter, 85 mA load at 12 V (classic FLARM)", "about 250 mA"],
    ["Total with a classic FLARM", "about 275 mA"],
  ]),
  gap(),
  p("A PowerFLARM draws about 165 mA at 12 V, which is about 520 mA from USB. That is fine on USB 3.0 and USB-C ports and at the limit of an old 500 mA USB 2.0 port."),

  h1("8. Changes from REV B"),
  table([20, 28, 52], ["Area", "REV B", "REV C"], [
    ["Board", "53.4 × 30.5 mm, 4 mounting holes", "45 × 22 mm, no holes"],
    ["12 V input", "Boost fed straight from VUSB", "U5 SY6280AAC current limit (1 A) ahead of the boost; new net VBST_IN, C17, R10"],
    ["RS-232", "MAX3232CSE, SOIC-16, Extended", "SP3232EEY, TSSOP-16, Basic; C7 to C9 are 220 nF"],
    ["3.3 V", "AMS1117, 2 × 22 µF", "XC6206P332MR, 2 × 1 µF"],
    ["RJ45 pin 3", "R6 = 10 Ω", "R6 = 1 Ω"],
    ["Boost output", "C3 = 22 µF 25 V", "C3 + C18 = 2 × 10 µF 50 V"],
    ["UART tap", "Header J3, driven directly by U2", "TX and RX pads; R11 = 1 kΩ in the RX line"],
    ["Test pads", "None", "5V, 12V, 3V3, GND"],
    ["LEDs", "Green, yellow, yellow; order PWR, TX, RX", "Red, yellow, green; order PWR, RX, TX"],
    ["Back legend", "Numbered by pad (mirrored)", "Numbered by RJ45 pin"],
  ]),
  gap(),
  p("Unchanged: J1, D2, U1 and its decoupling, U3 with R1 / R2, L1, D1, RJ1 and its pinout. The reasons for each change are in Docs/REV_C_plan.md."),

  h1("9. Design verification"),
  p("Checks run on the files dated 29 November 2026:"),
  bullet("EasyEDA schematic check and PCB design rule check: 0 errors."),
  bullet("Netlist compared pin by pin with REV B: only the intended changes."),
  bullet("Independent connectivity check on the exported project: every net is one connected copper group."),
  bullet("Gerber opens/shorts check, copper against the netlist: 0 opens, 0 shorts."),
  bullet("JLCPCB's online DFM tool (JLCDFM), with the REV B Gerbers as a baseline. Four vias on or next to pads were flagged and moved. The remaining notes are of the kinds REV B also gets (solder mask between fine-pitch pins, silkscreen over pads, the connector's slots), plus warnings for the 0.3 / 0.6 mm vias."),
  bullet("Pinouts of the three new parts checked against the schematic."),
  bullet("Enclosure checked for overlap against the board's 3D model."),
  p("Not done: JLCPCB's assembly review of placement and polarity (it happens at ordering), and every test on real hardware."),

  h1("10. Bring-up"),
  num("Visual inspection: connectors seated, no tombstoned 0402 parts, LED polarity."),
  num("Plug in USB: the red power LED lights and the PC shows a new FTDI serial port."),
  num("Measure against the GND pad: 5 V on the 5V pad, 3.3 V on 3V3, about 12.4 V on 12V."),
  num("Run flarm_query.py with the COM port: the green TX LED flashes."),
  num("Optional: load the 12V pad with 150 Ω, 2 W (about 80 mA) and check that the voltage holds."),
  num("Optional: short the 12V pad to GND briefly and check that the PC's USB port stays up and the board recovers."),
  num("First FLARM update on the bench, not in the aircraft."),

  h1("11. Status and next steps"),
  bullet("Order a small batch from JLCPCB; check LED1 (a new part on this board) in the placement preview."),
  bullet("Test-print the snap-fit enclosure in Enclosure/REV_C."),
  bullet("Bring-up as in section 10, then a real FLARM and a real display update."),
  bullet("After that, REV C can replace REV B as the released board."),
];

const doc = new Document({
  creator: "Rik Vanden Boer",
  title: "FLARM USB Updater — Hardware Design Document REV C",
  styles: {
    default: {
      document: { run: { font: FONT, size: 21 } },
      heading1: { run: { font: FONT, size: 30, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 24, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } },
    },
  },
  numbering: {
    config: [
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 250 } } } }] },
      { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] },
    ],
  },
  sections: [{
    properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: {
      default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
        new TextRun({ text: "FLARM USB Updater REV C — page ", font: FONT, size: 16, color: "707070" }),
        new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "707070" }),
      ] })] }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => {
  const out = path.join(__dirname, "FLARM_USB_Updater_Design_Document.docx");
  fs.writeFileSync(out, buf);
  console.log("wrote", out, buf.length, "bytes");
});
