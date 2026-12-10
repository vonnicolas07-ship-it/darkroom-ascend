import type { Pin } from './archive'

const A = '/__l5e/assets-v1/'
export const IMG = {
  vinyl: A + '07cbdce4-fd26-4e2d-8573-77c39231a504/vinyl-crates.jpg',
  sneakers: A + '63bd2602-01de-4986-8050-a561043ea3d0/sneakers.jpg',
  runway: A + '85dd5303-3399-468e-9a7f-4971229a7052/runway.jpg',
  lagos: A + 'dd1d6677-48b5-44d5-870b-e129fcb0f3a2/national-theatre-lagos.jpg',
  barbican: A + '9a8b6e23-a40d-45f8-8ba9-61cd1cb99daa/barbican.jpg',
  library: A + 'b76fd72e-ab46-4dce-9f08-e2a008860d02/library.jpg',
  tokyo: A + '30a3aadf-5767-4386-ad92-ece6e66ff7fe/tokyo-alley.jpg',
  reel: A + '292ad717-ebe0-4df5-8218-401797622a43/reel-tape.jpg',
  film: A + 'a1e89571-bdb1-458d-a6e3-52bf44f78d28/film-strip.jpg',
  leica: A + 'e54311ae-ad8d-4256-88bb-44c328b680ea/leica.jpg',
  typewriter: A + '9f4aca39-697a-4b5d-b080-d312838ab1a2/typewriter.jpg',
  frank: A + 'c2c5fa88-a122-4a4c-a000-471288f8f209/frank-ocean.jpg',
}

export const TIERS = [
  { name: 'Bronze', min: 0 },
  { name: 'Silver', min: 500 },
  { name: 'Gold', min: 2000 },
  { name: 'Platinum', min: 5000 },
  { name: 'Diamond', min: 10000 },
  { name: 'Gatekeeper', min: 25000 },
] as const

export function tierFor(xp: number) {
  let i = 0
  TIERS.forEach((t, idx) => { if (xp >= t.min) i = idx })
  const next = TIERS[i + 1]
  const cur = TIERS[i]!
  const progress = next ? (xp - cur.min) / (next.min - cur.min) : 1
  return { tier: cur, next, progress, index: i }
}

/** Seller fee on a trade: 0% from Gold upward, otherwise 3%. */
export function tradeFee(xp: number) {
  return tierFor(xp).index >= 2 ? 0 : 0.03
}

export const VOTES_NEEDED = 20

export type VerificationStage = 'community' | 'review' | 'verified'
export function verificationStage(votes: number, gatekeeperApproved: boolean): VerificationStage {
  if (votes >= VOTES_NEEDED && gatekeeperApproved) return 'verified'
  if (votes >= VOTES_NEEDED) return 'review'
  return 'community'
}

/** Haversine distance, used by the prototype's location-gated IRL drops. */
export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const radians = (degrees: number) => degrees * Math.PI / 180
  const dLat = radians(b.lat - a.lat)
  const dLng = radians(b.lng - a.lng)
  const lat1 = radians(a.lat)
  const lat2 = radians(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const ORIGINS = ['Lagos', 'Tokyo', 'London', 'Toronto', 'Paris', 'Accra', 'Brooklyn', 'Osaka', 'Berlin', 'Manila']

export type Meta = { year: number; origin: string; edition: string; scarcity: number; value: number; votes: number }

export function metaFor(pin: Pin): Meta {
  const h = hash(pin.id)
  const yearMatch = pin.tag.match(/(1[89]\d\d|20\d\d)/)
  return {
    year: pin.year ?? (yearMatch ? Number(yearMatch[1]) : 1960 + (h % 60)),
    origin: ORIGINS[h % ORIGINS.length]!,
    edition: pin.edition ?? (h % 3 === 0 ? `1 of ${100 + (h % 900)}` : h % 3 === 1 ? 'First pressing' : 'Archive copy'),
    scarcity: 62 + (h % 38),
    value: 40 + (h % 46) * 25,
    votes: 11 + (h % 12),
  }
}

export type Crew = { id: string; name: string; world: string; members: number; rep: number; image: string; invite: boolean }
export const CREWS: Crew[] = [
  { id: 'pp01', name: 'Pressing Plant 01', world: 'Sound & Vinyl', members: 412, rep: 9840, image: IMG.vinyl, invite: true },
  { id: 'concrete', name: 'Concrete & Tropical', world: 'Spaces', members: 238, rep: 7120, image: IMG.lagos, invite: false },
  { id: 'shibuya', name: '1994 Shibuya Archive', world: 'Objects', members: 189, rep: 8630, image: IMG.runway, invite: true },
  { id: 'underlit', name: 'Underground Lit', world: 'Writings', members: 301, rep: 5410, image: IMG.library, invite: false },
  { id: 'nightframe', name: 'Night Frame Society', world: 'Cinema', members: 156, rep: 4980, image: IMG.film, invite: false },
  { id: 'brutal', name: 'Bush-Hammered', world: 'Spaces', members: 97, rep: 3320, image: IMG.barbican, invite: true },
]

export type Battle = { id: string; prompt: string; endsIn: string; multiplier: string; sides: { crew: string; title: string; image: string; votes: number }[] }
export const BATTLES: Battle[] = [
  { id: 'denim', prompt: 'Best 90s Japanese archive fit', endsIn: '2d 14h', multiplier: '×2.5 XP',
    sides: [{ crew: '1994 Shibuya Archive', title: 'Undercover AW94 layering', image: IMG.runway, votes: 1284 }, { crew: 'Pressing Plant 01', title: 'Kapital boro + vintage AF1', image: IMG.sneakers, votes: 1102 }] },
  { id: 'latenight', prompt: 'Rarest late-night pressing', endsIn: '5d 02h', multiplier: '×2 XP',
    sides: [{ crew: 'Pressing Plant 01', title: 'Blonde — Black Friday 2016', image: IMG.frank, votes: 932 }, { crew: 'Night Frame Society', title: 'Reel-to-reel bootleg, Osaka 1979', image: IMG.reel, votes: 871 }] },
]

export type Drop = { id: string; name: string; kind: 'Physical' | 'Digital'; edition: number; left: number; price: number; tier: string; image: string; at: string }
export const DROPS: Drop[] = [
  { id: 'd1', name: 'Endless — 7" clear repress', kind: 'Physical', edition: 300, left: 41, price: 38, tier: 'Gold', image: IMG.frank, at: 'Live now' },
  { id: 'd2', name: 'Underground zine No. 4', kind: 'Physical', edition: 150, left: 150, price: 14, tier: 'Bronze', image: IMG.typewriter, at: 'Fri 20:00 WAT' },
  { id: 'd3', name: 'Concrete enamel pin set', kind: 'Physical', edition: 500, left: 212, price: 22, tier: 'Silver', image: IMG.barbican, at: 'Live now' },
  { id: 'd4', name: 'Leica M6 profile skin', kind: 'Digital', edition: 1000, left: 0, price: 4, tier: 'Bronze', image: IMG.leica, at: 'Sold out' },
  { id: 'd5', name: 'Tokyo listening-bar map', kind: 'Digital', edition: 250, left: 88, price: 9, tier: 'Platinum', image: IMG.tokyo, at: 'Live now' },
  { id: 'd6', name: '35mm contact sheet print', kind: 'Physical', edition: 80, left: 80, price: 45, tier: 'Diamond', image: IMG.film, at: 'Sun 18:00 WAT' },
]

export type GeoDrop = { id: string; name: string; venue: string; city: string; lat: number; lng: number; radius: number; edition: number; left: number; image: string }
export const GEO_DROPS: GeoDrop[] = [
  { id: 'lagos-irl', name: 'Listening Room field kit', venue: 'National Theatre pop-up', city: 'Lagos', lat: 6.4761, lng: 3.3678, radius: 250, edition: 60, left: 18, image: IMG.lagos },
]

export const CREW_FEED = [
  { who: 'kemi.wav', tier: 'Gatekeeper', text: 'Verified the Made in Lagos test pressing — matrix etching checks out.' },
  { who: 'nox_archive', tier: 'Gold', text: 'Anyone near Shimokita this weekend? Disk Union restock Saturday.' },
  { who: 'baldwin_reads', tier: 'Silver', text: 'Pinned a 1963 Fire Next Time first edition. Voting open.' },
  { who: 'concrete.mnl', tier: 'Platinum', text: 'Battle submission up. Vote with your eyes, not your crew.' },
]
