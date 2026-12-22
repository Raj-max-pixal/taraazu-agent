// Screen names, the parameters each screen receives, and the messages for broken links.
// This file is complete. Read it, but you should not need to change it.

const SCREENS = Object.freeze({
  Home: 'Home',
  PickupStatus: 'PickupStatus',
  RatePickup: 'RatePickup',
  Reschedule: 'Reschedule',
  RateCard: 'RateCard',
  AgentProfile: 'AgentProfile',
  Referral: 'Referral',
  BookPickup: 'BookPickup',
  LinkProblem: 'LinkProblem',
});

// Every route object must carry exactly these keys in `params`.
// A value that is not present in the link is null (never undefined, never '').
const PARAM_KEYS = Object.freeze({
  Home: ['lang'],
  PickupStatus: ['pickupId', 'lang'],
  RatePickup: ['pickupId', 'stars', 'lang'],
  Reschedule: ['pickupId', 'date', 'lang'],
  RateCard: ['ward', 'lang'],
  AgentProfile: ['agentCode', 'lang'],
  Referral: ['refCode', 'lang'],
  BookPickup: ['ward', 'slot', 'lang'],
  LinkProblem: ['reason'],
});

const SCREEN_TITLES = Object.freeze({
  Home: 'Taraazu Home',
  PickupStatus: 'Pickup status',
  RatePickup: 'Rate your pickup',
  Reschedule: 'Change pickup date',
  RateCard: 'Rates in your ward',
  AgentProfile: 'Your Taraazu agent',
  Referral: 'Join Taraazu',
  BookPickup: 'Book a pickup',
  LinkProblem: 'We could not open this link',
});

const PROBLEM_REASONS = Object.freeze([
  'empty',
  'too_long',
  'unsupported_scheme',
  'malformed',
  'foreign_host',
  'unknown_path',
  'bad_pickup_id',
  'unknown_ward',
  'bad_agent_code',
]);

// Messages agreed with the support team (docs/link_spec.md, section "LinkProblem screen").
const PROBLEM_MESSAGES = Object.freeze({
  empty: 'This link is empty. Please ask us to send it again.',
  too_long: 'This link is too long to be a Taraazu link.',
  unsupported_scheme: 'This is not a Taraazu web link, so the app will not open it.',
  malformed: 'This link is broken. It may have been cut when the message was copied.',
  foreign_host: 'This link is not from Taraazu. Do not enter any details or make any payment on it.',
  unknown_path: 'We could not find this page. The link may be from an old message.',
  bad_pickup_id: 'The pickup number in this link is not valid.',
  unknown_ward: 'We do not recognise the ward in this link.',
  bad_agent_code: 'The agent code in this link is not valid.',
});

module.exports = { SCREENS, PARAM_KEYS, SCREEN_TITLES, PROBLEM_REASONS, PROBLEM_MESSAGES };
