import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n/I18nContext';

// Language names are always written in their own script, so they are not translated.
const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'gu', name: 'ગુજરાતી' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'xx', name: 'Pseudo (testing)' },
];
const DIGIT_OPTIONS = ['latin', 'native'];

export default function SettingsScreen({ onChangeLocale, onChangeDigits }) {
  const { t, locale, digits } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.heading}>{t('settings.title')}</Text>

      <Text style={styles.label}>{t('settings.language')}</Text>
      <View style={styles.chips}>
        {LANGUAGES.map((lang) => (
          <Pressable
            key={lang.code}
            accessibilityRole="button"
            onPress={() => onChangeLocale(lang.code)}
            style={[styles.chip, locale === lang.code && styles.chipOn]}
          >
            <Text style={[styles.chipText, locale === lang.code && styles.chipTextOn]}>{lang.name}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>{t('settings.digits')}</Text>
      <View style={styles.chips}>
        {DIGIT_OPTIONS.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            onPress={() => onChangeDigits(option)}
            style={[styles.chip, digits === option && styles.chipOn]}
          >
            <Text style={[styles.chipText, digits === option && styles.chipTextOn]}>{t(`settings.digits.${option}`)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.meta}>{t('settings.version', { version: '3.0.0' })}</Text>
      <Text style={styles.meta}>{t('settings.help')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  heading: { fontSize: 22, fontWeight: '700', color: '#2b2b2b' },
  label: { fontSize: 14, fontWeight: '700', color: '#555', marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: '#cfc6b8', backgroundColor: '#fff' },
  chipOn: { backgroundColor: '#2f6b4f', borderColor: '#2f6b4f' },
  chipText: { fontSize: 15, color: '#2b2b2b' },
  chipTextOn: { color: '#fff', fontWeight: '700' },
  meta: { fontSize: 14, color: '#555', marginTop: 6 },
});
