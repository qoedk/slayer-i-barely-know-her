# A more detailed Ravenfjord

## Phase 1 · Procedural models in Three.js

Keep the inviting isometric view and exaggerate the part that tells the player what each object does. Design at normal zoom first. Keep ownership, team colour, attack timing, footprints, selection and simulation rules intact. No Blender dependency.

### 1.1 · Compare twelve models

Use the same four roles across three playable courts. The Viking range was the sparsest training building in the comparison, with three targets, planks and a banner. It also lets us review the archer with its training site.

| Role and potential confusion | Vikings | Egypt | Higher Jellies |
| --- | --- | --- | --- |
| Catapult versus ram | Open oak frame, iron wheels, horn tips, pivoting crystal cup | Winged outriggers, bronze wheels, sun disc, pivoting stone cup | Slingshot, four hovering feet and intersecting orbital rings |
| Mage versus wizard | Fur collar, split back panels, forked ice staff | River crest, curls of water and looped staff | Cold Front, halo of inverted icicles |
| Range versus barracks | Sloped timber backstop, shooting lanes and arrow barrels | Lotus posts, shaded side aisles and a solar lintel | Shooting Stars, three floating lenses and illuminated firing lines |
| Archer versus guard | Tall canted bow, feathered hood and bound quiver | Shorter recurved bow, red plume and gold grip | High Beam, asymmetric forked lens with a bolt |

Pelagia follows the [workshop brief](THREE_COURTS.md). Its opaque bell and open rings avoid stacking transparent surfaces. The basic mage and archer replace the humanoid rig with a floating bell. The range keeps the court garden. The three courts reuse their existing gameplay registrations, voices and keys. No changes to mounted patrols, other schools or other courts.

Run `node tools/phase11.mjs --match` for current sheets and local match fixtures. A pre-change copy of src at output/p11/before adds the original Viking, Egyptian and Pelagia rows. Columns run from catapult to mage, range and archer. Start with play.png at 720 / 28 pixels per world unit. Review detail, family, reverse, action and their greyscale counterparts. The courts sheet follows registry order. The icons sheet shows the six HUD frames for each role. The action view uses a fixed pose. The match fixtures directly set up thirty troops, a range, levels, construction and a placement preview. They do not prove paid recruitment or a completed campaign.

### 1.2 · Review and refine

Test the pilot with players who have not seen the labels. Ask them to pick out a siege engine, identify each court, find a mage in a mixed formation and select a range to train an archer. Compare mistakes and time to select against the originals. Check small screens, wide zoom, bright sand, dark forest, enemy colours, mirrors and the command portraits. Watch the arm through launch and return. Decide whether to animate wheels and the projectile leaving the cup. Keep effects behind the visible weapon. Repeat on slower hardware before setting a performance budget.

### 1.3 · Prove reuse

Try a second mechanical unit, another school, an infantry rank and a working forge. Share wheel, axle, fabric, binding, shade and target construction where it makes sense. Keep silhouettes, materials and movement specific to their owners. Use the cheapest geometry that preserves the shape at playing zoom. Avoid adding a separate mesh per detail. Flag any rig requiring a new draw call per soldier.

### 1.4 · Establish the production standard

Record a reference scene and baseline per role, including compact geometry, triangle count, calls, frame intervals, loading, texture memory and compressed download size. Compare matched high and low quality production runs with the same camera and visible army. Include the standard march, live battle, sustained play and a dense mixed army. Investigate slower repeated results before extending the work.

## Phase 2 · Buildings and mechanical units

Prioritise rams, siege workshops, forges, magical halls, gatehouses and walls. Follow with trade and civilian buildings. Show function through open space, recessed interiors, load-bearing supports, worn work surfaces and equipment. Test the build ghost, construction, upgrades, completion, damage, capture and expansion where supported. Preserve entrances, road connections and the playable footprint.

## Phase 3 · People and creatures

Review ordinary infantry, specialists, casters, workers, riders and mounts in mixed groups. Establish distinct bows, shields and staffs before small clothing details. Check movement, weapon grips, combat, death, compact rigs and selection. Trial procedural anatomy on a horse before considering any external tool. A queen change requires a separate four-stage comparison and voice review.

## Phase 4 · Court-by-court rollout

Inventory each registered court by role, visual variants, reused parts and exceptions. Work in small batches starting with the simplest shared models. Keep alternate roles, cultural motifs, ages, team marks and ownership distinct. Verify allies, rivals, mirror matches, foreign terrain, outposts, captures and reloads. New courts follow the [civilisation template](CIVILISATION_TEMPLATE.md). Use Pelagia as the reference for a court with a different body shape.

## Phase 5 · Activity and polish

Add production cues, moving mechanisms and restrained ambient activity where they explain game state. Test motion reduction and the cost of animation in crowded views. Prefer baked contact shading, clear edges and colour contrast before adding global lighting passes. Review each age beside its predecessor.

## Phase 6 · Release review

Repeat the [visual checks](DESIGN.md#side-by-side-visual-review) and [workflow](WORKFLOW.md) on the final production build. Check UI atlases, crowded battles, long sessions, saved games, supported hardware and deployment size. Keep before and after evidence. Roll back costly details individually. Blender remains outside the plan unless a separate experiment is requested.

## Phase 1.1 review · 27 December 2026

[Playing zoom](art/phase11/play.png) · [Close](art/phase11/detail.png) · [Greyscale neighbours](art/phase11/family-grey.png) · [Rival rear view](art/phase11/reverse.png) · [Action](art/phase11/action.png) · [HUD frames](art/phase11/icons.png) · [Twenty courts](art/phase11/courts.png)

Rows alternate original and revised for Vikings, Egypt and Pelagia. The neighbours sheet pairs each role with the ram, wizard or solar caster, barracks and guard. The original Viking trolley lacked a throwing mechanism. The first replacement looked too close to the Egyptian engine from above. Wider Egyptian wings and Viking horn tips now separate them. Canted bows show the archer’s job even when the quiver is hidden. An upright attack pose keeps human faces inside their headgear. The old Pelagia mage resembled the wizard. Cold Front now floats below an ice halo.

The 20-court sheet suggests a shared approach is feasible for mechanical joins, bow shapes, equipment and compact geometry. Several of the later catapults still share a rectangular platform and pole. Give them different launching mechanisms before adding decorative trim. Distinct anatomy warrants a separate rig. Check the Jelly archer’s thin lens against busy terrain, especially at strategic zoom. No blind user study has been run.

### Production comparison

Build the original and revised versions into output/p11/original and output/p11/new, then run `node tools/phase11-stress.mjs`. Local Chrome with Metal, High, 1280 × 720, Coast seed 0. Production builds on 979fbd3 before and after the pilot, before the independent queen update. Each scene had a completed range and 300 visible stationary troops, with 210 archers, 60 mages and 30 catapults. After a 2.2 second warm-up we measured 90 frame intervals. Calls and triangles are median frame totals. Times are the 95th percentile in milliseconds.

| Court | Frames/s before → after | p95 ms | Calls | Triangles |
| --- | --- | --- | --- | --- |
| Vikings | 33.1 → 32.3 | 50.0 → 50.1 | 938 → 938 | 3,407,541 → 3,436,765 |
| Egypt | 37.2 → 37.0 | 50.0 → 50.1 | 900 → 900 | 3,020,368 → 3,046,376 |
| Pelagia | 37.0 → 52.9 | 50.0 → 33.3 | 894 → 590 | 2,842,297 → 2,283,825 |

Single samples under variable machine load. The first two results are close enough to warrant repeats. Pelagia saves geometry on its two floating troops despite a more complex Slingshot. The compressed main JS chunk grew by 3.21 kB. The three portrait atlases grew by 27,650 bytes combined. The review sheets stay outside the deployed assets. Further tests should include prolonged battles, motion, slower hardware and WebGL 1. Keep the 300-guard march separate from these mixed formations.

## Individual court releases

Review one court at a time. The side-by-side sheets under [art/ranged](art/ranged/) use the same poses, scale and lighting before and after each redesign. Top row is the original. Bottom row is the replacement. Columns show siege, mage, training ground and archer. The wider greyscale sheet adds the ram, wizard, barracks and guard. Preserve the existing upgrade and special role rules.

For reproducible checks, copy the original src into output/wave/before and build it into output/wave/original. Build the candidate into output/wave/new. Use the same court slug for the portrait update, review and mixed-army comparison. For example, for Japan run

```sh
node tools/petal-icons.mjs japan --ranged
COURT=japan node tools/phase11.mjs --match
COURT=japan node tools/phase11-stress.mjs
```

The benchmark uses the Phase 1.1 fixture with the original 28abd9c build as a fixed reference across the rollout. This captures the combined renderer cost at each release. Compare frame times alongside calls and triangles. Each release has its own changelog entry and public revision.
