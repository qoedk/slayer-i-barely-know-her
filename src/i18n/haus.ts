import { campaign } from '../data/expansion'

export const mother = [
  {
    id: 'HAUS-01',
    caption:
      "Welcome to the Haus of Tutorials, darling. I'm Mother. You bring the ambition, I'll bring the emergency timber.",
  },
  { id: 'HAUS-02', caption: 'Six villagers and one royal bed. I can see the appeal, but build a house.' },
  { id: 'HAUS-03', caption: 'A lumberyard, love. Every grand entrance starts with somebody hauling planks.' },
  {
    id: 'HAUS-04',
    caption: 'Time for your Banner ceremony. Chin up. The crown slips when you look at the bill.',
  },
  { id: 'HAUS-05', caption: "See that little house? Give her a second storey. She's earned a better view." },
  {
    id: 'HAUS-06',
    caption: 'Off to the library. Reading is fundamental, and so is getting more grain in that basket.',
  },
  { id: 'HAUS-07', caption: 'Build the barracks near home. Nobody wants a long commute in chain mail.' },
  {
    id: 'HAUS-08',
    caption: 'Three shieldmaidens, please. One for each flank and one to tell me what happened.',
  },
  {
    id: 'HAUS-09',
    caption: 'Put a tower where it can watch the approach. Gossip is an early warning system.',
  },
  { id: 'HAUS-10', caption: "Hilda's coming over. Keep your girls under the tower and let her come to you." },
  {
    id: 'HAUS-11',
    caption: 'Your turn to visit. Send the squad together, and call them home before you run out of squad.',
  },
  {
    id: 'HAUS-12',
    caption:
      "Look at you, founding a second settlement. I taught you to build a house. You're building an empire.",
  },
  {
    id: 'HAUS-13',
    caption: "Darling, take a look around. All that coastline, and we're staring at one goat.",
  },
  { id: 'HAUS-14', caption: "Gather the girls. Give them two errands in a row. That's delegation, baby." },
  {
    id: 'HAUS-15',
    caption: 'Your Great Hall is taking applications. We need somebody who can start yesterday.',
  },
  { id: 'HAUS-16', caption: 'Grain for the table, ore for the treasury. Mother likes a balanced breakfast.' },
  {
    id: 'HAUS-17',
    caption: "Open the market. Let's see what twenty sacks of grain will fetch in this economy.",
  },
  {
    id: 'HAUS-18',
    caption: 'Save your progress, darling. I refuse to lose this much work to a cat on a keyboard.',
  },
  { id: 'HAUS-19', caption: "Send a scout. I'd like to know who's coming before I set the table." },
  {
    id: 'HAUS-20',
    caption: 'Archers behind the shields, cavalry round the side. Nobody upstages the front row.',
  },
  {
    id: 'HAUS-21',
    caption: 'Build a wall. Leave a gate. We made that mistake once and the band is still outside.',
  },
  {
    id: 'HAUS-22',
    caption:
      "That tower's had a rough night. Send somebody up there with a little timber and a lot of discretion.",
  },
  { id: 'HAUS-23', caption: "Hilda says she's closed to visitors. Bring the ram." },
  { id: 'HAUS-24', caption: 'Take the hall, darling. Stay long enough to get your name on the deed.' },
  {
    id: 'HAUS-25',
    caption: 'Three of your finest to the watchpost. Stand together and look like you own it.',
  },
  { id: 'HAUS-26', caption: 'Put a shrine on that stone. Even a miracle needs a steady income.' },
  { id: 'HAUS-27', caption: 'Pick a royal power. Read the small print, darling. This marriage is for life.' },
  {
    id: 'HAUS-28',
    caption: 'Hire a wizard. I want someone on the payroll who can actually deliver a spark.',
  },
  { id: 'HAUS-29', caption: 'Build a harbour and order a transport. Mother is taking this show on tour.' },
  { id: 'HAUS-30', caption: 'All aboard! Count the passengers again when you land. We have standards.' },
  {
    id: 'HAUS-31',
    caption: 'From a handful of villagers to the age of Legend. Look at the empire you built, darling.',
  },
  {
    id: 'HAUS-32',
    caption:
      "Darling, you've got twelve unemployed villagers. Are we running a kingdom or a wellness retreat?",
  },
  { id: 'HAUS-33', caption: "We've run out of beds. Unless you're sharing yours, build another house." },
  {
    id: 'HAUS-34',
    caption: "Stuck, sweetheart? Try the little shortcut on my card. I'll show you where to start.",
  },
  { id: 'HAUS-35', caption: 'Look at you! I can practically hear the other queens updating their plans.' },
  { id: 'HAUS-36', caption: 'Class dismissed. Go make somebody very nervous about their borders.' },
]
export const chapters = [
  { id: 2, title: 'Mother Knows Best', detail: 'Camera, villagers, trade, upgrades and saving' },
  { id: 3, title: 'Protect Your Assets', detail: 'Scouts, mixed armies, repairs and conquest' },
  { id: 4, title: 'From Haus to Empire', detail: 'Shrines, magic, sea travel and Legend' },
  { id: 1, title: 'The original tour', detail: 'Twelve lessons from timber to expansion' },
] as const
export const tuition = {
  host: 'Mother',
  camera: [
    'Survey your realm',
    'Pan with WASD or Space-drag. Zoom with + or −. Click the minimap to travel, then press Home to return.',
  ],
  queue: [
    'Two orders, one group',
    'Drag a box around two or more villagers or use Select all. Right-click open ground, then hold Shift and right-click another spot.',
  ],
  worker: [
    'Grow the village',
    'Select the Great Hall and train a villager. Idle finds workers without jobs. Check Population for spare beds.',
  ],
  income: [
    'Feed the economy',
    'Pick one villager and click Grain. Pick another and click Ore. Ore deliveries earn gold and stone. Keep both working.',
  ],
  trade: [
    'Work the market',
    'Click Gold, find Trade in Realm and sell 20 Grain for 10 gold. Buying back costs 10 gold for just 12. Close the War table.',
  ],
  save: [
    'A safety net',
    'Press P → Save. Choose a slot, then return to P → Load game and load that save. Continue also restores the latest unfinished match.',
  ],
  scout: [
    'Lift the fog',
    'Train a Fjord pony scout at the Great Hall. Select the rider and click Auto-scout. Follow the new ground on the map.',
  ],
  mixed: [
    'Cover your flanks',
    'Recruit an Archer at the existing Archery range and Cavalry at the Barracks. Shields screen archers. Send cavalry round to reach enemy archers.',
  ],
  walls: [
    'Leave a way through',
    'Select a villager. War table → Realm → Wall. Click start and end on clear land. Choose Gate and click a wall section twice. Keep the road open.',
  ],
  repair: [
    'Patch the tower',
    'Mother sets up practice damage if the tower survived intact. Keep a villager idle. Select the tower and click Repair. Rebuild if destroyed.',
  ],
  siege: [
    'Break a siege',
    'Build → Army → Siege workshop. Train a Siege ram. It breaks buildings, so send guards to protect it.',
  ],
  capture: [
    'Claim Frostholm',
    `Train reinforcements. Select your army and March on Frostholm. Raze every building and hold the hall door for ${campaign.hold} seconds. Reinforce until victory.`,
  ],
  post: [
    'Claim a Ley Stone',
    'Select the squad. Press M and right-click a watchpost. Keep at least three troops there for six seconds to claim it.',
  ],
  shrine: [
    'Let Aether flow',
    'Click Aether → Raise shrine at your captured post. Each held shrine earns one Aether per second. Keep control of the post.',
  ],
  power: [
    'Choose a Royal path',
    'Open Paths via Aether. Pick one first-row power permanently, then click it again to cast. Wait for Aether if needed. Upgrade the Great Hall for another choice.',
  ],
  wizard: [
    'A little magic',
    'Build → Magic & study → Mage hall. Train a Rune Wizard with 10 Aether. Keep the wizard behind guards to hit clustered enemies.',
  ],
  port: [
    'Launch a transport',
    'Build → Resources → Harbour. Place on the Shore. Select it and order a Transport. Wait for launch.',
  ],
  crossing: [
    'Across the water',
    'Select a villager and right-click your transport. Once aboard, select the ship and right-click a different shore to land.',
  ],
  legend: [
    'Reach Legend',
    'Your court started at Crown with a Storehouse and Archery range. Press C and advance to Legend. Close the Court and finish the ceremony.',
  ],
  pan: 'Pan',
  zoom: 'Zoom',
  map: 'Minimap',
  group: 'Select all',
  market: 'Open trade',
  paths: 'Open Paths',
  defences: 'Wall plans',
  idle: 'Find idle',
  hall: 'Great Hall',
  rider: 'Select scout',
  reinforce:
    'Your squad is small. Train more Shieldmaidens and Archers before marching. Keep the ram behind the guards.',
  needCavalry: 'The Archer is ready. Train Cavalry at the Barracks for 15 gold and 20 grain.',
  needArcher: 'Cavalry is ready. Select the Archery range and train an Archer.',
  gate: 'In Realm choose Gate. Click one wall section twice. Leave another wall section standing.',
  boat: 'Select transport',
  land: 'Now select the transport and right-click a beach to land your passenger.',

  saved: 'Now use P → Load game to reopen your named save.',
  graduate: 'Use P to save this realm or return to the main menu for another chapter.',
  victory: 'Frostholm is yours. You held the hall and won the match.',
  working: 'Work remaining',
  seconds: 's',
  wait: 'Let the builder finish. If work stops, select the site and send builders.',
  placeHint: 'Click where the building turns green. Try clear, explored ground. Escape cancels placement.',
  next: 'Next lesson',
  done: 'Done',
  skip: 'Skip',
  replay: 'Replay',
  finish: 'Keep playing',
  invite: 'Invite Hilda',
  squad: 'Select squad',
  crew: 'Pick a villager',
  court: 'Open Royal Court',
  select: 'Select',
  plan: 'Place',
  building: 'Under construction',
  complete: 'Class dismissed',
  end: 'Train villagers at your new hall. Add farms and mines, push on to Crown and Legend, then take Frostholm. Save with P. Choose raids in the Royal Court.',
  skipped: 'Lessons skipped',
  gather: [
    'Pay the bills',
    'Select a villager, then click Timber in the bottom bar. Leave them gathering. Send others for Grain and Ore.',
  ],
  house: [
    'Room for the girls',
    'Select a villager. Press B → Village → House. Click clear meadow ground and let the builder finish.',
  ],
  yard: [
    'Keep the timber coming',
    'Build → Resources → Lumberjack yard. Place it near trees to shorten the trip with each load.',
  ],
  banner: [
    'Advance to Banner',
    'Press C. Choose Advance to Banner with a finished House and Lumberjack yard. Close the Court and let the ceremony finish.',
  ],
  upgrade: [
    'Upgrade your house',
    'Open the Reading Room with U and choose House II. All your houses gain extra housing.',
  ],
  study: [
    'Read the realm',
    'Build → Magic & study → Royal Library. Select it when finished, choose Villager in Research and wait for +4 per load.',
  ],
  barracks: [
    'Set up the barracks',
    'Build → Army → Barracks. Choose East fields during placement if the meadow is full.',
  ],
  guards: [
    'Form a squad',
    'Select the Barracks. Click Shieldmaiden three times. Wait for the recruits, then drag a box around them.',
  ],
  tower: [
    'Watch the approach',
    'Build → Defences → Defence tower. Place it in the East fields on the approach to your hall. It fires automatically.',
  ],
  raid: [
    'Hold the hall',
    'Select your squad and right-click near the tower. Invite Hilda when ready for one Easy raid. Hold until the raiders leave.',
  ],
  sortie: [
    'March and return',
    'Select your squad. Choose March on Frostholm. Watch them move, then choose Recall. Replace lost troops at the Barracks.',
  ],
  expand: [
    'Found a second settlement',
    'Send a villager towards new resources. Use Build → Village → Secondary hall on explored land in the East fields. Let construction finish.',
  ],
  returning: 'Now press Recall in the army orders. Select the squad again if needed.',
  waiting: 'Hilda is gathering her troops. Keep your squad near the tower.',
  incoming: 'The raid is underway. Use Defend hall in your squad orders. Keep the Great Hall standing.',
}
