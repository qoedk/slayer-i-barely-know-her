export const voiceWarning = { message: 'ElevenLabs recording unavailable', dismiss: 'Dismiss' }
// Royal Library, Battlefield exchanges. Contact and return stay in each court's manuscript.
export const speakers = { player: 'You', rival: 'Rival' }
export const exchanges: Record<string, string> = {
  'WIN-07': 'Her reign was a limited engagement.',
  'WIN-09': 'I expected resistance. I received weather.',
  'VK-B01': 'Open the gates. I’ve brought the weather.',
  'EG-B01': 'My chariots are coming. Do try to look historic.',
  'JP-B01': 'I’m sending the girls round. Count your slippers.',
  'VK-B02': 'Another delivery. This one bites.',
  'EG-B02': 'Clear the avenue. Here comes the rest of the dynasty.',
  'JP-B02': 'Second sitting, darling. This time we’ve brought our own knives.',
  'VK-B03': 'We’re leaving. The hospitality was glacial.',
  'EG-B03': 'Back to the Nile. This view isn’t worth a monument.',
  'JP-B03': 'That was a rehearsal. Burn the reviews.',
  'EG-B04': 'All that marching, just to pose for a frieze.',
  'JP-B04': 'Was that the whole army? I’ve seen longer queues for tea.',
  'VK-B05': 'A lovely open plan. You’re welcome.',
  'EG-B05': 'There. A genuine ruin. Give it a few centuries.',
  'JP-B05': 'I’ve opened up the room. Very airy.',
  'VK-B06': 'New frock. Same draught up the fjord.',
  'EG-B06': 'Another age? I thought it was the lighting.',
  'JP-B06': 'All that silk and you still haven’t learnt to bow.',
  'VK-B07': 'Off my doorstep. You’re letting the summer in.',
  'EG-B07': 'Mind the columns! I’m holding the roof up with my cheekbones.',
  'JP-B07': 'Shoes off! I don’t care if it’s a siege.',
  'EG-B08': 'Leave the crown. The scarabs will see to it.',
  'JP-B08': 'A very deep bow. Finally.',
  'VK-B09': 'Doomed? Pet, I’ve survived my own cooking.',
  'EG-B09': 'Doomed? My embalmer’s been on standby for years.',
  'JP-B09': 'Doomed? Darling, that was the understudy.',
  'VK-B10': 'Aye. And I’ve still got the receipt for your curtains.',
  'EG-B10': 'Of course. You’re looking at next season’s mural.',
  'JP-B10': 'It’s silk, darling. Ask your curtains.',
  'VK-B11': 'Keep the bowl. I drink straight from the barrel.',
  'EG-B11': 'Keep the bowl. I brought the Nile.',
  'JP-B11': 'One bowl’s plenty. You won’t be staying.',
  'VK-B12': 'Then take the draught with you, love.',
  'EG-B12': 'Mind the step. It’s named after you.',
  'JP-B12': 'Lovely exit. Do resist an encore.',
  'VK-B13': 'I’ll build the next one out of your ships.',
  'EG-B13': 'Fine. I needed somewhere to put your tomb.',
  'JP-B13': 'How thoughtful. Now I can see exactly where to aim.',
}

export const scripts: Record<
  string,
  {
    raid: string[]
    retreat: string
    routed: string
    building: string
    age: string
    siege: string
    queenFalls: string
    answers: Record<string, string>
  }
> = {
  fjord: {
    raid: ['VK-B01', 'VK-B02'],
    retreat: 'VK-B03',
    routed: 'WIN-09',
    building: 'VK-B05',
    age: 'VK-B06',
    siege: 'VK-B07',
    queenFalls: 'WIN-07',
    answers: { fjord: 'VK-B09', horizon: 'VK-B10', japan: 'VK-B11', retreat: 'VK-B12', building: 'VK-B13' },
  },
  horizon: {
    raid: ['EG-B01', 'EG-B02'],
    retreat: 'EG-B03',
    routed: 'EG-B04',
    building: 'EG-B05',
    age: 'EG-B06',
    siege: 'EG-B07',
    queenFalls: 'EG-B08',
    answers: { fjord: 'EG-B09', horizon: 'EG-B10', japan: 'EG-B11', retreat: 'EG-B12', building: 'EG-B13' },
  },
  japan: {
    raid: ['JP-B01', 'JP-B02'],
    retreat: 'JP-B03',
    routed: 'JP-B04',
    building: 'JP-B05',
    age: 'JP-B06',
    siege: 'JP-B07',
    queenFalls: 'JP-B08',
    answers: { fjord: 'JP-B09', horizon: 'JP-B10', japan: 'JP-B11', retreat: 'JP-B12', building: 'JP-B13' },
  },
}
