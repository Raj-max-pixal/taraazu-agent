import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';
import day from '../data/sampleDay';
import { receiptTotals } from '../data/receiptMath';

export default function ReceiptScreen() {
  const { t, fmt } = useI18n();
  const p = day.pickup;
  const totals = receiptTotals(p.lines, day.rates.items, p.mode);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.heading}>{t('receipt.title')}</Text>
      <Text style={styles.meta}>{t('receipt.number', { number: p.receiptNo })}</Text>
      <Text style={styles.meta}>{t('receipt.date', { date: fmt.date(p.date) })}</Text>
      <Text style={styles.meta}>{t('receipt.agent', { agent: day.agent.code })}</Text>

      <View style={styles.headRow}>
        <Text style={[styles.cell, styles.cellItem, styles.colHead]}>{t('receipt.col_item')}</Text>
        <Text style={[styles.cell, styles.cellWeight, styles.colHead]}>{t('receipt.col_weight')}</Text>
        <Text style={[styles.cell, styles.cellRate, styles.colHead]}>{t('receipt.col_rate')}</Text>
        <Text style={[styles.cell, styles.colHead]}>{t('receipt.col_amount')}</Text>
      </View>
      {totals.rows.map((row) => (
        <View key={row.code} style={styles.row}>
          <Text style={[styles.cell, styles.cellItem]}>{t(`item.${row.code}`)}</Text>
          <Text style={[styles.cell, styles.cellWeight]}>{row.unit === 'kg' ? fmt.weight(row.grams) : String(row.pieces)}</Text>
          <Text style={[styles.cell, styles.cellRate]}>
            {fmt.money(row.ratePaise)} {row.unit === 'kg' ? t('rates.per_kg') : t('rates.per_piece')}
          </Text>
          <Text style={styles.cell}>{fmt.money(row.amountPaise)}</Text>
        </View>
      ))}

      <View style={styles.sumRow}>
        <Text style={styles.sumLabel}>{t('receipt.subtotal')}</Text>
        <Text style={styles.sumValue}>{fmt.money(totals.subtotal)}</Text>
      </View>
      <View style={styles.sumRow}>
        <Text style={styles.sumLabel}>{t('receipt.rounding')}</Text>
        <Text style={styles.sumValue}>{fmt.money(totals.rounding)}</Text>
      </View>
      <View style={styles.totalRow}>
        <Text style={styles.totalText}>
          {t('receipt.total_paid')}: {fmt.money(totals.total)}
        </Text>
      </View>
      <Text style={styles.meta}>{t('receipt.paid_by', { mode: t(`pickup.mode.${p.mode}`) })}</Text>

      <Pressable accessibilityRole="button" style={styles.button}>
        <Text style={styles.buttonText}>{t('receipt.share')}</Text>
      </Pressable>
      <Text style={styles.footer}>{t('receipt.footer')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 6 },
  heading: { fontSize: 22, fontWeight: '700', color: '#2b2b2b', marginBottom: 4 },
  meta: { fontSize: 14, color: '#555' },
  headRow: { flexDirection: 'row', gap: 6, marginTop: 10, borderBottomWidth: 1, borderBottomColor: '#cfc6b8', paddingBottom: 4 },
  row: { flexDirection: 'row', gap: 6, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0ebe3' },
  cell: { flex: 1, fontSize: 13, color: '#2b2b2b', flexShrink: 1 },
  cellItem: { flex: 1.4 },
  cellWeight: { flex: 0.9 },
  cellRate: { flex: 1.3 },
  colHead: { fontWeight: '700', color: '#555' },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  sumLabel: { fontSize: 14, color: '#555' },
  sumValue: { fontSize: 14, color: '#2b2b2b' },
  totalRow: { alignSelf: 'flex-end', marginTop: 6 },
  totalText: { fontSize: 18, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
  button: { backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { fontSize: 12, color: '#777', marginTop: 10, lineHeight: 18 },
});
