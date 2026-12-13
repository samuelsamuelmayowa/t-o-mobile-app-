# App branding

`to-analytics-logo.jpg` is the original supplied logo, identical to `thumb (4).jpg`. Home, Account, and authentication use the full wordmark through `src/BrandLogo.tsx`. The image stays in normal layout flow, centered in a frame up to 288 px wide and explicitly 137 px high. Contain mode preserves its proportions on narrow screens. Explicit height overrides React Native Web's intrinsic source height; aspect ratio alone left an oversized white panel. There are no negative offsets or artwork cropping.

The launcher uses the purple symbol so it remains readable at small sizes:

- `to-analytics-icon-source.png`: built-in ImageGen output.
- `to-analytics-icon.png`: opaque 1024 x 1024 PNG for iOS and the default icon.
- `to-analytics-adaptive-icon.png`: 1024 x 1024 PNG with additional padding for Android icon masks; white background.
- `to-analytics-favicon.png`: 64 x 64 browser icon.

These assets are referenced by `app.json`. The starter Android background and monochrome icon overrides were removed so they cannot replace the branding. Installing a new native build is required to see launcher changes.

## ImageGen prompt

Built-in image tool, with the supplied `thumb (4).jpg` as the edit target:

> Use case: precise-object-edit. Asset type: production mobile app launcher icon. Extract ONLY the purple/magenta ribbon T symbol from the supplied logo, preserve its exact silhouette, folds, gradient colors and proportions. Remove all black wording and lines. Place the unchanged symbol optically centered on an opaque pure white square 1024x1024 canvas. Symbol bounding box approximately 520x480 pixels, centered both horizontally and vertically, generous equal whitespace for Android adaptive circle masks. No text, no extra graphics, no rounded corners, no border, no shadow, no redesign. Output the single final square PNG icon asset.

The generated output was resized to the required delivery sizes; the Android version adds a 128 px inset around a 768 px copy.
