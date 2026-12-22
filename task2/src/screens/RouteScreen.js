// A placeholder for every real screen (PickupStatus, RateCard, ...).
// It shows which screen was opened and with which details, so you and the
// reviewer can see that the link was understood correctly.

import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PARAM_KEYS } from '../links/screens';

export default function RouteScreen({ route }) {
  const keys = PARAM_KEYS[route.screen] || Object.keys(route.params || {});
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.screenName}>{route.screen}</Text>
      <View style={styles.card}>
        {keys.map((key) => {
          const value = route.params ? route.params[key] : null;
          return (
            <View key={key} style={styles.row}>
              <Text style={styles.key}>{key}</Text>
              <Text style={[styles.value, value === null || value === undefined ? styles.empty : null]}>
                {value === null || value === undefined ? 'not given' : String(value)}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.note}>Placeholder screen. The real design comes in a later sprint.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 14 },
  screenName: { fontSize: 14, fontWeight: '700', color: '#2f6b4f', letterSpacing: 0.5 },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e4ddd2' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0ebe3',
  },
  key: { fontSize: 15, color: '#555' },
  value: { fontSize: 15, fontWeight: '700', color: '#2b2b2b' },
  empty: { fontWeight: '400', color: '#999' },
  note: { fontSize: 13, color: '#777' },
});
