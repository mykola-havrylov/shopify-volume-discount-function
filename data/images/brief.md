# Image brief

20 product images: one per variant (10 teas, 50 g and 100 g). `prompts.json` holds the same data and is the source of truth.

## Output

| Kind    | Size (px) | Ratio | Weight           |
| ------- | --------- | ----- | ---------------- |
| Product | 1600x2000 | 4:5   | 200 KB to 600 KB |

- JPEG, file name exactly as given in each heading, saved to `data/images/`.
- Never stretch: resize and centre-crop to the exact size, with the pouch and the heap of tea fully inside the frame.
- No text, letters, numbers, logos, labels, brand marks or watermarks on any image. Product names, descriptions and alt texts below are reference only.

## Product images

- Background: seamless warm off-white studio background (#F2EEE7), no visible horizon; the objects rest on the same surface.
- Light: soft natural daylight from the left, a gentle soft shadow falling to the right.
- Objects: one plain matte paper stand-up pouch, front turned slightly to the left, top folded and sealed, and a small heap of the loose tea on the surface in front of it to the left.
- Framing: portrait 4:5 (1600x2000 px), centered; the 50 g pouch fills about 45% of the frame height, the 100 g pouch about 60%.
- Mood: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour.
- Always: no text, logos, labels, stickers, hands, people, cups, teapots, spoons, plants or other objects.

### Pouch colours

| Tea type  | Pouch                |
| --------- | -------------------- |
| Green tea | a muted sage green   |
| Black tea | a deep charcoal grey |
| Oolong    | a warm terracotta    |
| Herbal    | a soft cream white   |

### Keeping variants consistent

Generate the 50 g image of a tea from its full prompt. For the 100 g image, apply the edit prompt to the 50 g image (`base_file`), so colour, angle, light, background and the heap of tea stay identical and only the pouch size changes. If editing is not possible, use the full prompt and compare the two images side by side.

## Images

### Sencha Morning, Weight: 50 g (`sencha-morning-50g.jpg`)

- Size: 1600x2000
- SKU: MV-SEN-050
- Alt text: Sencha Morning loose-leaf green tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of dark green, glossy, needle-like rolled sencha leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A bright, grassy Japanese steamed green tea with a clean, gently sweet finish. Brew at 75 °C for 1 minute. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Sencha Morning, Weight: 100 g (`sencha-morning-100g.jpg`)

- Size: 1600x2000
- SKU: MV-SEN-100
- Alt text: Sencha Morning loose-leaf green tea, 100 g pouch
- Base image: `sencha-morning-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of dark green, glossy, needle-like rolled sencha leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A bright, grassy Japanese steamed green tea with a clean, gently sweet finish. Brew at 75 °C for 1 minute. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Jasmine Pearls, Weight: 50 g (`jasmine-pearls-50g.jpg`)

- Size: 1600x2000
- SKU: MV-JAS-050
- Alt text: Jasmine Pearls loose-leaf green tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small hand-rolled pale silvery-green tea pearls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Hand-rolled green tea pearls scented with fresh jasmine blossoms. The pearls unfurl in the cup. Brew at 80 °C for 2 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Jasmine Pearls, Weight: 100 g (`jasmine-pearls-100g.jpg`)

- Size: 1600x2000
- SKU: MV-JAS-100
- Alt text: Jasmine Pearls loose-leaf green tea, 100 g pouch
- Base image: `jasmine-pearls-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small hand-rolled pale silvery-green tea pearls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Hand-rolled green tea pearls scented with fresh jasmine blossoms. The pearls unfurl in the cup. Brew at 80 °C for 2 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Gunpowder Green, Weight: 50 g (`gunpowder-green-50g.jpg`)

- Size: 1600x2000
- SKU: MV-GUN-050
- Alt text: Gunpowder Green loose-leaf green tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small tightly rolled grey-green gunpowder tea pellets on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Tightly rolled green tea pellets with a full, slightly smoky taste. Brew at 80 °C for 2 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Gunpowder Green, Weight: 100 g (`gunpowder-green-100g.jpg`)

- Size: 1600x2000
- SKU: MV-GUN-100
- Alt text: Gunpowder Green loose-leaf green tea, 100 g pouch
- Base image: `gunpowder-green-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small tightly rolled grey-green gunpowder tea pellets on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a muted sage green matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Tightly rolled green tea pellets with a full, slightly smoky taste. Brew at 80 °C for 2 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Assam Breakfast, Weight: 50 g (`assam-breakfast-50g.jpg`)

- Size: 1600x2000
- SKU: MV-ASM-050
- Alt text: Assam Breakfast loose-leaf black tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small dark brown-black broken black tea leaves with a few golden tips on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A strong, malty Assam black tea that takes milk well. Brew at 95 °C for 4 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Assam Breakfast, Weight: 100 g (`assam-breakfast-100g.jpg`)

- Size: 1600x2000
- SKU: MV-ASM-100
- Alt text: Assam Breakfast loose-leaf black tea, 100 g pouch
- Base image: `assam-breakfast-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of small dark brown-black broken black tea leaves with a few golden tips on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A strong, malty Assam black tea that takes milk well. Brew at 95 °C for 4 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Earl Grey Blue Flower, Weight: 50 g (`earl-grey-blue-flower-50g.jpg`)

- Size: 1600x2000
- SKU: MV-EGB-050
- Alt text: Earl Grey Blue Flower loose-leaf black tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of black loose-leaf tea mixed with dried bright blue cornflower petals on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Black tea with bergamot oil and dried cornflower petals. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Earl Grey Blue Flower, Weight: 100 g (`earl-grey-blue-flower-100g.jpg`)

- Size: 1600x2000
- SKU: MV-EGB-100
- Alt text: Earl Grey Blue Flower loose-leaf black tea, 100 g pouch
- Base image: `earl-grey-blue-flower-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of black loose-leaf tea mixed with dried bright blue cornflower petals on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Black tea with bergamot oil and dried cornflower petals. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Smoked Lapsang, Weight: 50 g (`smoked-lapsang-50g.jpg`)

- Size: 1600x2000
- SKU: MV-LAP-050
- Alt text: Smoked Lapsang loose-leaf black tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of long twisted dark black-brown tea leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Black tea dried over pinewood smoke, bold and campfire-like. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Smoked Lapsang, Weight: 100 g (`smoked-lapsang-100g.jpg`)

- Size: 1600x2000
- SKU: MV-LAP-100
- Alt text: Smoked Lapsang loose-leaf black tea, 100 g pouch
- Base image: `smoked-lapsang-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of long twisted dark black-brown tea leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a deep charcoal grey matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Black tea dried over pinewood smoke, bold and campfire-like. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Milk Oolong, Weight: 50 g (`milk-oolong-50g.jpg`)

- Size: 1600x2000
- SKU: MV-MLK-050
- Alt text: Milk Oolong loose-leaf oolong tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of tightly rolled jade-green oolong tea balls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a warm terracotta matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A lightly oxidised Taiwanese oolong with a creamy, buttery texture. Brew at 90 °C for 3 minutes; it gives several infusions. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Milk Oolong, Weight: 100 g (`milk-oolong-100g.jpg`)

- Size: 1600x2000
- SKU: MV-MLK-100
- Alt text: Milk Oolong loose-leaf oolong tea, 100 g pouch
- Base image: `milk-oolong-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of tightly rolled jade-green oolong tea balls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a warm terracotta matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A lightly oxidised Taiwanese oolong with a creamy, buttery texture. Brew at 90 °C for 3 minutes; it gives several infusions. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Roasted Tieguanyin, Weight: 50 g (`roasted-tieguanyin-50g.jpg`)

- Size: 1600x2000
- SKU: MV-TGY-050
- Alt text: Roasted Tieguanyin loose-leaf oolong tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of tightly rolled dark brown roasted oolong tea balls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a warm terracotta matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A charcoal-roasted oolong with notes of toasted grain and dried fruit. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Roasted Tieguanyin, Weight: 100 g (`roasted-tieguanyin-100g.jpg`)

- Size: 1600x2000
- SKU: MV-TGY-100
- Alt text: Roasted Tieguanyin loose-leaf oolong tea, 100 g pouch
- Base image: `roasted-tieguanyin-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of tightly rolled dark brown roasted oolong tea balls on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a warm terracotta matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: A charcoal-roasted oolong with notes of toasted grain and dried fruit. Brew at 95 °C for 3 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Chamomile Meadow, Weight: 50 g (`chamomile-meadow-50g.jpg`)

- Size: 1600x2000
- SKU: MV-CHM-050
- Alt text: Chamomile Meadow loose-leaf herbal tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of whole dried golden-yellow chamomile flower heads on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a soft cream white matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Whole chamomile flowers for a soft, honeyed, caffeine-free infusion. Brew at 100 °C for 5 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Chamomile Meadow, Weight: 100 g (`chamomile-meadow-100g.jpg`)

- Size: 1600x2000
- SKU: MV-CHM-100
- Alt text: Chamomile Meadow loose-leaf herbal tea, 100 g pouch
- Base image: `chamomile-meadow-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of whole dried golden-yellow chamomile flower heads on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a soft cream white matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Whole chamomile flowers for a soft, honeyed, caffeine-free infusion. Brew at 100 °C for 5 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Peppermint Leaf, Weight: 50 g (`peppermint-leaf-50g.jpg`)

- Size: 1600x2000
- SKU: MV-PEP-050
- Alt text: Peppermint Leaf loose-leaf herbal tea, 50 g pouch

Prompt:

> Product photo of one small plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of crumbled dried dark green peppermint leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 45% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a soft cream white matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Cut peppermint leaves for a cool, fresh, caffeine-free infusion. Brew at 100 °C for 5 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

### Peppermint Leaf, Weight: 100 g (`peppermint-leaf-100g.jpg`)

- Size: 1600x2000
- SKU: MV-PEP-100
- Alt text: Peppermint Leaf loose-leaf herbal tea, 100 g pouch
- Base image: `peppermint-leaf-50g.jpg` (use the edit prompt)

Prompt:

> Product photo of one larger plain matte paper stand-up pouch of loose-leaf tea, standing upright, front turned slightly to the left, top folded and sealed, with a small heap of crumbled dried dark green peppermint leaves on the surface just in front of it to the left. Seamless warm off-white studio background (#F2EEE7) with no visible horizon; the objects rest on the same off-white surface. Soft natural daylight from the left, a gentle soft shadow falling to the right. Portrait 4:5 composition (1600x2000 px), centered, the pouch filling about 60% of the frame height, the whole pouch and the heap inside the frame with even margins. Pouch colour: a soft cream white matte paper, completely plain. Style: clean, minimal, editorial tea-shop catalog photograph, realistic matte paper texture and leaf detail, natural colour. Mood reference only, never to be written on the image: Cut peppermint leaves for a cool, fresh, caffeine-free infusion. Brew at 100 °C for 5 minutes. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.

Edit prompt:

> Edit the previous image of this product. Keep the pouch colour, paper texture, camera angle, light, shadow, background and the heap of tea exactly the same. Change only the pouch size: make the pouch about 1.3 times taller and slightly wider, as a larger 100 g pouch, filling about 60% of the frame height, still fully inside the frame with even margins. No text, no letters, no numbers, no logos, no brand marks, no labels, no stickers, no watermarks, no hands, no people, no cups, no teapots, no spoons, no plants, no other objects.
