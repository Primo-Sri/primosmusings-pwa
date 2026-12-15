// Multi-episode sport series. Newsletters (News Bites, NFL, College & Other Sports)
// each keep one issue. These sports keep every episode.
// Adding a sport is one line here, plus one pair of rewrites in firebase.json
// so its /path/ page is served.
const SPORT_SERIES = [
  { id: 'golf', name: 'Golf', label: '⛳ Golf', path: '/golf/' },
  { id: 'cricket', name: 'Cricket', label: '🏏 Cricket', path: '/cricket/' },
  { id: 'f1', name: 'F1', label: '🏎 F1', path: '/f1/' },
  { id: 'tennis', name: 'Tennis', label: '🎾 Tennis', path: '/tennis/' },
];
