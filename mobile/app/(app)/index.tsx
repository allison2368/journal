import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryCard } from '@/components/EntryCard';
import { useAuth } from '@/context/AuthContext';
import { useEntries } from '@/hooks/useEntries';
import { createEntryId } from '@/services/entries';
import { colors, spacing, typography } from '@/constants/theme';

export default function JournalListScreen() {
  const { user, profile, demoMode } = useAuth();
  const { entries, loading, refresh } = useEntries(user?.uid);

  const openNewEntry = () => {
    const id = createEntryId();
    router.push(`/(app)/entry/${id}?new=1`);
  };

  const greeting = profile?.displayName?.split(' ')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {greeting}</Text>
          <Text style={styles.title}>Journal</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(app)/settings')} style={styles.settingsBtn}>
          <Text style={styles.settingsIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      {demoMode ? (
        <View style={styles.demoPill}>
          <Text style={styles.demoPillText}>Local demo mode</Text>
        </View>
      ) : null}

      {loading && entries.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.tint} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No entries yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap the button below to write your first journal entry.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <EntryCard entry={item} onPress={() => router.push(`/(app)/entry/${item.id}`)} />
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openNewEntry} activeOpacity={0.85}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  greeting: {
    ...typography.subhead,
    color: colors.labelTertiary,
  },
  title: {
    ...typography.largeTitle,
    color: colors.label,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    fontSize: 20,
  },
  demoPill: {
    alignSelf: 'center',
    backgroundColor: colors.fill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  demoPillText: {
    ...typography.caption1,
    color: colors.labelTertiary,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    ...typography.title3,
    color: colors.label,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.labelTertiary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: '#FFF',
    fontWeight: '300',
    marginTop: -2,
  },
});
