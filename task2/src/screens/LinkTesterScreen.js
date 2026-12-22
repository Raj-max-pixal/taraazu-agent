// A developer screen: paste any link, or tap one of the samples, and see where it goes.
// You will use it for your screen recording. This file is complete, but you may
// add more sample links if you like.

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const SAMPLES = [
  'https://taraazu.example/p/TZ-204517',
  'taraazu.example/p/tz204517.',
  'https://tzu.example/r204517?s=4',
  'taraazu://pickup?id=31876',
  'https://taraazu.example/rates/w7?lang=gu',
  'https://taraazu.example/book?ward=12&slot=Evening',
  'https://taraazu.example@pay-later.test/p/TZ-204517',
  'https://taraazu.example/p/TZ-204517/cancel',
];

export default function LinkTesterScreen({ onOpen }) {
  const [text, setText] = useState('');
  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Paste a link</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="https://taraazu.example/p/TZ-..."
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
      <Pressable accessibilityRole="button" style={styles.button} onPress={() => onOpen(text)}>
        <Text style={styles.buttonText}>Open this link</Text>
      </Pressable>
      <Text style={styles.label}>Or tap a sample</Text>
      {SAMPLES.map((link) => (
        <Pressable key={link} accessibilityRole="button" style={styles.sample} onPress={() => onOpen(link)}>
          <Text style={styles.sampleText}>{link}</Text>
        </Pressable>
      ))}
      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 10 },
  label: { fontSize: 14, fontWeight: '700', color: '#555', marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#cfc6b8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  button: { backgroundColor: '#2f6b4f', borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  sample: { backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e4ddd2', padding: 12 },
  sampleText: { fontSize: 14, color: '#2b2b2b' },
  spacer: { height: 40 },
});
