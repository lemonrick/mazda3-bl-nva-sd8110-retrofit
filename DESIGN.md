# Wiring guide design

This page is a field reference for someone checking a Mazda 3 BL to NVA-SD8110 adapter. Pin numbers, the two connector ends, and the verification note must remain easier to find than decoration.

## Visual system

| Role | Value |
| --- | --- |
| Deep navigation surface | `#142d36` |
| Reading surface | `#ffffff` |
| Page ground | `#edf2f1` |
| Primary text | `#172e37` |
| Active route accent | `#e47a42` |
| Confirmed state | `#246e58` |

- **Headings:** locally hosted Barlow Condensed, 600/700. The narrow industrial letterforms fit connector and route labels without making the body copy dense.
- **Body and controls:** locally hosted IBM Plex Sans, 400/600.
- **Layout:** a dark masthead and source-photo stage lead into a light wiring workspace. A dark sidebar separates the wire list from the selected connection and its two connector views.
- **Interaction:** mode and orientation controls are grouped, with spacing before the model. The 2D pin map opens by default; 3D is the optional button on the right and can be dragged, zoomed, and clicked.
- **Truth:** 3D geometry is schematic. Contact numbering and wiring descriptions come from the existing diagram and installation notes, not inferred dimensions.
- **Accessibility:** visible focus, readable contrast, full keyboard access through the wire list and 2D map, responsive layouts, and reduced-motion support.

The old page is preserved byte-for-byte as `index-legacy.html`. The current page uses local CSS, fonts, and a bundled Three.js module; no runtime CDN is required.
