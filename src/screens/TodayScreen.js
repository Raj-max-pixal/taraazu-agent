import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';
import day from '../data/sampleDay';

const STATUS_LABELS = { pending: 'Pending', done: 'Done', skipped: 'Skipped' };

export default function TodayScreen({ onStartPickup }) {
  const { t, fmt } = useI18n();
  const doneCount = day.stops.filter((s) => s.status === 'done').length;
  const totalGrams = day.stops.reduce((sum, s) => sum + s.grams, 0);
  const totalPaid = day.stops.reduce((sum, s) => sum + s.paidPaise, 0);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.greeting}>{t('today.greeting', { name: day.agent.firstName })}</Text>
      <Text style={styles.sub}>{t('today.date_label', { date: fmt.relativeDay(day.routeDate, day.today) })}</Text>

      <View style={styles.summary}>
        <Text style={styles.summaryLine}>{t('today.stops_count', { count: day.stops.length })}</Text>
        <Text style={styles.summaryLine}>{t('today.done_count', { count: doneCount })}</Text>
        <Text style={styles.summaryLine}>Total weight: {fmt.weight(totalGrams)}</Text>
        <Text style={styles.summaryLine}>{t('today.total_paid', { amount: fmt.money(totalPaid) })}</Text>
        <Text style={styles.summaryLine}>
          {t('today.ward_month_total', { ward: day.ward, amount: fmt.moneyShort(day.wardMonthTotalPaise) })}
        </Text>
        <Text style={styles.syncLine}>{t('sync.pending', { count: day.syncPending })}</Text>
      </View>

      {day.stops.length === 0 ? (
        <Text style={styles.empty}>No pickups planned for today.</Text>
      ) : (
        day.stops.map((stop) => (
          <View key={stop.id} style={styles.stop}>
            <View style={styles.stopText}>
              <Text style={styles.household}>{stop.household}</Text>
              <Text style={styles.slot}>{t(`today.slot.${stop.slot}`)}</Text>
            </View>
            <Text style={[styles.status, styles[stop.status]]}>{STATUS_LABELS[stop.status]}</Text>
          </View>
        ))
      )}

      <Pressable accessibilityRole="button" style={styles.button} onPress={onStartPickup}>
        <Text style={styles.buttonText}>Start next pickup</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#2b2b2b' },
  sub: { fontSize: 15, color: '#555' },
  summary: { backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 4, borderWidth: 1, borderColor: '#e4ddd2' },
  summaryLine: { fontSize: 15, color: '#2b2b2b' },
  syncLine: { fontSize: 14, color: '#8a5a00', marginTop: 4 },
  empty: { fontSize: 15, color: '#777', paddingVertical: 20 },
  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e4ddd2',
  },
  stopText: { flex: 1, gap: 2 },
  household: { fontSize: 15, fontWeight: '600', color: '#2b2b2b' },
  slot: { fontSize: 13, color: '#666' },
  status: { fontSize: 13, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  pending: { backgroundColor: '#fff4d6', color: '#8a5a00' },
  done: { backgroundColor: '#dff2e6', color: '#1f6b3d' },
  skipped: { backgroundColor: '#eee', color: '#666' },
  button: { backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
