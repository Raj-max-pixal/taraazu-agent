// Shown when a link cannot be opened (docs/link_spec.md, "LinkProblem screen").
//
// - friendly message for the reason (PROBLEM_MESSAGES in src/links/screens.js)
// - for foreign_host, also the safety line in bold; the foreign link itself is
//   never shown as a button or a tappable link, and never opened anywhere
// - the reason code in small grey text, so support staff can read it on a screenshot
// - exactly one button: "Go to Home"

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PROBLEM_MESSAGES } from '../links/screens';

export default function LinkProblemScreen({ reason, onGoHome }) {
  const message = PROBLEM_MESSAGES[reason] || PROBLEM_MESSAGES.malformed;
  return (
    <View style={styles.wrap}>
      <Text style={styles.icon}>!</Text>
      <Text style={styles.message}>{message}</Text>
      {reason === 'foreign_host' ? (
        <Text style={styles.safetyLine}>
          Taraazu links always start with taraazu.example or tzu.example.
        </Text>
      ) : null}
      <Text style={styles.reasonCode}>Code: {reason}</Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={onGoHome}>
        <Text style={styles.buttonText}>Go to Home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 16 },
  icon: { fontSize: 30, fontWeight: '700', color: '#b5562f', textAlign: 'center' },
  message: { fontSize: 17, lineHeight: 24, color: '#2b2b2b' },
  safetyLine: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: '#2b2b2b' },
  reasonCode: { fontSize: 11, color: '#8a8a8a' },
  button: { backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
