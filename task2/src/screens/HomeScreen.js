import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen({ onOpenTester }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Taraazu Home (fictional)</Text>
      <Text style={styles.text}>
        Book dry-waste pickups, see the rates in your ward and track your agent. In Task 2 the real screens are
        placeholders. What matters is that every link opens the right one.
      </Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={onOpenTester}>
        <Text style={styles.buttonText}>Open the link tester</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 16 },
  heading: { fontSize: 22, fontWeight: '700', color: '#2b2b2b' },
  text: { fontSize: 16, lineHeight: 23, color: '#444' },
  button: { backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
