const test = require('node:test');
const assert = require('node:assert/strict');
const { allocate } = require('./app.js');
const stop = (count) => ({ place: 'İzmir', count });
test('a change of hotel does not create an extra day', () => {
  const p = allocate('2027-12-29', [stop(3), stop(2), stop(2)]);
  assert.deepEqual([p.nights, p.days, p.transfers, p.fullDays], [7, 8, 2, 4]);
  assert.equal(p.schedule[1].start, p.schedule[0].end);
  assert.equal(p.departure, Date.UTC(2028, 0, 5));
});
test('one night, leap day and daylight saving boundaries', () => {
  const p = allocate('2028-02-28', [stop(1)]);
  assert.deepEqual([p.fullDays, p.transfers, p.departure], [0, 0, Date.UTC(2028, 1, 29)]);
  assert.equal(allocate('2027-03-27', [stop(2)]).departure, Date.UTC(2027, 2, 29));
});
test('rejects invalid dates, lengths and blank stops', () => {
  for (const d of ['', '2027-02-29', '2027-13-01'])
    assert.throws(() => allocate(d, [stop(1)]), RangeError);
  for (const s of [
    [],
    [stop(0)],
    [stop(61)],
    [stop(1.5)],
    [{ place: ' ', count: 3 }],
    Array(13).fill(stop(1)),
  ])
    assert.throws(() => allocate('2027-01-01', s), RangeError);
});
