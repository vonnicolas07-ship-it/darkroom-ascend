import { CATEGORY_LABEL, type Category, type DiscoverySource, type Filter, type Pin } from './archive'

export type SourceFilter = 'All sources' | DiscoverySource
export const SOURCE_FILTERS: SourceFilter[] = ['All sources', 'Pinterest', 'Instagram', 'Are.na', 'Wikimedia', 'Community']

export type Creator = {
  id: string
  name: string
  handle: string
  role: string
  world: Category
  location: string
  bio: string
  followers: number
}

/** Fictional prototype curators; their taste profiles make the mixed catalog feel human. */
export const CREATORS: Creator[] = [
  { id: 'kemi', name: 'Kemi', handle: '@kemi.wav', role: 'Sound archivist', world: 'sound', location: 'Lagos', bio: 'Chasing pressings, matrix numbers and the warmth between tracks.', followers: 12840 },
  { id: 'nox', name: 'Nox', handle: '@nox_archive', role: 'Design collector', world: 'objects', location: 'Tokyo', bio: 'Industrial objects, Japanese denim and things built to outlive their owners.', followers: 8290 },
  { id: 'baldwin', name: 'Maya', handle: '@baldwin_reads', role: 'Marginalia keeper', world: 'writings', location: 'London', bio: 'Essays, annotated pages and sentences worth carrying around.', followers: 15420 },
  { id: 'concrete', name: 'Luz', handle: '@concrete.mnl', role: 'Spatial researcher', world: 'spaces', location: 'Manila', bio: 'Tropical modernism, civic concrete and the life between buildings.', followers: 6410 },
  { id: 'frame', name: 'Eli', handle: '@nightframe', role: 'Moving-image archivist', world: 'cinema', location: 'Paris', bio: 'Night streets, empty cinemas and films that stay after the credits.', followers: 9730 },
  { id: 'ayra', name: 'Ayra', handle: '@commonpractice', role: 'Cross-world curator', world: 'sound', location: 'Accra', bio: 'Connecting sound, cloth, pages and space into one visual language.', followers: 7180 },
]

const U = '/__l5e/assets-v1/'
const sourceUrl: Record<Exclude<DiscoverySource, 'Wikimedia' | 'Community'>, string> = {
  Pinterest: 'https://www.pinterest.com/',
  Instagram: 'https://www.instagram.com/',
  'Are.na': 'https://www.are.na/',
}

type Seed = [
  id: string,
  category: Category,
  title: string,
  tag: string,
  note: string,
  file: string,
  assetId: string,
  alt: string,
  source: 'Pinterest' | 'Instagram' | 'Are.na',
  creatorId: string,
]

const SEEDS: Seed[] = [
  ['jazz-after-hours', 'sound', 'Blue Note, after hours', 'Japanese jazz · 1975', 'A sleeve worn soft at the corners, a loudness-war-free pressing, and a side B that rewards listening without skipping.', 'jazz-vinyl.jpg', 'b04e4731-243d-43e1-8fd1-10582b1b7cd2', 'Jazz vinyl record and sleeve on a dark surface', 'Pinterest', 'kemi'],
  ['monitor-headphones', 'objects', 'Built for the studio', 'Headphones · Monitoring', 'No lifestyle gloss: replaceable pads, a coiled cable and the kind of flat response that reveals every decision in a mix.', 'headphones.jpg', 'cf3ed159-c992-4351-afd0-06c8b0b29952', 'Studio monitor headphones', 'Are.na', 'nox'],
  ['book-margins', 'writings', 'The margin is a conversation', 'Annotations · Reader copy', 'Underlines, question marks and a name on the flyleaf. The previous reader becomes an invisible co-author.', 'book-pages.jpg', '1adb0b8f-be41-421c-8cbe-08e53e4faa36', 'Open book with annotated pages', 'Pinterest', 'baldwin'],
  ['stairwell-study', 'spaces', 'Stairwell study No. 3', 'Concrete · Circulation', 'A stair is never only a way upstairs. Light, landing and repetition turn circulation into the building’s quietest room.', 'concrete-stairs.jpg', 'a4333964-fca3-42e8-9886-d74e3531b8d6', 'Geometric concrete staircase', 'Are.na', 'concrete'],
  ['last-showing', 'cinema', 'The last showing', 'Cinema · Empty house', 'The credits have ended and the usher is waiting. Empty seats hold the shape of an audience better than a full house can.', 'cinema-seats.jpg', '6c304210-a710-42a1-91d4-1c6104dbff77', 'Rows of empty cinema seats', 'Instagram', 'frame'],
  ['archive-tailoring', 'objects', 'Archive tailoring', 'Fashion · Construction', 'Look past the silhouette: shoulder, lining, repair. Archive fashion begins where a product photograph stops.', 'archive-fashion.jpg', '5c94963c-03e0-4f85-80e4-b11379164713', 'Archive fashion garment details', 'Instagram', 'nox'],
  ['watch-patina', 'objects', 'Time, recorded twice', 'Watch · Patina', 'The mechanism counts hours while the case records them. Scratches become a second, accidental dial.', 'watch-macro.jpg', 'b4b2c759-b845-4d1c-970c-54788a0ad48e', 'Macro detail of a worn mechanical watch', 'Pinterest', 'nox'],
  ['neon-district', 'cinema', 'Neon district, 01:42', 'Street still · Night', 'A frame looking for its film: colour temperature, wet pavement and just enough empty space for a character to enter.', 'neon-street.jpg', '875228a3-6942-44cb-9112-f6b0a3b43739', 'Neon-lit city street at night', 'Instagram', 'frame'],
  ['chair-sculpture', 'objects', 'A chair, reduced', 'Industrial design · Form', 'Seat, back, structure. When every decorative decision is removed, proportion has nowhere to hide.', 'chair-design.jpg', 'f1fb7555-42c1-4739-a07f-0284ea5dbccd', 'Minimal designer chair', 'Are.na', 'ayra'],
  ['before-first-note', 'sound', 'Before the first note', 'Live archive · Crowd', 'The collective second before a set begins: nobody has heard anything, but everyone is already part of the recording.', 'concert-crowd.jpg', '0e2a5850-5943-4965-9cc4-21bc99602220', 'Concert crowd waiting in low light', 'Instagram', 'kemi'],
  ['chrome-side-b', 'sound', 'Chrome tape, side B', 'Cassette · Mixtape', 'Forty-five minutes, hand-written track names and one imperfect pause between songs. Sequencing as a personal letter.', 'cassette.jpg', '33334942-6b85-4f7b-9e50-57950bc93982', 'Vintage cassette tape', 'Pinterest', 'kemi'],
  ['facade-rhythm', 'spaces', 'Sun on the facade', 'Modernism · West Africa', 'Deep reveals and repeated bays turn harsh sun into a measured rhythm of concrete and shade.', 'modernist-facade.jpg', 'e6e19469-048d-4137-918a-99829b0998c8', 'Modernist building facade in strong sunlight', 'Are.na', 'concrete'],
  ['reader-was-here', 'writings', 'A reader was here', 'Second-hand books · Notes', 'The clean first edition is for the collector. This copy is for the person who wants evidence of a mind at work.', 'annotated-book.jpg', '3d83878a-ab99-4971-90e8-531256b8a1c1', 'Handwritten annotations in a book', 'Pinterest', 'baldwin'],
  ['film-camera', 'cinema', 'Thirty-six decisions', '35mm · Camera', 'A finite roll changes the way you look. The frame is made before the shutter, not selected afterward from four hundred copies.', 'film-camera.jpg', '26bf52dd-4cb8-408f-9947-3a88dc4efdc9', 'Vintage 35mm film camera', 'Are.na', 'frame'],
  ['rear-window-nocturne', 'cinema', 'Rear-window nocturne', 'Night drive · Visual essay', 'Streetlights smear across glass and the city becomes a moving contact sheet. No destination required.', 'night-driving.jpg', 'fdefc550-df75-4fa1-8dcc-ade2c745bc00', 'City lights viewed from a car at night', 'Instagram', 'frame'],
  ['museum-interval', 'spaces', 'The interval between artworks', 'Museum · Interior', 'The empty wall, bench and doorway are part of the exhibition too. Negative space gives the objects their gravity.', 'museum-interior.jpg', 'ae2d21b1-4934-4546-a242-602f0bee2a1c', 'Quiet museum interior', 'Pinterest', 'ayra'],
  ['reading-stack', 'writings', 'To read, eventually', 'Books · Personal canon', 'Not a reading list. A physical map of curiosity, where each spine points to three books not yet in the stack.', 'book-stack.jpg', '6dc0f0ae-a812-4c14-b9b1-d279b5cacb3f', 'Stack of well-used books', 'Are.na', 'baldwin'],
  ['console-channels', 'sound', 'Every channel a decision', 'Studio · Analog desk', 'Faders carry the memory of a mix. A console is an instrument played slowly, across weeks rather than bars.', 'studio-console.jpg', 'ac7e6394-1d22-43f3-ae1f-64f8573505cb', 'Analog studio mixing console', 'Instagram', 'kemi'],
  ['denim-evidence', 'objects', 'Denim keeps the evidence', 'Archive denim · Repair', 'Fades map the body; darned holes map the owner’s refusal to throw something away. Wear is the collaboration.', 'denim-detail.jpg', 'a971fcd8-5dba-4ec4-a7cc-1489faef03f9', 'Close-up of worn and repaired denim', 'Pinterest', 'nox'],
  ['blue-hour-city', 'spaces', 'The city at blue hour', 'Urban study · Dusk', 'For a few minutes, artificial light and the last daylight agree. Windows become a grid of separate stories.', 'city-blue-hour.jpg', '9a3b2e65-7f17-450d-bcdb-5f1974e7c39c', 'City buildings photographed at blue hour', 'Instagram', 'concrete'],
  ['behind-the-frame', 'cinema', 'Behind the frame', 'Production · 35mm', 'The romance is in the final still; the reality is cables, marks on the floor and forty people protecting one illusion.', 'film-production.jpg', '36a09001-d711-4c5d-b24f-ab6f1e2a828e', 'Film production set and camera equipment', 'Are.na', 'frame'],
  ['reading-room', 'writings', 'A room for unfinished thoughts', 'Library · Public space', 'A reading room makes solitude collective: everyone alone with a text, everyone sharing the same disciplined quiet.', 'reading-room.jpg', '49f39885-f5f5-482a-a179-30d1f195dc85', 'Historic reading room with desks and shelves', 'Pinterest', 'baldwin'],
  ['sunglasses-study', 'objects', 'Shade as industrial design', 'Eyewear · Object study', 'Two lenses, a hinge and a line across the face. A tiny object that can alter an entire silhouette.', 'sunglasses.jpg', '2fdbaa99-cc18-432c-9723-61256eb97e22', 'Vintage sunglasses in hard light', 'Instagram', 'ayra'],
  ['concrete-curves', 'spaces', 'Concrete, not cornered', 'Organic modernism · Form', 'Curved concrete catches light differently at every hour. The material feels heavy; the geometry refuses to be.', 'concrete-curves.jpg', 'd7986b09-7d41-4d48-a1f2-9dfdbfeb8e7a', 'Curved concrete architectural forms', 'Are.na', 'concrete'],
]

export const CATALOG_PINS: Pin[] = SEEDS.map(([id, category, title, tag, note, file, assetId, imageAlt, source, creatorId]) => ({
  id,
  category,
  title,
  tag,
  note,
  image: `${U}${assetId}/${file}`,
  imageAlt,
  creatorId,
  source: { label: source, url: sourceUrl[source] },
  credit: { author: 'Unsplash contributor', license: 'Unsplash License', source: 'https://unsplash.com/', label: 'Unsplash' },
}))

export function filterArchive(
  pins: Pin[],
  options: { filter: Filter; source: SourceFilter; query: string; saved: Set<string> },
) {
  const q = options.query.trim().toLowerCase()
  return pins.filter((pin) => {
    const identity = pin.sourceId ?? pin.id
    if (options.filter === 'saved' && !options.saved.has(identity)) return false
    if (options.filter !== 'all' && options.filter !== 'saved' && pin.category !== options.filter) return false
    if (options.source !== 'All sources' && (pin.source?.label ?? 'Wikimedia') !== options.source) return false
    if (!q) return true
    const creator = CREATORS.find((c) => c.id === pin.creatorId)
    return [pin.title, pin.tag, pin.note, pin.quote ?? '', pin.attribution ?? '', CATEGORY_LABEL[pin.category], pin.source?.label ?? '', creator?.handle ?? '']
      .some((text) => text.toLowerCase().includes(q))
  })
}

/** Repeat the curated pool as uniquely keyed recirculations without network requests or pointer-state renders. */
export function endlessPins(pool: Pin[], limit: number): Pin[] {
  if (pool.length === 0 || limit <= 0) return []
  return Array.from({ length: limit }, (_, index) => {
    const pin = pool[index % pool.length]!
    const cycle = Math.floor(index / pool.length)
    if (cycle === 0) return pin
    return {
      ...pin,
      id: `${pin.id}~recuration-${cycle}`,
      sourceId: pin.sourceId ?? pin.id,
      tag: `${pin.tag} · Recurated ${cycle + 1}`,
    }
  })
}
