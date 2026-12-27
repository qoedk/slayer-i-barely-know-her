# Creature and vehicle register

[Shipped roster](CREATURES.csv) · [Similar spellings](NAME_REVIEW.csv) · [Score coverage](SCORE_COVERAGE.csv)

Regenerate the sheets with `bun tools/content-audit.ts`. Check them with `bun tools/content-audit.ts --check`. Source locations refer to the current catalogue. The two older court IDs are `fjord` (Vikings) and `horizon` (Egypt). The game selects the court independently of the map.

## Reading the sheets

The five harbour identifiers are interaction slots, so a Fae `goose` is a ladybird. The first 17 courts share a cat, goose, chicken, raven and duck family. Each court has five names, five particular jobs and ten lines of text. Both replies cycle with each click. Clean names replace the name with the species and retain the job and replies. The flock is one character. See [the slot labels](../src/i18n/animals.ts), [the common models](../src/render/animals.ts), [new-court models](../src/render/critters.ts), [duck trail](../src/render/birds.ts), [harbour interaction](../src/render/life.ts) and [input](../src/game.ts).

The named scout's mount appears on hover, in the hall hint and in the crown objective. The scout button retains its local unit title. A regiment, champion, school, mount or air wing is a repeatable unit type. The sheet includes model and descriptive labels for identification even when only the class title appears in the UI. Clean mode affects names on things such as harbour pets, scout hints, ships and buildings. It does not replace every unit name. Fish are stock types. Their appearance in deliveries, prices, hover and catch captions refers to the same catch. Fleet indices in saves are 0 transport, 1 warship and 2 fishing boat. Keep that order when a brief lists the fisher first.

A fuzzy comparison strips an initial “the”, case, accents, punctuation and spaces. It checks all pairs against the roster, queens, rivals and random queen names. Flag exact matches through four characters, one edit through eight and two edits above that. Names sharing only an animal or job can still be heard differently. The checks are a starting point for listening.

- Changed the Fae scout from Dragon Flyby to Pollen Position. The Amazon aircraft keeps Dragonfly-by. The Fae courier Fly By Post is the small harbour dragonfly. India’s Portia Entry and Morocco’s High Socie-Tea now have names distinct from the queens. The Andean reed ferry is Reed Between the Lines. The Moroccan mounted class is Royal Caravan.
- Reconciled the Fae, Pelagia and Axiom fleet with the [three-court brief](THREE_COURTS.md#the-dandy-lions-pelagia-and-axiom). Resolved multiple Net Profit, Ferry Godmother and Trout Pout labels. Checked the Arctic, Greek and Moroccan harbour groups against the hull and flight lists.
- The two pairs left are deliberately repeated fish species. Carp occurs in China and Persia, trout in France and the Andes. Sea bream and bream are also catch labels. No interaction slot shares a name with a queued ship. No manuscript line or voice cue has been edited.

## Other appearances and proposals

| Reference | Court and subject | Status and links to the register |
| --- | --- | --- |
| [Village brief](VIKINGS.md#L97) lines 97–98 | Viking duck family, jewel thief and guest-list goose | Quackstreet Buoys, Brooch Almighty and Gunnar Letmein appear on the dock. The scripted brooch arc and family wake belong to these same pets. |
| [Fleet and fish](../src/render/angling.ts#L51) and [racks](../src/render/shoreline.ts#L71) | Fishing village | Decorative fish, market props and a hook. The live catch uses the court's catch row. The floating hook offers assistance. |
| [Wardrobe companions](../src/render/queen/companions.ts#L373) lines 373–378 | Vikings, Egypt, Japan, Mexicana, India | Decorative frost raven, solar scarab, paired koi, three monarch butterflies and lotus elephant. These are wardrobe effects without hover or dialogue. Keep them separate from the brooch thief, bomber, bream, Jaguar and elephant troops. |
| [Mounted ranks](../src/render/war.ts#L310) and [selection](../src/selection.ts) | All courts | Ordinary horse and cavalry mounts, hippodrome archers, chariots, mounted guards, specialist patrols and Indian elephant. Scouts and patrols use the same national scout model. The bee, hovering jelly and wheeled rig use the fantasy court models. Mounting a unit creates no separate animal command. |
| [Design](DESIGN.md#L252) lines 252–271 and 334–357, [Mexicana](MEXICANA.md#L9) lines 9–17 | Horse counters, dragons, war elephant and Jaguar | The class names in this register refer to the corresponding training and art roles. A creature in a banner, architectural motif or title is decoration. The Jaguar scout remains distinct from the Winged Jaguar champion. |
| [Flight roster](AIR_WINGS.md#L9) lines 9–28 | 20 courts | The 60 aircraft have national names and three roles. Each is trained at its own court’s Airfield. Birds, winged mammals, dragonfly, insect, fish, elephant, dragon and fantasy mounts here are aircraft. [The flight table](../src/data/flight.ts) also assigns the Dandy Lions a jewel weevil, mushroom and seed ferry, the Higher Jellies a comet skate, eclipse ring and twin moon jelly, and the Motherboard a quadrotor, gear press and cargo crane. |
| [Three courts](THREE_COURTS.md#L85) lines 85–119, 158–178 | Pet cast, featured units and proposed special actions | The five slots per court and unit titles are shipped. Extra beats in the brief, such as a wishweevil rescuing the bee, jellylet landing lights or a tug basket, remain proposals. A written beat does not imply a new rig or a second set of voice recordings. |
| [Tutorial](../src/i18n/haus.ts#L53) | Mother and a cat on a keyboard | The cat is a joke in the recorded save lesson. The playable tutorial uses the Viking pet rows. No separate recruit or click target. |

The [campaign manuscripts](../campaigns/README.md) entered the public repository in afeaae9. These entries cover the proposals in those documents. No campaign or related audio is shipped by this change.

| Planning manuscript | Recurring subject | Treatment |
| --- | --- | --- |
| [Bring Your Own Crown](../campaigns/Campaign%20-%20Bring%20Your%20Own%20Crown/README.md#L46), README lines 46, 59, 78 and 85–98, BUILD lines 26, 33, 43 and 48–50, DECISIONS lines 19 and 22 | White messenger pigeon and aviary | Proposed courier, working name **Carrie Correspondence**. Link the cake, keeper, cage and letter to one bird. The other birds are a flock. The marble horse is scenery. |
| [Neighbourhood Takeover](../campaigns/Campaign%20-%20Neighbourhood%20Takeover/README.md#L27), README lines 27–32, 46–48, 62, 88, 99, 172, 187 and 211–235, DECISIONS lines 24–28 and 80–81 | Sari’s elephant column, Shah’s peacock, a moth and horses | Proposed elephant formation linked to India. The peacock, working name **Fan Favourite**, looks at a separate roast. The moth in the trumpet and incidental horses are scenery. The seal is a signet. |
| [Garden Party](GARDEN_PARTY.md#L20), lines 20–24, 33–38, 80, 96, 125 | Elephant escort and siege column | The same Indian elephant formation. Fox Pass is a place. Keep the written cinematic blocking separate from deployed behaviour. |

## Checks still requiring people

Hear the full roster read aloud and ask listeners to distinguish names from orders, recruitment and warning cues. Inspect any new regional-language translations at 1280×720 and larger text. Check the first and second joke with normal and clean names. Record any new queen recording by manuscript ID before a voice release.
