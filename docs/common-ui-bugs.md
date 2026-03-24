### 1. Keyboard & Input Dynamics
The virtual keyboard is the most common cause of layout breakage on mobile devices.
* **Active Field Obscuration:** The keyboard covers the input field the user is currently typing in.
* **CTA Obscuration:** The keyboard covers the primary "Submit," "Next," or "Save" button, preventing the user from advancing the flow.
* **Sticky Footer Detachment:** Bottom navigation bars or sticky footers floating mid-screen when the keyboard appears instead of hiding or staying anchored to the keyboard.
* **Dismissal Ghosting:** A blank block of whitespace remaining at the bottom of the screen after the keyboard is dismissed.
* **Scroll-Locking:** The UI failing to become scrollable when the keyboard takes up half the screen.

### 2. Spatial Layout & Boundaries
These checks ensure the app respects the physical and system constraints of the device.
* **Z-Index Collisions:** Floating Action Buttons (FABs) or sticky headers overlapping text, inputs, or other buttons.
* **Bounding Box Intersections:** Two sibling elements (like a label and a value) bleeding into each other's coordinate space.
* **Viewport Clipping:** UI elements (like carousels or long text strings) extending past the horizontal or vertical edges of the screen without a scroll indicator.
* **Safe Area Violations:** Content rendering underneath the top system status bar, the device's camera notch/dynamic island, or the bottom gesture navigation bar.
* **Modal/Bottom Sheet Cutoff:** Dialog boxes that are taller than the screen real estate and do not have internal scrolling, trapping the user.

### 3. Typography & Text Rendering
Code might say a string is rendered, but the VLM needs to verify *how* it is rendered.
* **Unintended Truncation:** Text abruptly cut off (with or without an ellipsis) because the container is too rigid.
* **Vertical Clipping (Descender Cutoff):** The bottoms of lowercase letters like 'g', 'p', 'q', or 'y' being sliced off by a tight bounding box.
* **System Font Scaling Breakage:** The UI shattering, overlapping, or becoming unusable when the device's system font size is set to 150% or 200% for accessibility.
* **Contrast Failures:** Text blending into the background (e.g., light grey text on a white background), failing WCAG visibility standards.
* **Orphaned Words:** A single word wrapping to a new line inside a button, creating asymmetrical and awkward padding.

### 4. State & Visibility Anomalies
Validating that the UI reacts visually to changes in state.
* **Indistinguishable Disabled States:** Buttons that are functionally disabled in the code but visually look fully opaque, active, and clickable.
* **Error State Layout Shifts:** Inline validation text (e.g., "Invalid password") appearing and violently pushing other UI elements down, sometimes off-screen.
* **Rogue Loading Spinners:** Spinners that are off-center, tiny, or remain overlaid on top of fully loaded content.
* **Un-dimmed Backgrounds:** Modals or popups appearing without the background content darkening (scrim), causing severe visual clutter and lack of focus.
* **Broken Empty States:** A completely blank white screen appearing when a list has no items, rather than a helpful graphic or "No data found" message.

### 5. Media & Asset Rendering
Ensuring images and icons respect the layout rules.
* **Aspect Ratio Distortion:** Images that are stretched horizontally or squashed vertically instead of being properly cropped (e.g., `centerCrop` failures).
* **Icon-to-Touch-Target Mismatch:** A visually tiny 16x16 icon sitting inside a massive, invisible 64x64 touch target (or vice versa, where the touch target is too small to tap).
* **Missing Asset Rendering:** Raw image URLs, generic broken image icons, or empty white squares rendering where graphical assets failed to load.
* **Dark Mode Inversion Failures:** Dark grey text or black icons rendering invisibly against a dark mode background, or images with harsh, un-clipped white backgrounds standing out in a dark theme.

### 6. Contextual & Edge Case UI
* **Orientation Transition Failures:** UI elements piling up, overlapping, or disappearing entirely when rotating the device from Portrait to Landscape.
* **Split-Screen Squashing:** The UI compressing into an unreadable mess instead of switching to a scrollable layout when the app window is reduced to half the screen.
* **Toast/Snackbar Obscuration:** In-app notification banners popping up and covering essential navigation (like the bottom tab bar) without pushing the navigation up.

### 7. More issues
- Empty UI state not being handled properly. 
- Non graceful errors
