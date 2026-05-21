DIAGRAM 1 — CRNN Architecture (Letters A–Z)
Canvas: #0D0D14 background, 1400×900px
Flow direction: Left → Right, connected by gradient arrows
Layer Blocks (each block: 180×56px, 12px radius)
Block style: Layer name in Space Mono bold top, output shape in DM Sans below, param count right-aligned in active color
image_input     #1E40AF  Neural Blue     (None, 28, 28, 1)      0
conv1a          #1E40AF  Neural Blue     (None, 28, 28, 32)     320
bn1a            #0D9488  Reshape Teal    (None, 28, 28, 32)     128
conv1b          #1E40AF  Neural Blue     (None, 28, 28, 32)     9,248
pool1           #1C1C2E  Dark            (None, 14, 14, 32)     0
drop1           #374151  Gray            (None, 14, 14, 32)     0
─── BLOCK SEPARATOR LABEL: "Block 1 — 28×28" in Chrome Muted ───
conv2a          #1E40AF  Neural Blue     (None, 14, 14, 64)     18,496
bn2a            #0D9488  Reshape Teal    (None, 14, 14, 64)     256
conv2b          #1E40AF  Neural Blue     (None, 14, 14, 64)     36,928
pool2           #1C1C2E  Dark            (None, 7, 7, 64)       0
drop2           #374151  Gray            (None, 7, 7, 64)       0
─── BLOCK SEPARATOR LABEL: "Block 2 — 14×14" in Chrome Muted ───
conv3           #1E40AF  Neural Blue     (None, 7, 7, 128)      73,856
bn3             #0D9488  Reshape Teal    (None, 7, 7, 128)      512
pool3           #1C1C2E  Dark            (None, 3, 3, 128)      0
drop3           #374151  Gray            (None, 3, 3, 128)      0
─── BLOCK SEPARATOR LABEL: "Block 3 — 7×7" in Chrome Muted ───
reshape_to_seq  #0D9488  Reshape Teal    (None, 9, 128)         0
─── TRANSITION LABEL: "CNN → Sequence" arrow, dashed Teal ───
bilstm1         #7C3AED  Violet          (None, 9, 256)         263,168
bilstm2         #7C3AED  Violet          (None, 9, 128)         164,352
gap             #4F46E5  Indigo          (None, 128)            0
─── TRANSITION LABEL: "Sequence → Classification" ───
fc1             #D97706  Accuracy Amber  (None, 256)            33,024
bn_fc           #0D9488  Reshape Teal    (None, 256)            1,024
drop_fc         #374151  Gray            (None, 256)            0
output          #F59E0B  Confidence Gold (None, 26)             6,682
Connecting arrows: 2px gradient lines — color transitions from source block color to destination block color. Dashed line between drop3 → reshape_to_seq to signal the CNN-to-RNN boundary. Label this boundary: "Spatial → Temporal" in Signal Cyan #06B6D4.
Group annotations (bracket style on top):

conv1a → drop1 → bracket labeled "CNN Block 1" Neural Blue
conv2a → drop2 → bracket labeled "CNN Block 2" Neural Blue
conv3 → drop3 → bracket labeled "CNN Block 3" Neural Blue
bilstm1 → gap → bracket labeled "Recurrent Sequence" Violet #7C3AED
fc1 → output → bracket labeled "Classification Head" Confidence Gold

Total params badge: bottom-right corner pill — "602,994 params" in Confidence Gold on Obsidian Panel

DIAGRAM 2 — CNN Architecture (Digits 0–9)
Canvas: #0A0A0A background, 1400×820px
Flow direction: Top → Bottom, vertical stack
input_layer            #1E40AF  Neural Blue     (None, 28, 28, 1)    0
conv2d                 #1E40AF  Neural Blue     (None, 28, 28, 32)   320
batch_normalization    #0D9488  Reshape Teal    (None, 28, 28, 32)   128
conv2d_1               #1E40AF  Neural Blue     (None, 28, 28, 32)   9,248
max_pooling2d          #1C1C2E  Dark            (None, 14, 14, 32)   0
dropout                #374151  Gray            (None, 14, 14, 32)   0
─── LABEL: "Block 1 — 28×28 → 14×14" ───
conv2d_2               #1E40AF  Neural Blue     (None, 14, 14, 64)   18,496
batch_normalization_1  #0D9488  Reshape Teal    (None, 14, 14, 64)   256
conv2d_3               #1E40AF  Neural Blue     (None, 14, 14, 64)   36,928
max_pooling2d_1        #1C1C2E  Dark            (None, 7, 7, 64)     0
dropout_1              #374151  Gray            (None, 7, 7, 64)     0
─── LABEL: "Block 2 — 14×14 → 7×7" ───
conv2d_4               #1E40AF  Neural Blue     (None, 7, 7, 128)    73,856
batch_normalization_2  #0D9488  Reshape Teal    (None, 7, 7, 128)    512
max_pooling2d_2        #1C1C2E  Dark            (None, 3, 3, 128)    0
dropout_2              #374151  Gray            (None, 3, 3, 128)    0
─── LABEL: "Block 3 — 7×7 → 3×3" ───
flatten                #EC4899  Rose            (None, 1152)         0
─── TRANSITION LABEL: "Spatial → Flat Vector" ───
dense                  #D97706  Accuracy Amber  (None, 512)          590,336
batch_normalization_3  #0D9488  Reshape Teal    (None, 512)          2,048
dropout_3              #374151  Gray            (None, 512)          0
dense_1                #F59E0B  Confidence Gold (None, 10)           5,130
Feature map visualizer: To the right of each Conv block, show a small 4×4 grid of squares representing the feature map shrinking: 28→14→7→3. Fill with Neural Blue at decreasing opacity. Label: "Feature Maps" in Chrome Muted.
Total params badge: "737,022 params" in Confidence Gold pill, bottom-right.

Prediction Animations
Animation 1 — Result Reveal
Trigger       : Recognise button click
Step 1  0ms   : Canvas dims to 40% opacity
Step 2  100ms : Spinner appears center-right panel
               Spinner ring: 3px, Signal Cyan, 0.7s loop
Step 3  400ms : Spinner fades out
Step 4  420ms : Predicted character scales from 0→1.08→1.0
               Duration 280ms, ease-out-back
               Color: active palette (Gold or Cyan)
Step 5  500ms : Confidence % counts up from 0 to final value
               Duration 600ms, ease-out
               Color transitions: Crimson→Amber→Gold based on value
Step 6  600ms : Top-5 bars stagger-fill left to right
               Each bar: 80ms delay between bars, ease 0.4s
               Bar 1 active color, bars 2–5 Chrome Muted
Step 7  900ms : Model badge fades in (Neural Blue or Signal Cyan)
               Subtle glow pulse once, 300ms
Step 8 1100ms : Canvas returns to full opacity
Animation 2 — Mode Switch (Digit ↔ Letter)
Trigger       : Toggle pill click
Duration      : 300ms full UI
Step 1   0ms  : Pill slides to new tab (spring ease)
Step 2  50ms  : Border color of canvas panel cross-fades
Step 3  100ms : Brush slider accent cross-fades
Step 4  150ms : Button gradient cross-fades
Step 5  200ms : Model badge swaps CNN ↔ CRNN with flip-Y 180°
Step 6  300ms : All colors settled, new palette active
Animation 3 — Confidence Bar Fill
Trigger       : New prediction received
Each bar      : Width animates 0% → final%, 400ms ease-in-out
Stagger       : 80ms between each of 5 bars
Bar glow      : Top bar gets 6px colored box-shadow in active color
Low conf bar  : If <50%, bar color shifts to Error Crimson during fill
Animation 4 — History Chip Appear
Trigger       : Each new prediction
Effect        : New chip slides in from right
Duration      : 200ms, ease-out
Older chips   : Shift left 200ms simultaneously
Chip color    : Confidence Gold (digit) or Signal Cyan (letter)
Overflow      : Chips beyond 10 fade out left at 200ms
Animation 5 — Low Confidence Warning
Trigger       : Confidence < 60%
Effect        : Prediction card border pulses Error Crimson
               2px → 4px → 2px, 400ms, 2 times
               Small label appears: "Low confidence — try redrawing"
               Label color: Error Crimson, DM Sans 12px, fade-in 200ms

Typography
Layer names   : Space Mono 13px bold, Chalk White
Shape values  : DM Sans 12px, Signal Cyan
Param counts  : Space Mono 11px, Confidence Gold (>10k) Chrome Muted (0)
Labels        : DM Sans 11px uppercase, Chrome Muted
Annotations   : DM Sans 13px, active palette color