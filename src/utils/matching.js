const STOP_WORDS = new Set([
  'a', 'an', 'the', 'my', 'in', 'on', 'at', 'with', 'and', 'or', 'of', 'for', 'to', 'near', 'by',
]);

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function daysBetween(dateA, dateB) {
  if (!dateA || !dateB) return null;
  const a = new Date(dateA);
  const b = new Date(dateB);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  return Math.abs(Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24)));
}

/**
 * Computes a match score (0-100) and human-readable reasons between a lost report and a found report
 * based on item name, category, location, description keywords, and date proximity.
 */
export function scoreLostFoundPair(lost, found) {
  let score = 0;
  const reasons = [];

  // 1. Category match (up to 25 pts)
  if (lost.category && found.category && lost.category === found.category) {
    score += 25;
    reasons.push('Same category');
  }

  // 2. Item name & description token overlap (up to 40 pts)
  const lostNameTokens = tokenize(lost.itemName);
  const foundNameTokens = tokenize(found.itemName);
  const lostAllTokens = new Set([...lostNameTokens, ...tokenize(lost.description)]);
  const foundAllTokens = new Set([...foundNameTokens, ...tokenize(found.description)]);

  const nameMatches = lostNameTokens.filter((t) =>
    foundNameTokens.some((ft) => ft.includes(t) || t.includes(ft))
  );
  const descMatches = [...lostAllTokens].filter((t) => foundAllTokens.has(t));

  if (nameMatches.length > 0) {
    const nameScore = Math.min(30, nameMatches.length * 15);
    score += nameScore;
    reasons.push(`Name match (${nameMatches.slice(0, 2).join(', ')})`);
  } else if (descMatches.length > 0) {
    const descScore = Math.min(20, descMatches.length * 7);
    score += descScore;
    reasons.push(`Keyword overlap (${descMatches.slice(0, 2).join(', ')})`);
  }

  // Bonus if description also shares extra words when name matched
  if (nameMatches.length > 0 && descMatches.length > nameMatches.length) {
    score += Math.min(10, (descMatches.length - nameMatches.length) * 5);
  }

  // 3. Location match (up to 20 pts)
  const lostLoc = (lost.location || '').toLowerCase().trim();
  const foundLoc = (found.location || '').toLowerCase().trim();
  if (lostLoc && foundLoc) {
    if (lostLoc === foundLoc || lostLoc.includes(foundLoc) || foundLoc.includes(lostLoc)) {
      score += 20;
      reasons.push('Same location');
    } else {
      const locOverlap = tokenize(lostLoc).some((t) => tokenize(foundLoc).includes(t));
      if (locOverlap) {
        score += 10;
        reasons.push('Nearby area');
      }
    }
  }

  // 4. Date proximity (up to 15 pts)
  const diffDays = daysBetween(lost.lostDate, found.foundDate);
  if (diffDays !== null) {
    if (diffDays <= 1) {
      score += 15;
      reasons.push('Within 1 day');
    } else if (diffDays <= 4) {
      score += 10;
      reasons.push(`Within ${diffDays} days`);
    } else if (diffDays <= 10) {
      score += 5;
    }
  }

  return {
    score: Math.min(100, score),
    reasons,
  };
}

export function findMatchesForLostReport(lostReport, foundReports, minScore = 35) {
  return foundReports
    .filter((f) => f.status !== 'claimed')
    .map((found) => ({
      foundReport: found,
      ...scoreLostFoundPair(lostReport, found),
    }))
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

export function findMatchesForFoundReport(foundReport, lostReports, minScore = 35) {
  return lostReports
    .filter((l) => l.status !== 'resolved' && l.status !== 'closed')
    .map((lost) => ({
      lostReport: lost,
      ...scoreLostFoundPair(lost, foundReport),
    }))
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}
