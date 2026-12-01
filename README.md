# Mazda 3 BL radio retrofit: Sanyo/TomTom NVA-SD8110

**Fitting a factory Sanyo/TomTom navigation unit to a Mazda 3 BL without Bose?** Use the interactive pin maps to trace each connection from the Mazda plug to the head unit. Check power, speakers, steering-wheel controls, the reversing camera, and the vehicle-speed signal before wiring your adapter.

**[Open the interactive wiring diagram](https://lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit/)**

## What was installed

The car originally had a **BDA666ARXB** radio. It was later fitted with an aftermarket Android head unit, whose adapter harness became a donor for this retrofit. The NVA-SD8110 was bought with its **original POWER/SENSE connectors and approximately 15 cm of cut wiring**. I reused the vehicle-side connector and selected wires from the Android adapter. All joins are in removable adapters; **the original vehicle harness was not cut or modified**. Some donor adapters were identified from photos, Google Lens, and online references, including adapters marketed for other vehicles. Similar appearance or fit alone does not establish pin compatibility.

In this car, **FM radio and audio, the reversing camera, the left steering wheel volume, station, and mode buttons, GPS navigation, and the vehicle speed input work**. The steering wheel MUTE button did not respond; whether this NVA-SD8110 supports that button in this Mazda 3 BL is unknown. I enabled the camera in the head unit's hidden menu. An aftermarket GPS antenna from the former Android unit is connected through an SMA-to-Hirose GT5 adapter. GPS position occasionally jumps on the map even after the speed input was connected. These observations are from one car and one head unit, not a compatibility guarantee for other trims or model years.

The locally saved [original-style radio](images/mazda3-bl-original-radio-reddit.jpg), [Sanyo/TomTom front](images/mazda3-bl-nva-sd8110-reddit.webp), and [navigation unit rear ports](images/sanyo-tomtom-rear-ports-reddit.jpg) are example images linked in [u/keszocaj's Mazda 3 BL post on Reddit](https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/). A separate [OEM radio rear photo](images/mazda3-bl-oem-rear-ebay.webp) comes from [this eBay listing](https://www.ebay.com/itm/183302325692), which identifies that example as **BBM466ARXB**. That differs from this project's original **BDA666ARXB**, so the photo is only a visual comparison. None of these photos documents the actual pin assignment or my own installation.

The NVA-SD8110 GPS port on this unit was identified as **Hirose GT5**, with a visible centre pin. My Android antenna is now connected through an SMA-to-GT5 adapter and receives satellites. The original TomTom/Mazda kit included a GPS aerial and SD card, according to its [owner's manual](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf). Satellite reception confirms a working connection on this unit; it does not establish the antenna's supply voltage, impedance, gain, or long-term electrical compatibility. Check connector mating and antenna specifications on other installations.

## Features

- 18 selectable connections covering camera video/trigger, power, speakers, steering controls, and the speed input.
- Schematic connector-face and wire-side views, 180° rotation, 2× zoom, and clickable pins.
- Reverse-trigger illustration and a simple red/black RCA pigtail view.
- A single-page pin table, original source diagram, connector orientation help, and camera menu sequence.
- 2D pin maps open by default for Mazda 24-pin, POWER 20-pin, and SENSE 8-pin. A Three.js model is available from the button to the right.
- A static page that runs from `index.html` or on GitHub Pages. The built Three.js code is stored locally in `assets/`; visitors do not need a CDN.

The 3D connector shapes are **schematic**, based on the existing pin diagrams. They are not measured CAD models of the plastic connectors. Use the 2D map and the source diagram to verify physical orientation and pin numbers before wiring.

## Using the diagram

1. Select **Power**, **Speakers**, **Steering wheel**, **Rear camera**, or **Navigation speed**.
2. Select a connection. The highlighted contact and route show the source and destination pins.
3. Switch between **Contacts** and **Wire side**. Rotate 180° if the key on your physical connector points down. The wire-side view mirrors the mating face.
4. Check the connector face, key, and pin numbers on your own parts. A wire colour, seller description, or other-brand adapter label does not establish a pin number.
5. Open **All connections in one table** for the complete pin list. The page shows a reference; it does not test a connection.

## Parts used and parts still needed

| Item | This installation |
| --- | --- |
| Head unit | NVA-SD8110, purchased with its original connectors and about 15 cm of wiring remaining |
| Vehicle-side plug | Donor Mazda plug and wires from the former Android head unit adapter |
| POWER and SENSE | Original, cut pigtails supplied with the purchased unit |
| Camera | Separately powered switchable AHD/CVBS camera, operated in CVBS mode, with RCA video cable and a separate reverse trigger |
| RCA at head unit | Yellow female RCA pigtail; this installation uses its red wire for video and black for shield |
| FM/AM antenna | Separate antenna connection to the RADIO port; reception works outdoors |
| GPS | Android-radio antenna connected through an SMA-to-Hirose GT5 adapter; satellite reception confirmed |
| SD card | Installed; navigation works |

**Connector availability:** this build used the original NVA-SD8110 pigtails that came with my used unit. It does not establish that replacement POWER/SENSE connectors, full harnesses, or every adapter shown online are commercially available or interchangeable.

## Wiring overview

The table reflects the existing interactive diagram. **Mazda** refers to the 24-pin vehicle-side connector; **POWER** is the 20-pin NVA-SD8110 harness connector. Mazda letter codes come from the Mazda 3 BL service description. Always check which side of a connector you are viewing.

| Function | Mazda pin | Mazda code | POWER pin |
| --- | ---: | --- | ---: |
| Constant battery B+ | 2 | 1B | 1 |
| Switched ACC | 18 | 1R | 8 |
| Power ground | 23 | 1W | 11 |
| Illumination positive | 5 | 1E | 10 |
| Steering control 1 | 14 | 1N | 19 |
| Steering control 2 | 16 | 1P | 18 |
| Front-left speaker + | 1 | 1A | 3 |
| Front-left speaker − | 3 | 1C | 4 |
| Front-right speaker + | 4 | 1D | 13 |
| Front-right speaker − | 6 | 1F | 14 |
| Rear-left speaker + | 19 | 1S | 5 |
| Rear-left speaker − | 21 | 1U | 6 |
| Rear-right speaker + | 22 | 1V | 15 |
| Rear-right speaker − | 24 | 1X | 16 |

The source diagram appears to mislabel **Mazda pin 24**; the Mazda 3 BL service information identifies it as rear-right speaker negative. Keep all speaker negative wires separate from chassis/power ground. Mazda CAN pins 15 and 17 are not the two steering-control connections in this diagram; because the NVA-SD8110 leaves those CAN lines unconnected and uses its own display, the car's upper-right dashboard display no longer shows the radio station. The Android donor plug originally had no wire at **Mazda pin 9** (`1I`). I added a connection from that vehicle-side pin to **SENSE pin 8**. The navigation now displays current driving speed, confirming that this car supplies a usable speed signal. The reused terminal at Mazda pin 9 is not yet securely retained and needs repair or replacement.

### Camera and reverse signal

| Signal | SENSE pin | Status in this build |
| --- | ---: | --- |
| RCA centre, CVBS video | 1 | Working camera image |
| RCA outer shell, video ground/shield | 5 | Working camera image |
| Switched positive from reverse-light circuit | 7 | Automatic switching when reverse is selected |

The camera receives power at the rear from the reverse-light circuit. The existing RCA cable has an **auxiliary wire alongside the male RCA** at the head-unit end. In this build that wire carries the same switched positive supply forward to SENSE pin 7. After enabling the camera in the hidden menu, selecting R switches the display to the working CVBS camera. Neither of the two RCA video conductors is a 12 V power lead. This installation uses the yellow female RCA's **red wire for video and black wire for shield**. Anyone building another adapter must identify their own pigtail contacts. The white mode loop on this camera remains intact; its meaning is not a cross-brand standard.

To enable the camera on this unit: display the map, select AUX with the physical Source button, tap the on-screen AUX label, then **hold the physical MUTE button and press music-note, +, − in quick succession**. Enable the camera in the hidden menu. I used this sequence successfully. Other owners describe it in the [Mazda Forum thread](https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18).

### GPS and speed input observed on this car

The aftermarket antenna sits under the plastic cover above the radio. Before installing the SD card, the unit began showing GPS-derived time after the antenna was connected, but the clock was one hour off. The [owner's manual](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf) says GPS time synchronisation may still require an hour adjustment for the time zone. Automatic daylight-saving switching on this particular unit has not been verified.

The GPS status screen showed four active satellites beside an apartment building, with displayed signal values **36, 36, 32, 35**. In an open area it showed seven active satellites (**31, 37, 32, 36, 31, 23, 23**) and one unused satellite (**28**). These are values displayed by the head unit; their units and the antenna's electrical specifications have not been established. Position still occasionally jumps. The [owner's manual](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf) describes EPT as estimating position when GPS reception is lost, but does not document a user calibration procedure for this retrofit. It does not establish that EPT caused the jumps.

The next checks are to secure the Mazda pin 9 terminal, test the antenna on top of the dashboard under the windscreen, compare reception in the same locations, and make a longer drive with the speed input connected. The original Mazda antenna is a comparison option; its benefit here is unmeasured.

### Optional AUX

The interactive page also shows an AV IN plan for a centre-console AUX socket: left audio to pin 5, right audio to pin 1, and audio ground to pin 6. This optional branch is **diagram derived and untested in my retrofit**. The older Mazda 16-pin AUX plug does not fit the NVA-SD8110's 8-pin AV IN socket.

## Safety and verification

Incorrect wiring can cause short circuits and damage the head unit or other vehicle electronics. Disconnect the battery negative terminal before making joins; preserve the vehicle's fuse protection. Identify each cut wire by its **actual connector pin**, compare the mating face, key, and pin numbers with the source image, and check for shorts before powering a newly built adapter. Do not use wire colour or a connector's apparent fit as proof of a pinout. Have an auto electrician check any wire you cannot identify. Secure the vehicle before any reverse-gear check.

The page separates **source-derived pin mappings**, the **owner-observed installation**, and **optional connections not yet tried**. It does not make undocumented electrical values or connector-availability claims.

## Known limits

- One model-year 2010 Mazda 3 BL without Bose has been demonstrated; other trims and vehicle years need their own pin verification.
- Left steering wheel volume, station, and mode buttons work. The steering wheel MUTE button did not respond; support for it on this retrofit has not been established. Right-side controls were not established as a supported function and are not diagnosed here.
- The upper-right dashboard display no longer shows radio station information because the original radio sent it over CAN (`15` and `17`), which the NVA-SD8110 does not connect.
- The original Android donor connector lacked Mazda pin 9 (`1I`); a terminal was added for the speed signal to `SENSE` pin 8. Its mechanical retention still needs repair.
- GPS and the SD card work, but occasional position jumps remain unexplained. Antenna electrical specifications and any EPT calibration requirements remain unverified.
- Centre-console AUX is a proposed branch, not part of the confirmed installation.
- The saved MazdaSpeed diagram, Reddit photos, and eBay photo are third-party images. Their redistribution permission has not been confirmed. Resolve image rights before publishing the copied images. Choose a licence for the original code/text before calling the repository open source.

## Screenshots

The [interactive diagram](index.html) is the primary visual. The page shows [original-style Mazda 3 BL](images/mazda3-bl-original-radio-reddit.jpg) and [Sanyo/TomTom navigation](images/mazda3-bl-nva-sd8110-reddit.webp) front photos immediately. An expandable section shows the [OEM radio rear](images/mazda3-bl-oem-rear-ebay.webp) and [navigation rear ports](images/sanyo-tomtom-rear-ports-reddit.jpg). The three Reddit images are linked in [u/keszocaj's post](https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/); the OEM rear image comes from [this eBay listing](https://www.ebay.com/itm/183302325692). Desktop and mobile screenshots of this interactive page can be added to `images/` later.

## GitHub Pages

The published folder is self-contained: `index.html`, `assets/base.css`, `assets/site.css`, `assets/three-viewer.js`, the locally hosted fonts in `assets/fonts/`, and the images in `images/`. It needs no backend or runtime package installation. The Three.js module is bundled into `assets/three-viewer.js` and committed to the repository, so the page has no external library request. To rebuild after changing the 3D source, run `npm ci` and `npm run build`; run `npm test` for browser checks (the tests use Google Chrome in WSL). The GitHub Pages address for `mazda3-bl-nva-sd8110-retrofit` is linked above. Check the image redistribution permissions before publishing the copied images.

## Sources and attribution

- [Sanyo adapter wiring discussion on MazdaSpeed](https://www.mazdaspeed.pl/forum/viewtopic.php?t=178801): I saved the diagram image from this thread. The forum has been intermittently unavailable, and I could not reopen the original post after saving the image. The car-side wiring is checked separately against Mazda 3 BL information here.
- [Mazda 3 BL OEM-to-Sanyo comparison images on Reddit](https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/), posted by u/keszocaj: external visual reference only; no wiring assignments are taken from the photographs. Original photographers are unconfirmed.
- [Mazda 3 BL OEM radio rear image in an eBay listing](https://www.ebay.com/itm/183302325692): listing identifies the pictured example as BBM466ARXB, not this project's BDA666ARXB; used only to show a similar rear layout.
- [Mazda 3 BL service information: audio unit construction/operation](https://charm.li/Mazda/Mazda3%2002%2F2009%20-%2007%2F2011%20%28d997-1a-22c_ver20%29/esicont/srvc/html/id092000101600.html): Mazda 24-pin functions and letter codes used for comparison.
- [Official TomTom/Mazda NVA-SD8110 owner's manual](https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf): kit contents and operating reference.
- [Mazda Forum camera menu reports](https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18): hidden menu sequence, subsequently confirmed on this unit.
- [Elektroda bench-power discussion](https://www.elektroda.pl/rtvforum/topic3022359.html): a bench-test discussion; its red/yellow wire joining is **not** the vehicle wiring map used here.

The diagrams and adapted explanatory text in `index.html` were developed with AI assistance from these and the owner's installation notes. Source information should be checked against the actual vehicle before reuse.
