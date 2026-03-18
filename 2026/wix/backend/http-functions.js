import { ok, badRequest, forbidden, serverError } from 'wix-http-functions';
import { getSecret } from 'wix-secrets-backend';
import wixData from 'wix-data';

const COLLECTION_NAME = 'MatchResults';

function unauthorized(message = 'Unauthorized') {
  return forbidden({
    headers: { 'Content-Type': 'application/json' },
    body: { ok: false, error: message },
  });
}

function extractBearerToken(request) {
  const auth = request.headers.authorization || request.headers.Authorization || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function validatePayload(body) {
  if (!body || typeof body !== 'object' || !body.categories) {
    throw new Error('Invalid payload');
  }

  const rows = [];
  const categories = body.categories || {};
  Object.entries(categories).forEach(([categoryKey, categoryRows]) => {
    (categoryRows || []).forEach((row, index) => {
      rows.push({
        title: `${row.date || ''} ${row.matchName || ''}`.trim() || `match-${categoryKey}-${index}`,
        season: body.season,
        categoryKey,
        categoryLabel: row.categoryLabel,
        date: row.date,
        dateIso: row.dateIso,
        matchName: row.matchName,
        grade: row.grade,
        opponent: row.opponent,
        score: row.score,
        result: row.result,
        scorer: row.scorer || '',
        updatedAtText: body.updatedAt,
      });
    });
  });

  return rows;
}

async function replaceSeasonRows(season, rows) {
  let query = wixData.query(COLLECTION_NAME).eq('season', season).limit(1000);
  let result = await query.find({ suppressAuth: true, suppressHooks: true });
  let existing = result.items;

  while (result.hasNext()) {
    result = await result.next();
    existing = existing.concat(result.items);
  }

  if (existing.length) {
    await wixData.bulkRemove(
      COLLECTION_NAME,
      existing.map((item) => item._id),
      { suppressAuth: true, suppressHooks: true }
    );
  }

  if (!rows.length) {
    return;
  }

  const batchSize = 500;
  for (let start = 0; start < rows.length; start += batchSize) {
    const slice = rows.slice(start, start + batchSize);
    await wixData.bulkInsert(COLLECTION_NAME, slice, {
      suppressAuth: true,
      suppressHooks: true,
    });
  }
}

export async function post_updateMatchResults(request) {
  try {
    const expectedToken = await getSecret('MATCH_RESULTS_API_TOKEN');
    const providedToken = extractBearerToken(request);

    if (!expectedToken) {
      return serverError({
        headers: { 'Content-Type': 'application/json' },
        body: { ok: false, error: 'MATCH_RESULTS_API_TOKEN is not configured' },
      });
    }

    if (!providedToken || providedToken !== expectedToken) {
      return unauthorized();
    }

    const body = await request.body.json();
    const rows = validatePayload(body);
    await replaceSeasonRows(body.season, rows);

    return ok({
      headers: { 'Content-Type': 'application/json' },
      body: {
        ok: true,
        season: body.season,
        updatedAt: body.updatedAt,
        rowCount: rows.length,
      },
    });
  } catch (error) {
    if (error.message === 'Invalid payload') {
      return badRequest({
        headers: { 'Content-Type': 'application/json' },
        body: { ok: false, error: error.message },
      });
    }

    return serverError({
      headers: { 'Content-Type': 'application/json' },
      body: { ok: false, error: error.message || 'Unexpected error' },
    });
  }
}
