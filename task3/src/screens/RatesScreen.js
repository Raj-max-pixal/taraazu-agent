import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';
import day from '../data/sampleDay';

export default function RatesScreen() {
  const { t, fmt } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.heading}>{t('rates.title')}</Text>
      <Text style={styles.meta}>{t('rates.effective', { date: fmt.date(day.rates.effectiveFrom) })}</Text>
      <Text style={styles.meta}>{t('rates.updated', { when: fmt.relativeDay(day.rates.updatedOn, day.today) })}</Text>
      {day.rates.items.map((item) => (
        <View key={item.code} style={styles.row}>
          <Text style={styles.item}>{t(`item.${item.code}`)}</Text>
          <View style={styles.priceBox}>
            <Text style={styles.price}>{fmt.money(item.paise)}</Text>
            <Text style={styles.unit}>{item.unit === 'kg' ? t('rates.per_kg') : t('rates.per_piece')}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.note}>{t('rates.ward_note', { count: 19 })}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 8 },
  heading: { fontSize: 22, fontWeight: '700', color: '#2b2b2b' },
  meta: { fontSize: 14, color: '#555' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e4ddd2',
  },
  item: { flex: 1, fontSize: 15, color: '#2b2b2b' },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 16, fontWeight: '700', color: '#2b2b2b' },
  unit: { fontSize: 12, color: '#666' },
  note: { fontSize: 13, color: '#777', marginTop: 6 },
});
