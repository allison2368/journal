import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, typography } from '@/constants/theme';

type Props = {
  saving: boolean;
  lastSaved: number | null;
  dirty: boolean;
};

export function SaveIndicator({ saving, lastSaved, dirty }: Props) {
  if (saving) {
    return (
      <View style={styles.row}>
        <ActivityIndicator size="small" color={colors.labelTertiary} />
        <Text style={styles.text}>Saving…</Text>
      </View>
    );
  }

  if (dirty) {
    return <Text style={styles.text}>Unsaved changes</Text>;
  }

  if (lastSaved) {
    return <Text style={styles.text}>Saved</Text>;
  }

  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    ...typography.caption1,
    color: colors.labelTertiary,
  },
});
