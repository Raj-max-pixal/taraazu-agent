// Taraazu Home (fictional) - deep-link starter for Torodo Task 2.
//
// Copy this file over the App.js that create-expo-app made for you.
// The app keeps a simple "stack" of routes. The last route is the screen you see.
//
// Fixed for Task 2 (docs/support_tickets.md, docs/link_spec.md L14):
//   1. Links that arrive while the app is already open are handled (ST-04).
//   2. External links open as [Home, target], so Back lands on Home (ST-05).
//   3. The Android hardware Back button pops one screen (L14).

import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Linking, Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { parseLink } from './src/links/parseLink';
import { fromExpoDevUrl } from './src/links/devLinks';
import { SCREEN_TITLES } from './src/links/screens';
import HomeScreen from './src/screens/HomeScreen';
import RouteScreen from './src/screens/RouteScreen';
import LinkProblemScreen from './src/screens/LinkProblemScreen';
import LinkTesterScreen from './src/screens/LinkTesterScreen';

const HOME = { screen: 'Home', params: { lang: null } };
const TESTER = { screen: 'LinkTester', params: {} };

export default function App() {
  const [stack, setStack] = useState([HOME]);
  const current = stack[stack.length - 1];

  // Called for links that come from outside the app (SMS, WhatsApp, QR sticker).
  const openExternalLink = useCallback((rawUrl) => {
    const link = fromExpoDevUrl(rawUrl);
    if (link === null) return; // plain development launch URL, nothing to open
    const route = parseLink(link);
    setStack([HOME, route]); // L14: Back from an external link lands on Home
  }, []);

  // Called from the Link tester screen inside the app.
  const openTestLink = useCallback((rawUrl) => {
    const route = parseLink(rawUrl);
    setStack((old) => [...old, route]);
  }, []);

  const goBack = useCallback(() => {
    setStack((old) => (old.length > 1 ? old.slice(0, -1) : old));
  }, []);

  const goHome = useCallback(() => setStack([HOME]), []);

  useEffect(() => {
    if (Platform.OS === 'web') return undefined; // on the web the page address is not a deep link
    Linking.getInitialURL().then((url) => {
      if (url) openExternalLink(url);
    });
    // L14 warm start: handle links that arrive while the app is already open,
    // and remove the listener when the component unmounts.
    const subscription = Linking.addEventListener('url', (event) => {
      if (event && event.url) openExternalLink(event.url);
    });
    return () => subscription.remove();
  }, [openExternalLink]);

  // L14: the Android hardware Back button pops one screen. On Home there is
  // nothing to pop, so return false and the system closes the app as usual.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const onBackPress = () => {
      if (stack.length > 1) {
        goBack();
        return true;
      }
      return false;
    };
    const backSubscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSubscription.remove();
  }, [stack.length, goBack]);

  let body;
  if (current.screen === 'Home') {
    body = <HomeScreen onOpenTester={() => setStack((old) => [...old, TESTER])} />;
  } else if (current.screen === 'LinkTester') {
    body = <LinkTesterScreen onOpen={openTestLink} />;
  } else if (current.screen === 'LinkProblem') {
    body = <LinkProblemScreen reason={current.params.reason} onGoHome={goHome} />;
  } else {
    body = <RouteScreen route={current} />;
  }

  const title = current.screen === 'LinkTester' ? 'Link tester' : SCREEN_TITLES[current.screen] || current.screen;

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topBar}>
        {stack.length > 1 ? (
          <Pressable accessibilityRole="button" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backText}>{'< Back'}</Text>
          </Pressable>
        ) : (
          <View style={styles.backButton} />
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.body}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#faf7f2', paddingTop: Platform.OS === 'android' ? 32 : 48 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e4ddd2',
  },
  backButton: { width: 72, paddingVertical: 6 },
  backText: { fontSize: 16, color: '#2f6b4f', fontWeight: '600' },
  title: { flex: 1, fontSize: 18, fontWeight: '700', color: '#2b2b2b' },
  body: { flex: 1 },
});
