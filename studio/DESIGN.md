# Aroma System — design decisions

This is a sales concept, not a finished or commissioned site. The three interiors and fragrance imagery are editorial studies, not projects installed by Aroma System. The product film is a 3D interpretation, not a manufacturer CAD asset or a product photo.

## References and application

- [Apple: AirPods Pro](https://www.apple.com/airpods-pro/) pairs close-ups with clear reasons to look. Here a product study goes from the enclosure to the cartridge to the outlet; all essential facts also appear as text. No custom wheel handling and no sound autoplay.
- [LOEWE Home Scents](https://www.loewe.com/eur/en/women/home/home-scents) and [Diptyque's diffuser guide](https://www.diptyqueparis.com/en_us/c/guide-diffusers-home-fragrances.html) separate sensory expression from practical choices. Large material and interior studies set the tone; the product selector concerns capacity, installation and the scale of the space.
- [AromaTech for Business](https://aromatechscent.com/pages/b2b-landing) asks about the customer's space and its size. The prototype goes one step further: region, room, model and selected fragrance are carried to a readable manager brief; nothing is sent.
- [Baymard's testing on product scale](https://baymard.com/research-articles/in-scale-product-images) and [annotations](https://baymard.com/research-articles/product-images-descriptive-text) argue against making people guess what they're looking at. Dimensions and capacity are stated beside the relevant shot; the schematic is marked as a schematic, not an engineering calculation.
- [W3C: Animation from interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions) motivates a static path. The product film starts only on request, and the scent trail respects reduced-motion preferences. No effect is needed to choose a model, read the facts or preview the request.

## Review checklist

1. Read the opening hero, switch to Hotel, and confirm the corresponding image changes before choosing equipment.
2. Open the product's cabinet animation, then select the model from the plan view.
3. Enter 120 m² and a 4 m ceiling: the total is 480 m³, even though the area is below 150 m². Actual sizing still needs a specialist.
4. Choose a fragrance, change region and open the request. The preview must match all choices.
5. Check on a narrow phone layout, without horizontal scrolling and without depending on animation.

## Atmosphere pass

The [Gucci Flora campaign](https://www.gucci.com/si/en_gb/st/stories/article/beauty-Flora-PierreetGilles-shoppable) and the [smoke imagery collected by Pinterest](https://guide.pinterest.com/design/cloud-of-smoke/) informed visual density and the use of translucent background layers. The [linked fog pin](https://www.pinterest.com/pin/139400550960717421/) is reference only; the rendered backgrounds are original editorial mockups, not downloaded campaign art. The six composition names come from the [Aroma System diffusion catalog](https://aroma-system.com/shop/katalog-aromatov/diffuzionnye-aromaty). For example, the waterfall under «Лазурные мечты» is an illustrative association, not a quoted ingredient or a promise about scent notes.

The trail has a separate transparent foreground canvas; its leading contour passes through the visible title while the large billows stay behind it. The layering is informed by the [Codrops typography and masking experiments](https://tympanus.net/codrops/2024/01/10/experimental-on-scroll-text-animations-with-svg-clip-path/). The effect never intercepts clicks. Main section labels use normal sentence case, rather than a tracked uppercase eyebrow.

### Second fragrance art pass
Original ImageGen editorial photographs, retained as full-bleed WebP scenes plus independent 456×304 filmstrip crops. Art direction: split vanilla pods and seeds on golden limestone; rain-dark morello fruit on the tree; pearl silk in directional window light; bright serrated Camellia sinensis leaves against a soft garden; a natural curtain of waterfall water, without oversized foreground drops. The existing pine scene is unchanged.

Water rolls down the waterfall scene as a transient, untinted optical lens sampling the photograph beneath it, not opaque CSS droplets. For the aroma trail, origins are measured on individual letters of the active fragrance. Curved streams emerge from those letters and head in different directions beyond the scene's edges; separately rendered layers pass behind and in front of the word. The reveal lasts under five seconds, is replayable, and has a static reduced-motion state.

### V2: a space before a product
The unchanged hero image now leads to a clearly marked example, not a fictional client case. A first-party generated architectural view shows one large hotel space; entrance, desk and lounge each explain a separate brief consideration. The original prompt sought a real-scale stone hotel lobby with distinct functional areas, late diagonal natural light and plausible architectural detail rather than a gadget shot. The illustration is stored as `lobby-scale.webp`.

The catalog and the panel that plays the letter-origin trail are now the same scene. The compact filmstrip and arrow controls edit that scene, not a duplicate chapter. The device film is an optional section of the project form. The last chapter is intentionally not an image repeat: it shows only the request and remains a dry-run, without submission, contact data or payments.

The project selection is a preliminary catalogue check. Unknown dimensions do not auto-pick a model. A known mismatch cannot be passed into the request, and the request never promises cartridge volume. At 120 m² × 4 m a BTX can be listed only as a candidate; at 2,200 m² × 5 m it lists a specialist calculation and no model.
