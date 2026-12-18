// Run from the project directory with node --test tests/recommendations.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
require('@babel/register')({ extensions: ['.ts'] })
const { buildProfile, rank, songKey } = require('../src/core/recommendations/ranking')

const now = Date.now()
const day = '2026-12-18'
const song = (name, singer = 'Artist', source = 'wy') => ({ name, singer, source, id: source + name })
const list = (id, tracks = [], artist) => ({ info: { source: 'wy', id, name: id }, tracks, artist })
const allow = () => false

test('favorites, plays, completion, fast skips and recency change artist preferences', () => {
  const history = [
    { music: song('1', 'A'), playedAt: now, plays: 3, completed: 2 },
    { music: song('2', 'B'), playedAt: now, plays: 1, skipped: 1 },
    { music: song('3', 'C'), playedAt: now },
    { music: song('4', 'D'), playedAt: now - 14 * 86400000 },
  ]
  const profile = buildProfile([song('favorite', 'E')], history, now)
  assert.deepEqual(profile.searches, ['A', 'E'])
  assert.ok(profile.weights.get('b') < 0)
  assert.ok(profile.weights.get('c') > profile.weights.get('d'))
  assert.deepEqual(buildProfile([song('private', 'Private', 'local')], [], now).searches, [])
})

test('one vote per playlist, cross-source deduplication and exclusions', () => {
  const favorite = song('Home', 'A、B')
  const played = song('heard')
  const shared = song('shared')
  const profile = buildProfile([favorite], [{ music: played, playedAt: now }], now)
  const candidates = [
    list('one', [song('home', 'b / a', 'kw'), song('other'), shared]),
    list('two', [song(' shared ', 'ARTIST', 'kw'), played, song('blocked')]),
    list('three', Array(50).fill(song('once'))),
  ]
  const result = rank(profile, candidates, day, s => s.name == 'blocked')
  assert.equal(result.playlists[0].id, 'one')
  assert.equal(result.daily[0].name, 'shared')
  assert.equal(result.daily.length, 3)
  assert.equal(new Set(result.daily.map(songKey)).size, 3)
})

test('cold start is stable within the day, rotates tomorrow and respects both caps', () => {
  const candidates = Array.from({ length: 20 }, (_, i) =>
    list(String(i), Array.from({ length: 8 }, (_, j) => song(i + '-' + j, 'singer' + i))))
  const profile = buildProfile([], [], now)
  const result = rank(profile, candidates, day, allow)
  assert.equal(result.daily.length, 30)
  assert.equal(result.playlists.length, 12)
  assert.deepEqual(rank(profile, candidates, day, allow), result)
  assert.notDeepEqual(rank(profile, candidates, '2026-12-19', allow), result)
  for (const track of result.daily) assert.ok(result.daily.filter(s => s.singer == track.singer).length <= 3)
})

test('first playlist page has varied artists and sparse pools still fill daily picks', () => {
  const tracks = Array.from({ length: 40 }, (_, i) => song(String(i), 'Singer'))
  const profile = buildProfile([song('favorite', 'Singer')], [], now)
  const candidates = [list('1', tracks, 'Singer'), list('2', tracks, 'Singer'), list('3'), list('4')]
  const result = rank(profile, candidates, day, allow)
  assert.deepEqual(new Set(result.playlists.slice(1, 3).map(info => info.id)), new Set(['3', '4']))
  assert.equal(result.daily.length, 30)
  assert.deepEqual(rank(profile, candidates, day, () => true).daily, [])
})

test('daily mix reserves space for neighbors and discovery when each pool is large enough', () => {
  const favorites = Array.from({ length: 7 }, (_, i) => song('favorite-' + i, 'known-' + i))
  const familiar = favorites.flatMap(track => Array.from({ length: 4 }, (_, i) => song(track.name + '-' + i, track.singer)))
  const neighbors = Array.from({ length: 10 }, (_, i) => song('neighbor-' + i, 'neighbor-' + i))
  const exploration = Array.from({ length: 10 }, (_, i) => song('new-' + i, 'new-' + i))
  const profile = buildProfile(favorites, [], now)
  const { daily } = rank(profile, [list('mix', [...favorites, ...familiar, ...neighbors]), list('popular', exploration)], day, allow)
  assert.equal(daily.filter(track => familiar.includes(track)).length, 21)
  assert.equal(daily.filter(track => neighbors.includes(track)).length, 6)
  assert.equal(daily.filter(track => exploration.includes(track)).length, 3)
})

test('empty candidates are safe and recently heard tracks become eligible after a week', () => {
  const track = song('recent')
  const history = [{ music: track, playedAt: now }]
  assert.deepEqual(rank(buildProfile([], [], now), [], day, allow), { daily: [], playlists: [] })
  const candidates = [list('seasonal', [track])]
  const today = rank(buildProfile([], history, now), candidates, day, allow)
  const nextWeek = rank(buildProfile([], history, now + 7 * 86400000), candidates, '2026-12-25', allow)
  assert.deepEqual(today.daily, [])
  assert.deepEqual(nextWeek.daily, [track])
})
