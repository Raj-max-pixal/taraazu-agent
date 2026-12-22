// parseLink(raw) turns the text of a link into a route object:
//   { screen: 'PickupStatus', params: { pickupId: 'TZ-104382', lang: null } }
//   { screen: 'LinkProblem', params: { reason: 'foreign_host' } }
//
// Follows docs/link_spec.md (L1-L13) in the spec's order of checks:
//   clean (L1) -> scheme (L12) -> structure -> host (L2) -> decode path (L3)
//   -> match route -> check required parts (L5, L7, L11).
// Every hint taken from the query silently becomes null when invalid (L4);
// required parts in the path (or legacy query id/ward, L11) are errors.
// parseLink never throws (L13).

const { SCREENS } = require('./screens');

const MAIN_HOSTS = ['taraazu.example', 'www.taraazu.example'];
const SHORT_HOST = 'tzu.example';
const KNOWN_HOSTS = [...MAIN_HOSTS, SHORT_HOST];
const ALLOWED_SCHEMES = ['https', 'http', 'taraazu'];
const TRAILING_CHARS = ['.', ',', ';', ':', '!', ')', "'", '"'];
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function problem(reason) {
  return { screen: SCREENS.LinkProblem, params: { reason } };
}

// ---- L1: clean the raw text -------------------------------------------------
// Returns { text } or { reason }.
function cleanText(raw) {
  if (typeof raw !== 'string') return { reason: 'empty' };

  let text = raw.replace(/[\u200B\uFEFF]/g, ''); // zero-width space + BOM, anywhere
  text = text.trim();

  if (text.length >= 2 && text.startsWith('<') && text.endsWith('>')) {
    text = text.slice(1, -1).trim();
  }
  while (text.startsWith('(')) text = text.slice(1);
  while (text.length > 0 && TRAILING_CHARS.includes(text[text.length - 1])) {
    text = text.slice(0, -1);
  }
  text = text.trim();

  if (text.length === 0) return { reason: 'empty' };
  if (text.length > 512) return { reason: 'too_long' };
  return { text };
}

// ---- small normalisers --------------------------------------------------------

// L5: TZ-104382 / tz-104382 / TZ104382 / 104382 -> TZ-104382, else null.
function normalisePickupId(value) {
  if (typeof value !== 'string') return null;
  const m = /^(?:TZ-?)?(\d{6})$/i.exec(value);
  return m ? 'TZ-' + m[1] : null;
}

// L11: legacy id is 5 or 6 digits, zero-padded to 6.
function normaliseLegacyPickupId(value) {
  if (typeof value !== 'string') return null;
  if (!/^\d{5,6}$/.test(value)) return null;
  return 'TZ-' + value.padStart(6, '0');
}

// L7: W07 / w07 / W7 / w7 / 07 / 7 -> W07 (wards W01..W19 only), else null.
function normaliseWard(value) {
  if (typeof value !== 'string') return null;
  const m = /^(?:[Ww])?(0?[1-9]|1[0-9])$/.exec(value);
  if (!m) return null;
  return 'W' + m[1].padStart(2, '0');
}

// L7: AG-0417 / ag-0417 / AG0417 -> AG-0417, else null.
function normaliseAgentCode(value) {
  if (typeof value !== 'string') return null;
  const m = /^AG-?(\d{4})$/i.exec(value);
  return m ? 'AG-' + m[1] : null;
}

// L6: s / stars hint: a single digit 1-5, as a number, else null.
function parseStars(value) {
  return typeof value === 'string' && /^[1-5]$/.test(value) ? Number(value) : null;
}

// L6: d hint: YYYY-MM-DD and a real calendar date, else null.
function parseDate(value) {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1) return null;
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1] ? value : null;
}

// L9: lang hint.
function parseLang(value) {
  if (typeof value !== 'string') return null;
  const lang = value.toLowerCase();
  return lang === 'en' || lang === 'gu' || lang === 'hi' ? lang : null;
}

// L8: referral code hint, compared and returned in upper case.
function parseRefCode(value) {
  if (typeof value !== 'string') return null;
  const upper = value.toUpperCase();
  for (const ch of upper) {
    if (!REF_ALPHABET.includes(ch)) return null;
  }
  return upper.length === 6 ? upper : null;
}

// L8: slot hint.
function parseSlot(value) {
  if (typeof value !== 'string') return null;
  const slot = value.toLowerCase();
  return slot === 'morning' || slot === 'afternoon' || slot === 'evening' ? slot : null;
}

// ---- path handling ------------------------------------------------------------
// Splits the pathname into non-empty parts and percent-decodes each once (L3).
// Returns decoded parts, or null when a part cannot be decoded.
function decodedParts(url) {
  const rawParts = url.pathname.split('/').filter((part) => part.length > 0);
  const parts = [];
  for (const part of rawParts) {
    try {
      parts.push(decodeURIComponent(part));
    } catch {
      return null;
    }
  }
  return parts;
}

// First value of a query parameter wins; names are case-sensitive (L4).
// URLSearchParams.get() already has exactly that behaviour.
function queryValue(url, name) {
  return url.searchParams.get(name);
}

function langOf(url) {
  return parseLang(queryValue(url, 'lang'));
}

// ---- routes on the main hosts (L3, L5-L9) --------------------------------------
function routeOnMainHost(parts, url) {
  const lang = langOf(url);
  if (parts.length === 0) {
    return { screen: SCREENS.Home, params: { lang } };
  }

  const head = parts[0].toLowerCase();

  if (head === 'p') {
    // Route shape first (step 6), required id second (step 7).
    if (parts.length === 1) return problem('bad_pickup_id');
    if (parts.length === 2) {
      const pickupId = normalisePickupId(parts[1]);
      if (!pickupId) return problem('bad_pickup_id');
      return { screen: SCREENS.PickupStatus, params: { pickupId, lang } };
    }
    if (parts.length === 3) {
      const action = parts[2].toLowerCase();
      if (action !== 'rate' && action !== 'reschedule') return problem('unknown_path');
      const pickupId = normalisePickupId(parts[1]);
      if (!pickupId) return problem('bad_pickup_id');
      if (action === 'rate') {
        return {
          screen: SCREENS.RatePickup,
          params: { pickupId, stars: parseStars(queryValue(url, 's')), lang },
        };
      }
      return {
        screen: SCREENS.Reschedule,
        params: { pickupId, date: parseDate(queryValue(url, 'd')), lang },
      };
    }
    return problem('unknown_path');
  }

  if (head === 'rates') {
    if (parts.length === 1) {
      // Ward in the query is only a hint (L4/L7).
      return { screen: SCREENS.RateCard, params: { ward: normaliseWard(queryValue(url, 'ward')), lang } };
    }
    if (parts.length === 2) {
      const ward = normaliseWard(parts[1]);
      if (!ward) return problem('unknown_ward');
      return { screen: SCREENS.RateCard, params: { ward, lang } };
    }
    return problem('unknown_path');
  }

  if (head === 'agent') {
    if (parts.length === 1) return problem('bad_agent_code');
    if (parts.length === 2) {
      const agentCode = normaliseAgentCode(parts[1]);
      if (!agentCode) return problem('bad_agent_code');
      return { screen: SCREENS.AgentProfile, params: { agentCode, lang } };
    }
    return problem('unknown_path');
  }

  if (head === 'join') {
    if (parts.length !== 1) return problem('unknown_path');
    return { screen: SCREENS.Referral, params: { refCode: parseRefCode(queryValue(url, 'ref')), lang } };
  }

  if (head === 'book') {
    if (parts.length !== 1) return problem('unknown_path');
    return {
      screen: SCREENS.BookPickup,
      params: {
        ward: normaliseWard(queryValue(url, 'ward')),
        slot: parseSlot(queryValue(url, 'slot')),
        lang,
      },
    };
  }

  return problem('unknown_path');
}

// ---- routes on the short host (L10) ---------------------------------------------
function routeOnShortHost(parts, url) {
  const lang = langOf(url);
  if (parts.length === 0) {
    return { screen: SCREENS.Home, params: { lang } };
  }
  if (parts.length !== 1) return problem('unknown_path');

  const seg = parts[0];
  if (/^\d+$/.test(seg)) {
    if (seg.length !== 6) return problem('bad_pickup_id');
    return { screen: SCREENS.PickupStatus, params: { pickupId: 'TZ-' + seg, lang } };
  }
  const rate = /^r(\d+)$/i.exec(seg);
  if (rate) {
    if (rate[1].length !== 6) return problem('bad_pickup_id');
    return {
      screen: SCREENS.RatePickup,
      params: { pickupId: 'TZ-' + rate[1], stars: parseStars(queryValue(url, 's')), lang },
    };
  }
  return problem('unknown_path');
}

// ---- legacy taraazu:// links (L11) -----------------------------------------------
// The action word sits where a host would be. parts are the decoded path parts.
function routeLegacy(url, parts) {
  const lang = langOf(url);
  if (parts.length > 0) return problem('unknown_path'); // any path after the action

  const action = url.hostname.toLowerCase();

  if (action === 'home') {
    return { screen: SCREENS.Home, params: { lang } };
  }
  if (action === 'pickup') {
    const pickupId = normaliseLegacyPickupId(queryValue(url, 'id'));
    if (!pickupId) return problem('bad_pickup_id');
    return { screen: SCREENS.PickupStatus, params: { pickupId, lang } };
  }
  if (action === 'rate') {
    const pickupId = normaliseLegacyPickupId(queryValue(url, 'id'));
    if (!pickupId) return problem('bad_pickup_id');
    return {
      screen: SCREENS.RatePickup,
      params: { pickupId, stars: parseStars(queryValue(url, 'stars')), lang },
    };
  }
  if (action === 'rates') {
    // `taraazu://rates` with no ward opens the card with ward null;
    // a ward that is present but invalid is an error (L11).
    const rawWard = queryValue(url, 'ward');
    if (rawWard !== null) {
      const ward = normaliseWard(rawWard);
      if (!ward) return problem('unknown_ward');
      return { screen: SCREENS.RateCard, params: { ward, lang } };
    }
    return { screen: SCREENS.RateCard, params: { ward: null, lang } };
  }
  return problem('unknown_path');
}

// ---- the parser --------------------------------------------------------------------
function parseLinkInner(raw) {
  // 1. Clean the text (L1).
  const cleaned = cleanText(raw);
  if (cleaned.reason) return problem(cleaned.reason);
  let text = cleaned.text;

  // 2. Read the scheme (L12), with the no-scheme host fallback (L1).
  const schemeMatch = /^([A-Za-z][A-Za-z0-9+.-]*):/.exec(text);
  let scheme;
  if (!schemeMatch) {
    const lower = text.toLowerCase();
    const hasKnownHostPrefix = KNOWN_HOSTS.some((host) => {
      if (!lower.startsWith(host)) return false;
      const next = text[host.length];
      return next === undefined || next === '/' || next === '?' || next === '#';
    });
    if (!hasKnownHostPrefix) return problem('malformed');
    text = 'https://' + text;
    scheme = 'https';
  } else {
    scheme = schemeMatch[1].toLowerCase();
    if (!ALLOWED_SCHEMES.includes(scheme)) return problem('unsupported_scheme');
  }

  // 3. Read the structure: scheme://host/path?query#fragment.
  // Legacy links must have // after taraazu: , and web links the same shape (L11/L3 order step 3).
  const afterScheme = text.slice(text.indexOf(':') + 1);
  if (!afterScheme.startsWith('//')) return problem('malformed');

  let url;
  try {
    url = new URL(text);
  } catch {
    return problem('malformed'); // e.g. a space inside the host (L2)
  }
  if (!url.hostname) return problem('malformed');

  // Legacy links carry their action where a host would be (L11); there is no L2 host check.
  if (scheme === 'taraazu') {
    const parts = decodedParts(url); // decode before matching (steps 5 then 6)
    if (parts === null) return problem('malformed');
    return routeLegacy(url, parts);
  }

  // 4. Check the host exactly (L2). url.hostname is the real host, already
  //    lower-cased by the URL parser, with any userinfo/port stripped away.
  const host = url.hostname.toLowerCase();
  const isMain = MAIN_HOSTS.includes(host);
  const isShort = host === SHORT_HOST;
  if (!isMain && !isShort) return problem('foreign_host');

  // 5. Decode the path (L3).
  const parts = decodedParts(url);
  if (parts === null) return problem('malformed');

  // 6./7. Match the route, then check its required parts.
  return isShort ? routeOnShortHost(parts, url) : routeOnMainHost(parts, url);
}

function parseLink(raw) {
  try {
    return parseLinkInner(raw);
  } catch {
    return problem('malformed'); // L13: never throw, whatever the input
  }
}

module.exports = { parseLink };
