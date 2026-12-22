// Taraazu Agent (fictional) - localisation starter for Torodo Task 3.
// Copy this file over the App.js that create-expo-app made for you.

import { useState } from 'react';
import { Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { I18nProvider, useI18n } from './src/i18n/I18nContext';
import TodayScreen from './src/screens/TodayScreen';
import PickupScreen from './src/screens/PickupScreen';
import ReceiptScreen from './src/screens/ReceiptScreen';
import RatesScreen from './src/screens/RatesScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const TABS = ['today', 'pickup', 'receipt', 'rates', 'settings'];

export default function App() {
  const [locale, setLocale] = useState('en');
  const [digits, setDigits] = useState('latin');
  return (
    <I18nProvider locale={locale} digits={digits}>
      <Shell onChangeLocale={setLocale} onChangeDigits={setDigits} />
    </I18nProvider>
  );
}

function Shell({ onChangeLocale, onChangeDigits }) {
  const { t } = useI18n();
  const [tab, setTab] = useState('today');

  let screen = null;
  if (tab === 'today') screen = <TodayScreen onStartPickup={() => setTab('pickup')} />;
  if (tab === 'pickup') screen = <PickupScreen />;
  if (tab === 'receipt') screen = <ReceiptScreen />;
  if (tab === 'rates') screen = <RatesScreen />;
  if (tab === 'settings') screen = <SettingsScreen onChangeLocale={onChangeLocale} onChangeDigits={onChangeDigits} />;

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.appName}>{t('app.name')}</Text>
      </View>
      <View style={styles.body}>{screen}</View>
      <View style={styles.tabBar}>
        {TABS.map((name) => {
          const label = t(`nav.${name}`);
          const labelSize = label.length > 13 ? 8 : label.length > 10 ? 10 : 13;
          return (
            <Pressable key={name} accessibilityRole="button" onPress={() => setTab(name)} style={styles.tab}>
              <Text style={[styles.tabText, { fontSize: labelSize }, tab === name && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#faf7f2', paddingTop: Platform.OS === 'android' ? 32 : 48 },
  header: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e4ddd2' },
  appName: { fontSize: 17, fontWeight: '700', color: '#2f6b4f' },
  body: { flex: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e4ddd2', backgroundColor: '#fff' },
  tab: { flex: 1, paddingVertical: 12, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 13, color: '#666', textAlign: 'center', flexShrink: 1 },
  tabTextOn: { color: '#2f6b4f', fontWeight: '700' },
});
