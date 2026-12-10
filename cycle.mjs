const DAY_MS = 24 * 60 * 60 * 1000;
const CYCLE_DAYS = 30;

function escapeText(text) {
  return text.replace(/[&<>]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;'
  })[character]);
}

export function createCycle({startDate, letters}) {
  if (typeof startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    throw new Error('startDate must be a date in YYYY-MM-DD format.');
  }
  // India Standard Time is UTC+05:30 throughout the year.
  const start = Date.parse(startDate + 'T00:00:00+05:30');
  if (!Number.isFinite(start) ||
      new Date(start + 330 * 60 * 1000).toISOString().slice(0, 10) !== startDate) {
    throw new Error('startDate must be a valid calendar date.');
  }

  const byDay = new Map();
  for (const {day, title, message} of letters) {
    if (!Number.isInteger(day) || day < 1 || day > CYCLE_DAYS || byDay.has(day) ||
        typeof title !== 'string' || !title.trim() ||
        typeof message !== 'string' || !message.trim()) {
      throw new Error('Invalid or duplicate letter for day ' + day + '.');
    }
    const html = escapeText(message).split(/\r?\n(?:[ \t]*\r?\n)+/)
      .map(paragraph => '<p>' + paragraph.replace(/\r?\n/g, '<br>') + '</p>').join('');
    byDay.set(day, {name: title, html});
  }

  return function letterAt(serverNow = Date.now()) {
    if (serverNow < start) return {state: 'locked', serverNow, unlockAt: start};
    const elapsedDays = Math.floor((serverNow - start) / DAY_MS);
    const day = elapsedDays % CYCLE_DAYS + 1;
    const unlockAt = start + elapsedDays * DAY_MS;
    const nextUnlockAt = unlockAt + DAY_MS;
    const letter = byDay.get(day);
    if (!letter) return {state: 'missing', serverNow, unlockAt, nextUnlockAt, day};
    return {state: 'ready', serverNow, unlockAt, nextUnlockAt, day, ...letter};
  };
}
