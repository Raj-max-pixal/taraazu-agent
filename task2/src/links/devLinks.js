// Helper for testing deep links during development. This file is complete.
//
// In Expo Go your app is launched with a URL such as
//     exp://192.168.1.20:8081
// and a test deep link looks like
//     exp://192.168.1.20:8081/--/p/TZ-104382?s=4
// A development build is launched with
//     taraazu://expo-development-client/?url=...
//
// fromExpoDevUrl(url) returns:
//   null                         for a plain launch URL (the app should ignore it)
//   'https://taraazu.example/…'  for an Expo Go test link with /--/ in it
//   url (unchanged)              for every other link

function fromExpoDevUrl(url) {
  if (typeof url !== 'string') return url;
  if (/^taraazu:\/\/expo-development-client/i.test(url)) return null;
  if (!/^exps?:\/\//i.test(url)) return url;
  const marker = url.indexOf('/--/');
  if (marker === -1) return null;
  return 'https://taraazu.example/' + url.slice(marker + 4);
}

module.exports = { fromExpoDevUrl };
