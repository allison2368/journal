import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, shadows, typography } from '@/constants/theme';
import type { JournalEntry } from '@/types';

type Props = {
  entry: JournalEntry;
  onPress: () => void;
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  if (sameDay) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function EntryCard({ entry, onPress }: Props) {
  const preview = entry.body.trim().slice(0, 120) || 'No content yet';
  const title = entry.title.trim() || 'Untitled';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.date}>{formatDate(entry.updatedAt)}</Text>
      </View>
      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>
      {entry.emotion ? (
        <View style={styles.emotionBadge}>
          <View style={[styles.emotionDot, { backgroundColor: getEmotionColor(entry) }]} />
          <Text style={styles.emotionText}>{entry.emotion}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

function getEmotionColor(entry: JournalEntry): string {
  const quadrantColors: Record<string, string> = {
    red: colors.moodRed,
    yellow: colors.moodYellow,
    blue: colors.moodBlue,
    green: colors.moodGreen,
  };
  if (entry.moodRow !== undefined && entry.moodCol !== undefined) {
    const highEnergy = entry.moodRow < 4;
    const pleasant = entry.moodCol >= 4;
    if (highEnergy && !pleasant) return quadrantColors.red;
    if (highEnergy && pleasant) return quadrantColors.yellow;
    if (!highEnergy && !pleasant) return quadrantColors.blue;
    return quadrantColors.green;
  }
  return colors.tint;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    ...typography.headline,
    color: colors.label,
    flex: 1,
    marginRight: 8,
  },
  date: {
    ...typography.caption1,
    color: colors.labelTertiary,
  },
  preview: {
    ...typography.subhead,
    color: colors.labelSecondary,
    lineHeight: 20,
  },
  emotionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: colors.fill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  emotionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  emotionText: {
    ...typography.caption1,
    color: colors.labelSecondary,
    fontWeight: '600',
  },
});
