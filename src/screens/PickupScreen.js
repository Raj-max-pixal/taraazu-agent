import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';
import day from '../data/sampleDay';
import { receiptTotals } from '../data/receiptMath';

const MODES = ['cash', 'upi'];

export default function PickupScreen() {
  const { t, fmt } = useI18n();
  const [mode, setMode] = useState(day.pickup.mode);
  const totals = receiptTotals(day.pickup.lines, day.rates.items, mode);

  function confirmPay() {
    Alert.alert(t('pickup.confirm', { amount: fmt.money(totals.total), household: day.pickup.household }), '', [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.ok') },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>{t('pickup.title')}</Text>
      <Text style={styles.sub}>
        {day.pickup.household} · {t('pickup.ward', { ward: day.pickup.ward })}
      </Text>
      <Text style={styles.count}>{t('pickup.items_count', { count: totals.rows.length })}</Text>

      {totals.rows.map((row) => (
        <View key={row.code} style={styles.line}>
          <Text style={styles.item}>{t(`item.${row.code}`)}</Text>
          {row.unit === 'kg' ? (
            <TextInput
              style={styles.input}
              defaultValue={String(row.grams)}
              keyboardType="number-pad"
              placeholder={t('pickup.weight_hint')}
              accessibilityLabel={t('pickup.weight_label')}
            />
          ) : (
            <Text style={styles.pieces}>
              {t('pickup.pieces_label')}: {row.pieces}
            </Text>
          )}
          <Text style={styles.amount}>{fmt.money(row.amountPaise)}</Text>
        </View>
      ))}

      <Pressable accessibilityRole="button" style={styles.secondary}>
        <Text style={styles.secondaryText}>{t('pickup.add_item')}</Text>
      </Pressable>

      <Text style={styles.label}>{t('pickup.payment_mode')}</Text>
      <View style={styles.modes}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            accessibilityRole="button"
            onPress={() => setMode(m)}
            style={[styles.mode, mode === m && styles.modeOn]}
          >
            <Text style={[styles.modeText, mode === m && styles.modeTextOn]}>{t(`pickup.mode.${m}`)}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{t('pickup.total')}</Text>
        <Text style={styles.totalValue}>{fmt.money(totals.total)}</Text>
      </View>

      <Pressable accessibilityRole="button" style={styles.saveButton} onPress={confirmPay}>
        <Text style={styles.saveText}>{t('pickup.save_pay')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  heading: { fontSize: 22, fontWeight: '700', color: '#2b2b2b' },
  sub: { fontSize: 15, color: '#555' },
  count: { fontSize: 14, color: '#666' },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e4ddd2',
  },
  item: { flex: 1, fontSize: 15, color: '#2b2b2b' },
  input: { width: 90, borderWidth: 1, borderColor: '#cfc6b8', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  pieces: { width: 90, flexShrink: 1, fontSize: 14, color: '#444' },
  amount: { minWidth: 84, flexShrink: 1, textAlign: 'right', fontSize: 15, fontWeight: '600' },
  secondary: { borderWidth: 1, borderColor: '#2f6b4f', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  secondaryText: { color: '#2f6b4f', fontWeight: '700', fontSize: 15 },
  label: { fontSize: 14, fontWeight: '700', color: '#555', marginTop: 6 },
  modes: { flexDirection: 'row', gap: 8 },
  mode: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: '#cfc6b8' },
  modeOn: { backgroundColor: '#2f6b4f', borderColor: '#2f6b4f' },
  modeText: { fontSize: 15, color: '#2b2b2b' },
  modeTextOn: { color: '#fff', fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  totalLabel: { fontSize: 17, fontWeight: '700' },
  totalValue: { fontSize: 17, fontWeight: '700' },
  saveButton: { alignSelf: 'flex-end', backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24, alignItems: 'center' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
