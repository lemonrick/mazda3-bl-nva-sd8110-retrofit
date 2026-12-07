# Mazda 3 BL NVA-SD8110 Pinout, Wiring Diagram & Retrofit Guide (Sanyo / TomTom)

**Replacing a factory Mazda 3 BL radio with a Sanyo/TomTom NVA-SD8110 OEM navigation unit (non-Bose)?** This open technical reference documents the verified wiring diagram, connector pinouts, 2D/3D interactive schematics, reverse camera wiring and hidden menu activation, Hirose GT5 GPS antenna adapter, steering wheel controls, vehicle speed signal (VSS), and known limitations from a real Mazda 3 BL retrofit.

![Mazda 3 BL NVA-SD8110 Pinout and Wiring Diagram](docs/assets/og-preview.png)

## Live Technical Reference (GitHub Pages)

| Guide | Direct Link | What It Covers |
| --- | --- | --- |
| **Interactive 2D/3D Wiring Diagram** | [lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/) | 18 selectable connections, rotatable/mirrorable 2D pin maps, optional Three.js 3D connector models, and complete static pin table |
| **Complete Connector Pinouts** | [/pinout/](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/pinout/) | Pin-by-pin tables for Mazda 24-pin (`1A`–`1X`), Sanyo POWER 20-pin, SENSE 8-pin, and AV IN 8-pin (including unused pins & Pin 24 correction) |
| **Reverse Camera & Hidden Menu** | [/reverse-camera/](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/reverse-camera/) | SENSE pins 1, 5, and 7, CVBS RCA pigtail, auxiliary reverse trigger, and confirmed hidden service menu sequence |
| **GPS Antenna (Hirose GT5) & VSS** | [/gps-antenna/](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/gps-antenna/) | Hirose GT5 connector, SMA-to-GT5 aftermarket antenna, observed satellite values, Mazda pin 9 (`1I`) to SENSE pin 8 VSS, and GPS jump notes |
| **Retrofit Guide, Compatibility & FAQ** | [/retrofit-guide/](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/retrofit-guide/) | `BDA666ARXB` factory radio replacement without cutting OEM wiring, compatibility matrix, steering wheel controls, optional AUX, safety checks & troubleshooting |

## What Was Installed (Real-World Retrofit Scope)

The test vehicle is a **European Mazda 3 BL without Bose** that originally had a **BDA666ARXB** factory radio. It was later fitted with an aftermarket Android head unit, whose removable adapter harness became the vehicle-side donor plug for this OEM infotainment retrofit. The **NVA-SD8110** head unit was bought used with its **original POWER (20-pin) and SENSE (8-pin) connectors and approximately 15 cm of cut wiring**. Selected wires from the Android adapter were joined to those pigtails inside removable adapters so **the original Mazda 3 BL vehicle harness was never cut or modified**. Some donor adapters were identified from photos, Google Lens, and online references, including adapters marketed for other vehicles—similar physical appearance or fit alone does not establish pin compatibility.

In this car, **FM radio and 4-channel audio, the CVBS reversing camera with automatic reverse switching, left steering wheel volume/station/mode buttons, GPS navigation (with TomTom SD card), and the vehicle speed input (VSS) work**. The steering wheel **MUTE** button did not respond; whether this NVA-SD8110 supports MUTE on a Mazda 3 BL is unknown. The reversing camera was enabled through the head unit's hidden menu. An aftermarket GPS antenna from the former Android unit is connected via an SMA-to-Hirose GT5 adapter; GPS position still occasionally jumps on the map even with VSS connected. These observations come from one car and one head unit and do not guarantee compatibility across Bose trims, other model years, or regional variants such as **NVA-SD8110EU**.

The locally saved [original-style radio](docs/images/mazda3-bl-original-radio-reddit.jpg), [Sanyo/TomTom front](docs/images/mazda3-bl-nva-sd8110-reddit.webp), and [navigation unit rear ports](docs/images/sanyo-tomtom-rear-ports-reddit.jpg) are example images linked in [u/keszocaj's Mazda 3 BL post on Reddit](https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/). A separate [OEM radio rear photo](docs/images/mazda3-bl-oem-rear-ebay.webp) comes from [this eBay listing](https://www.ebay.com/itm/183302325692), which identifies that example as **BBM466ARXB** (different from this project's **BDA666ARXB**), so it is used only for visual layout comparison. None of these photographs establishes pin assignments.

## Key Features

- **Single source of truth (`src/wiring-data.js`):** one dataset drives both the static HTML reference pages and the interactive 2D/3D web app.
- **100% static indexable documentation:** all pinout tables, connector guides, compatibility matrices, and troubleshooting notes work without JavaScript.
- **Interactive 2D and 3D connector views:** 18 selectable connections covering power, speakers, steering wheel controls, reverse camera, and vehicle speed signal, with mating-face / wire-side toggling, 180° rotation, 2× zoom, clickable contacts, and lazy-loaded local Three.js 3D schematic models (no external CDN).
- **Schematic 3D disclaimer:** 3D connector models are schematic visual aids derived from the pin diagrams, not measured CAD drawings. Always verify physical key orientation and cavity numbering on your own plugs before applying power.

## Parts Used in This Retrofit

| Item | This Installation |
| --- | --- |
| Head unit | Sanyo/TomTom NVA-SD8110, purchased used with original POWER/SENSE connectors and ~15 cm of cut wiring |
| Replaced factory radio | Mazda 3 BL `BDA666ARXB` (2010 model year, non-Bose) |
| Vehicle-side plug | Donor Mazda 24-pin plug and wires reused from a former aftermarket Android adapter (original harness uncut) |
| POWER & SENSE pigtails | Original cut pigtails supplied with the used NVA-SD8110 |
| Reversing camera | Separately powered switchable AHD/CVBS camera operated in CVBS mode (white mode loop intact), RCA cable + separate reverse trigger |
| RCA pigtail at head unit | Yellow female RCA pigtail (red = video to SENSE 1, black = shield to SENSE 5 in this build) |
| FM/AM radio antenna | Connected to the separate `RADIO` port; reception works outdoors |
| GPS antenna | Former Android-radio GPS antenna connected through an SMA-to-Hirose GT5 adapter; satellite reception confirmed |
| SD card | Installed in the front slot; TomTom navigation works |

**Connector availability:** this build reused original NVA-SD8110 pigtails supplied with the used unit. It does not establish that replacement POWER/SENSE housings, full adapter harnesses, or look-alike online plugs are commercially available or interchangeable.

## Mazda 3 BL 24-Pin to NVA-SD8110 POWER 20-Pin Wiring Overview

**Mazda** refers to the 24-pin vehicle-side connector (Mazda 3 BL service codes `1A`–`1X`); **POWER** is the 20-pin NVA-SD8110 main harness connector. Always confirm whether you are viewing the mating (contact) face or the mirrored wire side.

| Function | Mazda Pin | Mazda Code | POWER Pin |
| --- | ---: | --- | ---: |
| Constant battery B+ (+12 V) | 2 | 1B | 1 |
| Switched accessory power (ACC) | 18 | 1R | 8 |
| Power ground (main GND) | 23 | 1W | 11 |
| Illumination positive | 5 | 1E | 10 |
| Steering wheel control 1 | 14 | 1N | 19 |
| Steering wheel control 2 | 16 | 1P | 18 |
| Front-left speaker + | 1 | 1A | 3 |
| Front-left speaker − | 3 | 1C | 4 |
| Front-right speaker + | 4 | 1D | 13 |
| Front-right speaker − | 6 | 1F | 14 |
| Rear-left speaker + | 19 | 1S | 5 |
| Rear-left speaker − | 21 | 1U | 6 |
| Rear-right speaker + | 22 | 1V | 15 |
| Rear-right speaker − *(corrected)* | 24 | 1X | 16 |

- **Mazda pin 24 correction:** the saved MazdaSpeed source diagram appears to mislabel Mazda pin 24; Mazda 3 BL service information confirms pin 24 (`1X`) is rear-right speaker negative (`POWER pin 16`). Keep all speaker negatives isolated from chassis/power ground.
- **CAN bus & upper dashboard display:** Mazda CAN pins `15 (1O)` and `17 (1Q)` are **not** steering-wheel control wires. Because the NVA-SD8110 leaves CAN 15/17 unconnected and uses its own screen, the Mazda 3 BL upper-right dashboard display no longer shows radio stations.
- **Vehicle Speed Signal (VSS):** the Android donor plug lacked a wire at **Mazda pin 9 (`1I`)**. Adding a terminal wired to **SENSE pin 8** provides working live driving speed in TomTom navigation, confirming this 2010 car supplies a usable speed signal.

### Reverse Camera & SENSE 8-Pin Signals

| Signal | SENSE Pin | Status in This Build |
| --- | ---: | --- |
| CVBS video positive (RCA centre) | 1 | Verified working camera image |
| Video ground / shield (RCA outer shell) | 5 | Verified working camera image |
| Switched +12 V trigger from reverse-light circuit | 7 | Verified automatic switching in Reverse (R) |
| Vehicle speed signal (VSS from Mazda pin 9 / `1I`) | 8 | Verified working live speed display |

The camera is powered at the rear from the reverse-light circuit; the auxiliary wire beside the male RCA carries switched positive forward to `SENSE pin 7` (do not assume Mazda pin 13 carries reverse—Mazda 3 BL service info lists pin 13 as unused). Never apply 12 V to RCA video contacts.

**Hidden menu camera activation (confirmed working):** open the map screen → press physical **Source** and select **AUX** → tap the on-screen **AUX** label → **hold physical MUTE and quickly press music-note, +, −** → enable the reversing camera. See owner reports in the [Mazda Forum thread](https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18) and the full [Reverse Camera guide](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/reverse-camera/).

### GPS Antenna (Hirose GT5) Observations

The rear `GPS` port was identified as **Hirose GT5** with a visible centre pin. An aftermarket Android GPS antenna connected via an **SMA-to-Hirose GT5 adapter** under the plastic dash cover showed 4 active satellites beside an apartment building (`36, 36, 32, 35`) and 7 active satellites in an open area (`31, 37, 32, 36, 31, 23, 23`, plus 1 unused at `28`). GPS-derived time initially displayed one hour off (manual time-zone adjustment is noted in the [official owner's manual](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf); automatic DST is unverified). Occasional map position jumps remain under investigation; EPT calibration is not documented for retrofits. Satellite reception does not establish antenna voltage, impedance, or gain specs.

### Optional AUX Input (8-Pin AV IN vs. Front 3.5 mm)

The NVA-SD8110 has a **3.5 mm AUX input on the front panel**. The legacy Mazda 3 BL 16-pin centre-console AUX plug does not fit the rear 8-pin **AV IN** socket. The diagram-derived (and **untested**) rear AUX pinout is: left audio → `AV IN pin 5`, right audio → `AV IN pin 1`, audio ground → `AV IN pin 6` (pins 2/7 video unused; pins 3/4/8 empty).

## Safety & Known Limits

- Disconnect the battery negative terminal before wiring, preserve factory fuse protection, verify every cavity physically (never rely on wire colour), and check for shorts before applying power.
- Demonstrated on **one 2010 Mazda 3 BL without Bose**; Bose systems (Mazda pin 10 unused here), other model years, and regional variants (e.g., `NVA-SD8110EU`) require independent verification.
- Steering wheel **MUTE** button did not respond; right-side controls unverified; upper dash display loses radio station readout (CAN 15/17 unconnected); occasional GPS jumps remain unexplained; rear AV IN AUX is untested.
- External reference photos (MazdaSpeed diagram, Reddit photos, eBay photo) come from public sources for non-commercial technical reference only and remain attributed below.

## Architecture, Build & GitHub Pages

All published static files live under `docs/` (`docs/index.html`, `docs/pinout/`, `docs/reverse-camera/`, `docs/gps-antenna/`, `docs/retrofit-guide/`, `docs/assets/`, `docs/images/`, `docs/sitemap.xml`, `docs/robots.txt`, `docs/llms.txt`, and `docs/.nojekyll`). They are generated from `src/wiring-data.js`, `src/connector-svg.js`, `src/app.js`, and `src/three-viewer.js` and committed so GitHub Pages publishes directly from the `/docs` folder on `main` with zero backend and zero external runtime requests.

```bash
npm ci
npm run build      # bundles 3D viewer + progressive app.js + generates all static HTML, sitemap, robots.txt, llms.txt into docs/
npm run build:og   # regenerates docs/assets/og-preview.png (1200x630)
npm test           # runs Playwright interactive, mobile, 3D, no-JS, and SEO regression tests against docs/
```

## Sources and Attribution

- [Sanyo adapter wiring discussion on MazdaSpeed](https://www.mazdaspeed.pl/forum/viewtopic.php?t=178801): source of the saved connector diagram image (cross-checked against Mazda 3 BL service info).
- [Mazda 3 BL service information: audio unit construction/operation](https://charm.li/Mazda/Mazda3%2002%2F2009%20-%2007%2F2011%20%28d997-1a-22c_ver20%29/esicont/srvc/html/id092000101600.html): Mazda 24-pin functions and letter codes (`1A`–`1X`).
- [Official TomTom/Mazda NVA-SD8110 owner's manual (PDF)](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf): kit contents, GPS time adjustment, and EPT overview.
- [Mazda Forum NVA-SD8110 camera menu reports](https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18): hidden camera activation sequence, confirmed on this unit.
- [Mazda 3 BL OEM-to-Sanyo comparison images on Reddit](https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/) by u/keszocaj: visual comparison photos only.
- [Mazda 3 BL OEM radio rear image on eBay](https://www.ebay.com/itm/183302325692): depicts `BBM466ARXB` (visual layout comparison only).
- [Elektroda bench-power discussion](https://www.elektroda.pl/rtvforum/topic3022359.html): bench-test reference only (joining red/yellow is **not** used in-vehicle).

## License

Original source code, build scripts, schematic SVG/3D connector visualisations, and original technical documentation are licensed under the [MIT License](LICENSE). Locally hosted font files under `docs/assets/fonts/` remain under their respective SIL Open Font Licenses, and external reference images under `docs/images/` remain attributed to their original public sources above.

The diagrams and adapted explanatory text were developed with AI assistance from these references and the owner's installation notes. Always verify against your actual vehicle before reuse.
