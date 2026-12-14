# Replacing the art

Drop an image in this folder under the same name as a file in `art/` and the game uses it instead
of the drawn pixel art. Anything you don't replace keeps the drawn art, so you can swap one
character, one tile or everything.

    art/portraits/kael-happy.svg   ->   art-overrides/portraits/kael-happy.png

- Formats: PNG, WebP, JPEG, GIF or SVG. Use PNG or WebP with a transparent background for
  portraits and sprites.
- Names are not case-sensitive. Only the folder and the name before the extension matter.
- `npm run dev` picks new files up on reload. `npm run release` embeds them in `Oathbound.html`.
  Large images make that file bigger, so keep sprites around 512 px and portraits around 600 px.
- The sprite browser (title screen, Sprites) shows every replacement in place.

Use the matching file in `art/` as the reference image for your generator (img2img, or as a pose
and framing guide). Matching its framing is what makes a replacement fit. Run `npm run export-art`
to refresh `art/` after adding characters.

## portraits/

`<id>-<mood>`. The moods are `neutral`, `happy`, `angry`, `sad`, `surprised` and `talking`. If a
mood is missing the game uses `<id>-neutral`, then `<id>`, so one `kael.png` covers every mood.

Framing: a head-and-shoulders bust, 5:6 (for example 500×600), centred, cropped at mid-chest.
Replaced portraits don't blink or lip-sync.

## models/  (battle sprites)

`<id>-<pose>`. The poses are `idle`, `walk`, `talk`, the class attack (`slash`, `thrust`, `chop`,
`shoot`, `cast` or `breath`), `hit`, `dodge`, `die`, `victory`, `wounded`, `sit`, `rest`,
`healed` and `levelup`. If a pose is missing the game uses `<id>-idle`, so one image per
character is enough to start.

Framing: a 160×170 canvas (about 16:17, for example 480×510) with a transparent background. The
character faces **right**, feet on the bottom edge, horizontally centred, and is about two thirds
of the canvas tall. Mounted units fill more of the width. The game mirrors the image for units
facing left. Each image is one still frame: the drawn art's frame-by-frame animation is not used,
but the hit shake and fading still apply.

Dragon form: `<id>-dragon-<pose>` for one character's dragon, otherwise
`dragon-<element>-<pose>` (`fire`, `water`, `earth`, `wind`, `light`, `dark`) for every dragon of
that element. The missing-pose rule falls back to `-idle` here too.

Class variants: a companion who looks different after changing class has a second set named
`<id>-<class>`, in `portraits/` and `models/` alike. There is one: `mira-healer`, Mira without her
hood once she has left her order (`portraits/mira-healer-happy`, `models/mira-healer-idle`).
Anything missing from that set falls back to the usual `mira` files, then to the drawn art.

### Ids

- Companions: `kael lyra brann seren mira tomas rei pip sable osric ilse nerys garrow kestrel
  aurelie vesper`
- Named enemies: `gorran varn morwen malrec hesk druss sarne kyre brakk veska ulmar`, plus the green allies: `corvin`
  (the Imperial general, a knight), `eagle` (his Imperial Regulars: soldier, archer and cavalier poses) and `saltguard` (the Saltmere
  guards; use `soldier` as the pose reference)
- Generic enemies, by class: `soldier knight fighter brigand myrmidon archer cavalier skyknight
  wyvern thief mage manakete`

## tiles/

`<terrain>`, square and seamless at the edges (for example 256×256): `plains road forest hills
mountain water desert wall fort bridge throne house building ruins chest door gate doorway
gateway`. States have their own names: `house-visited`, `house-burned`, `chest-open`. For
variety, `<terrain>-1` to `<terrain>-4` are used on different tiles before falling back to
`<terrain>`. A replaced water tile no longer draws the shoreline against land.

## world-map

`world-map`, 16:9 (1280×720 or larger). It replaces the painted land, towns, title and compass.
The travel route, flags and place names are still drawn on top at fixed points on a 1280×720
grid, so paint the places there:

| Place | x | y |
| --- | --- | --- |
| Ashfield | 238 | 560 |
| Ironvale Bridge | 506 | 452 |
| Whispering Wood | 700 | 318 |
| Highmoor | 868 | 168 |
| Caer Valen | 1040 | 338 |
| Saltmere (from chapter 6) | 1100 | 478 |
| The Drowned Archive (side chapter only) | 1128 | 572 |
| Deepforge (from chapter 7) | 992 | 190 |
| Solenne (from chapter 8) | 830 | 596 |
| Galewatch (from chapter 9) | 470 | 150 |
| Harrow Ford (from chapter 10) | 400 | 292 |
| Emberhold (from chapter 11) | 860 | 430 |
| Ashmark (from chapter 12) | 975 | 392 |

`art/world-map.svg` shows the roads the route follows.

## Not replaceable yet

The Dark Dragon (three tiles by three) is drawn art only. Weapon icons are small vector symbols
in `src/components/art.tsx`.
