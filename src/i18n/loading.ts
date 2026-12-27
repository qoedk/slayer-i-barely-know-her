import type { houses } from '../data/dynasty'

export const generalHeadlines = [
  'Let’s Get Slaying!',
  'Slay Her, Player!',
  'You’ve Come to Slay.',
  'Go On, Be a Problem.',
  'Crown Yourself, Bitch.',
  'Make It Everybody’s Problem.',
  'Go Forth and Be Fabulous.',
  'Fuck Around and Conquer.',
  'Give Her Hell, Gorgeous.',
  'May the Pettiest Queen Win.',
]

export const messageFrom = (label: string) => 'A message from ' + label
type Trio = [string, string, string]
export const courtHeadlines: Record<(typeof houses)[number]['id'], { home: Trio; rival: Trio }> = {
  fjord: {
    home: ['Get Your Axe Together.', 'Raid Like Nobody’s Watching.', 'Longships Out, Tits Up!'],
    rival: ['You Look Easy to Pillage.', 'We’ve Seen Bigger Dinghies.', 'Hope You Can Swim, Pet.'],
  },
  horizon: {
    home: ['Walk Like You Own Egypt.', 'Time to Get Pharaoh-cious.', 'Make History Worship You.'],
    rival: [
      'We’ve Already Measured Your Coffin.',
      'You’ll Make a Lovely Mummy.',
      'Even the Sphinx Is Laughing.',
    ],
  },
  japan: {
    home: ['Serve Grace. Draw Steel.', 'Let the Petals Hit the Floor.', 'Make Her Regret That Bow.'],
    rival: ['Your Defeat Will Be Exquisite.', 'Bless Your Little Blade.', 'Our Decoys Have More Presence.'],
  },
  mexicana: {
    home: ['Let the Cat Out, Bitch.', 'Claws Out, Crown On.', 'Give Her Something to Sacrifice.'],
    rival: ['The Jaguars Haven’t Eaten Yet.', 'Run. They Like That.', 'You Smell Like an Offering.'],
  },
  china: {
    home: ['Make It a Dynasty.', 'Unleash Your Inner Dragon.', 'Issue a Royal Fuck You.'],
    rival: [
      'Your Reign Has Been Declined.',
      'We’ve Reviewed Your Little Application.',
      'Your Audience Has Been Cancelled.',
    ],
  },
  india: {
    home: ['Sari Today. Sorry Never.', 'Bring the Bling and the Sting.', 'Make a Grand Entrance.'],
    rival: [
      'You Wore That to a Coronation?',
      'Even Our Elephants Tiptoe Around You.',
      'We’ve Had Longer Weddings Than Your Reign.',
    ],
  },
  france: {
    home: ['En Garde, Gorgeous!', 'Serve Looks. Take Heads.', 'Let Them Eat Defeat.'],
    rival: [
      'Quelle Catastrophe. You’re Here.',
      'Your Seamstress Must Hate You.',
      'We’ve Guillotined Better.',
    ],
  },
  atlantis: {
    home: ['Make Waves, Babe.', 'Get Wet. Get Even.', 'Release the Kraken, Karen.'],
    rival: ['You’re Out of Your Depth.', 'Bubbles Suit You.', 'Take a Deep Breath. Your Last.'],
  },
  greece: {
    home: ['Go Full Goddess.', 'Put the Ass in Parnassus.', 'Give Them a Greek Tragedy.'],
    rival: ['The Gods Are Betting Against You.', 'We’ve Seen Better Busts.', 'You’re the Tragedy, Darling.'],
  },
  persia: {
    home: [
      'Give Her a Shah-Stopping Performance.',
      'Dazzle. Dominate. Repeat.',
      'Polish Your Crown and Your Claws.',
    ],
    rival: [
      'Is That Cubic Zirconia?',
      'Even Our Fountains Have Better Jewellery.',
      'You Couldn’t Afford Our Curtains.',
    ],
  },
  woodland: {
    home: ['Take That Bitch to the Woodshed.', 'Stir the Pot, Darling.', 'Show Her Who Runs This House.'],
    rival: [
      'You’re Barking Up the Wrong Tree.',
      'We’ve Saved You a Stump.',
      'Your Family Tree Needs Pruning.',
    ],
  },
  arctic: {
    home: ['Stay Frosty, Bitch.', 'Give Her the Cold Shoulder.', 'Put That Reign on Ice.'],
    rival: ['You’re Looking a Little Blue.', 'We Give You One Winter.', 'Did You Bring a Coat?'],
  },
  rus: {
    home: ['Go Big or Go Tsar.', 'Bring the Fur and the Fury.', 'Paint the Ballroom Red.'],
    rival: [
      'That’s Your Winter Collection?',
      'We’ve Had Colder Receptions.',
      'You’re Not on the Guest List.',
    ],
  },
  morocco: {
    home: ['Spill the Tea. Take the Town.', 'Drive a Hard Bargain.', 'Make Her Pay Full Price.'],
    rival: ['That’s Your Best Offer?', 'We’ve Seen Better Knockoffs.', 'Your Crown’s Worth Two Cushions.'],
  },
  amazons: {
    home: ['Deliver That Ass-Kicking.', 'Same-Day Domination.', 'Flex on Her, Babe.'],
    rival: [
      'Your Defeat Is Out for Delivery.',
      'You’re Smaller Than Advertised.',
      'No Returns. No Survivors.',
    ],
  },
  andes: {
    home: ['Take the High Ground, Honey.', 'Climb High. Play Dirty.', 'Peak Bitch Behaviour.'],
    rival: ['You Look Winded Already.', 'Still on the First Step?', 'It’s All Downhill From Here.'],
  },
  mali: {
    home: ['Make It Reign.', 'Know Your Worth. Double It.', 'Go for Gold, Gorgeous.'],
    rival: [
      'Your Crown Just Turned Green.',
      'We Found You in the Bargain Bin.',
      'You Couldn’t Afford This War.',
    ],
  },
  fae: {
    home: ['Go Absolutely Fae-ral.', 'Bloom, Bitch, Bloom!', 'Spread Your Seeds of Chaos.'],
    rival: ['You’ll Make Excellent Compost.', 'Who Invited the Weed?', 'We’ve Already Dug Your Bed.'],
  },
  pelagia: {
    home: ['Glow Up and Throw Down.', 'Give Her Jelly. Give Her Hell.', 'Rise Above That Bitch.'],
    rival: ['You’re Looking a Little Dim.', 'We Can See Right Through You.', 'All That Nerve. No Backbone.'],
  },
  axiom: {
    home: ['Initiate Bitch Mode.', 'Boot Up. Shut Her Down.', 'Execute Slay.exe'],
    rival: [
      'Whore-Oh-Whore Error, Skills Not Found.',
      'Have You Tried Being Better?',
      'Your Free Trial Has Expired.',
    ],
  },
}
