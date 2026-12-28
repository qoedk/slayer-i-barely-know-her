import { factions, factionSlug } from './dynasty'
import { reception } from './stories'

// Keep the invitation list, the receiving line and the attack on the
// rival settlement in agreement when new courts join the main game.
const residents = ['persia', 'india', 'vikings', 'woodland'].map(factionSlug)
export const pageantGuests = factions.filter((id) => !residents.includes(id)).slice(0, reception.queens)
export const panel = ['egypt', 'japan', 'france'].map((name) => factionSlug(name)!)
export const hopefuls = pageantGuests.filter((id) => !panel.includes(id))
