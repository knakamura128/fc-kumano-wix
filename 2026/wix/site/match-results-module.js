import wixData from 'wix-data';
import wixLocation from 'wix-location';

const COLLECTION_NAME = 'MatchResults';
const CATEGORY_ORDER = ['high', 'middle', 'low'];

function groupRows(items) {
  const categories = { high: [], middle: [], low: [] };

  items.forEach((item) => {
    const key = item.categoryKey;
    if (!categories[key]) {
      return;
    }

    categories[key].push({
      categoryKey: item.categoryKey,
      categoryLabel: item.categoryLabel,
      date: item.date,
      dateIso: item.dateIso,
      matchName: item.matchName,
      grade: item.grade,
      opponent: item.opponent,
      score: item.score,
      result: item.result,
      scorer: item.scorer || '',
    });
  });

  CATEGORY_ORDER.forEach((key) => {
    categories[key].sort((a, b) => String(b.dateIso).localeCompare(String(a.dateIso)));
  });

  return categories;
}

async function loadRows(season) {
  let query = wixData
    .query(COLLECTION_NAME)
    .eq('season', season)
    .descending('dateIso')
    .limit(1000);

  let result = await query.find();
  let items = result.items;

  while (result.hasNext()) {
    result = await result.next();
    items = items.concat(result.items);
  }

  return items;
}

export async function mountMatchResultsWidget(htmlComponentId, season, options = {}) {
  const widget = $w(htmlComponentId);
  if (!widget || typeof widget.postMessage !== 'function' || typeof widget.onMessage !== 'function') {
    throw new Error(
      `${htmlComponentId} is not an HTML Component. Add "Embed Code > HTML iframe" and set its ID correctly.`
    );
  }

  widget.onMessage((event) => {
    const message = event.data || {};
    if (message.type === 'resize' && typeof message.height === 'number') {
      widget.height = Math.max(420, Math.ceil(message.height));
    }
    if (message.type === 'navigate' && typeof message.url === 'string' && message.url) {
      wixLocation.to(message.url);
    }
  });

  const rows = await loadRows(season);
  const categories = groupRows(rows);

  const updatedAt = rows[0]?.updatedAtText || '';
  widget.postMessage({
    type: 'render',
    payload: {
      season,
      updatedAt,
      mode: options.mode || 'full',
      limit: options.limit || null,
      moreLink:
        options.moreLink ||
        'https://www.fc-kumano.com/%E8%A9%A6%E5%90%88%E7%B5%90%E6%9E%9C',
      categories,
    },
  });
}

/*
トップページと試合結果ページの両方で、ページコードに以下を貼り付けて使います。

import { mountMatchResultsWidget } from 'public/match-results-module';

$w.onReady(async function () {
  await mountMatchResultsWidget('#htmlResultsWidget', 2026, {
    mode: 'compact',
    limit: 10,
    moreLink: 'https://www.fc-kumano.com/%E8%A9%A6%E5%90%88%E7%B5%90%E6%9E%9C',
  });
});
*/
