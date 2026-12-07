// DEMO movie catalog only - this is frontend display metadata (poster, genre,
// a demo rating) for the 8 sample movies requested in the brief. It is NOT
// booking data: every booking shown in the Admin Dashboard / Reports pages
// comes from the live Spring Boot + MySQL backend, never from this file.
//
// unitPrice shown here is for display purposes; the backend is the source of
// truth for pricing (cinebook.ticket.unit-price in application.properties)
// and recalculates TotalAmount server-side regardless of what the client sends.

export const DEMO_UNIT_PRICE = 200

export const movies = [
  {
    slug: 'the-last-kingdom',
    name: 'The Last Kingdom',
    genre: 'Epic Fantasy',
    rating: 8.4,
    duration: '2h 28m',
    poster: '/posters/the lost kingdom.jpeg',
    synopsis: 'An exiled heir must reclaim a shattered throne before an ancient enemy rises again.',
  },
  {
    slug: 'dune part-2',
    name: 'Dune part-2',
    genre: 'Sci-Fi, Action, Adventure, Fantasy, Drama',
    rating: 8.9,
    duration: '2h 46m',
    poster: '/posters/dune part-2.avif',
    synopsis: 'Paul Atreides joins Chani and the Fremen to seek revenge against those who destroyed his family while fighting to protect the future of the universe.',
  },
  {
    slug: 'kgf-1',
    name: 'kgf-1',
    genre: 'Action',
    rating: 9.1,
    duration: '2h 35m',
    poster: '/posters/kgf-1.jpg',
    synopsis: 'A young man journey from a humble background to becoming a powerful gangster in the gold mines of Kolar, driven by ambition, power, and revenge.',
  },
  {
    slug: 'ramayana part-1',
    name: 'Ramayana part-1',
    genre: 'Mythology, Action, Adventure, Drama, Fantasy',
    rating: 9.6,
    duration: '2h 45m',
    poster: '/posters/ramayana part-1.jpg',
    synopsis: 'Prince Ram journey begins as he embraces his destiny, faces challenges, and fights against evil to protect dharma and righteousness.',
  },
  {
    slug: 'jailer-2',
    name: 'Jailer-2',
    genre: 'Action, Crime, Thriller, Drama',
    rating: 8.7,
    duration: '2h 45m',
    poster: '/posters/jailer-2.jpeg',
    synopsis: 'Retired jailer Tiger Muthuvel Pandian peaceful life is shattered when a dangerous criminal syndicate threatens his family, forcing him to return to his ruthless ways to protect them.',
  },
  {
    slug: 'kantara part-2',
    name: 'Kantara part-2',
    genre: 'Action, Adventure, Drama, Thriller, Mythology',
    rating: 9.1,
    duration: '2h 46m',
    poster: '/posters/kantara part-2.jpeg',
    synopsis: 'Set during the Kadamba dynasty, a young warrior named Berme faces powerful rulers and discovers the divine mysteries of the sacred forest while protecting his people and their traditions.',
  },
  {
    slug: 'marco',
    name: 'Marco',
    genre: 'Action, Crime, Thriller',
    rating: 8.7,
    duration: '2h 25m',
    poster: '/posters/marco.jpg',
    synopsis: 'After his brother is brutally murdered, Marco begins a violent journey of revenge against the powerful enemies responsible, facing betrayal and danger along the way.',
  },
  {
    slug: 'dhurandhar Part-2',
    name: 'Dhurandhar Part-2',
    genre: 'Action, Crime, Spy Thriller, Drama',
    rating: 9.2,
    duration: '3h 52m',
    poster: '/posters/Dhurandhar Part-2.jpeg',
    synopsis: 'Betrayed and left for dead, she returns to settle a score the city thought was forgotten.',
  },
  {
    slug: 'animal',
    name: 'Animal',
    genre: 'Action, Crime, Drama, Thriller',
    rating: 8.2,
    duration: '3h 52m',
    poster: '/posters/Animal.webp',
    synopsis: 'A son intense love and obsession with his father lead him down a violent path of revenge. As family conflicts deepen, his loyalty and actions push him into a dangerous world of crime and bloodshe.',
  },
  {
    slug: 'avatar: The Way of Water (2022)',
    name: 'Avatar: The Way of Water (2022)',
    genre: 'Action, Adventure, Fantasy, Sci-F',
    rating: 8.9,
    duration: '3h 12m',
    poster: '/posters/avtar.jpeg',
    synopsis: 'Jake Sully and Neytiri live peacefully with their children on Pandora until an old enemy returns. Forced to leave their home, they seek refuge with the Metkayina water clan, where they must adapt to a new way of life and fight to protect their family and their world.',
  },
]

export function getMovieBySlug(slug) {
  return movies.find((m) => m.slug === slug)
}
