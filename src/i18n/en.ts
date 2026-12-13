/** Every user-facing string, in plain British English with no em dashes. */
export const en = {
  title: 'Slayer… I Barely Know Her!',
  tagline: 'Queens, steel and sorcery. Nothing to play yet: this is the skeleton.',
  tick: 'Tick',
  version: 'Version',
} as const;

export type StringKey = keyof typeof en;

export function t(key: StringKey): string {
  return en[key];
}
