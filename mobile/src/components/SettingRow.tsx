import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { colors, radius, typography } from '@/constants/theme';

type Props = {
  label: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
};

export function SettingRow({ label, subtitle, value, onValueChange }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.textCol}>
        <Text style={styles.label}>{label}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.fillSecondary, true: colors.tint }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.md,
    marginBottom: 1,
  },
  textCol: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    ...typography.body,
    color: colors.label,
  },
  subtitle: {
    ...typography.footnote,
    color: colors.labelTertiary,
    marginTop: 2,
  },
});
