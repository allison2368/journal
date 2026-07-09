import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SettingRow } from '@/components/SettingRow';
import { Button } from '@/components/Button';
import { useAuth } from '@/context/AuthContext';
import { updateMlEnabled } from '@/services/auth';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function SettingsScreen() {
  const { profile, signOut, refreshProfile, demoMode } = useAuth();
  const [mlEnabled, setMlEnabled] = useState(profile?.mlEnabled ?? false);
  const [saving, setSaving] = useState(false);

  const toggleMl = async (value: boolean) => {
    if (!profile) return;
    setMlEnabled(value);
    setSaving(true);
    try {
      await updateMlEnabled(profile.uid, value);
      await refreshProfile();
    } catch {
      setMlEnabled(!value);
      Alert.alert('Error', 'Could not update setting');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionHeader}>ACCOUNT</Text>
        <View style={styles.group}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(profile?.displayName ?? profile?.email ?? '?')[0].toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.name}>{profile?.displayName ?? 'User'}</Text>
              <Text style={styles.email}>{profile?.email ?? '—'}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeader}>INTELLIGENCE</Text>
        <View style={styles.group}>
          <SettingRow
            label="Mood Analysis"
            subtitle="Detect your primary emotion using the 8×8 Mood Meter while you write"
            value={mlEnabled}
            onValueChange={toggleMl}
          />
        </View>
        {saving ? <Text style={styles.hint}>Saving…</Text> : null}

        {demoMode ? (
          <>
            <Text style={styles.sectionHeader}>DEVELOPER</Text>
            <View style={styles.group}>
              <Text style={styles.demoNote}>
                Running in demo mode. Add Firebase credentials to .env for cloud sync,
                Google/Facebook sign-in, and remote ML analysis.
              </Text>
            </View>
          </>
        ) : null}

        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          style={styles.signOut}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  back: {
    ...typography.body,
    color: colors.tint,
    width: 80,
  },
  title: {
    ...typography.headline,
    color: colors.label,
  },
  spacer: { width: 80 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 40,
  },
  sectionHeader: {
    ...typography.caption2,
    color: colors.labelTertiary,
    marginTop: spacing.lg,
    marginBottom: 8,
    marginLeft: 4,
  },
  group: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    ...typography.title3,
    color: '#FFF',
  },
  name: {
    ...typography.headline,
    color: colors.label,
  },
  email: {
    ...typography.subhead,
    color: colors.labelTertiary,
    marginTop: 2,
  },
  hint: {
    ...typography.caption1,
    color: colors.labelTertiary,
    textAlign: 'center',
    marginTop: 8,
  },
  demoNote: {
    ...typography.footnote,
    color: colors.labelSecondary,
    padding: 16,
    lineHeight: 20,
  },
  signOut: {
    marginTop: spacing.xl,
  },
});
