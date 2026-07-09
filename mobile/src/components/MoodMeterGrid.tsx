import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MOOD_GRID, getQuadrant } from '@/constants/moodMeter';
import { colors, radius, typography } from '@/constants/theme';

type Props = {
  activeRow?: number;
  activeCol?: number;
  compact?: boolean;
};

const QUADRANT_BG: Record<string, string> = {
  red: 'rgba(255, 107, 107, 0.15)',
  yellow: 'rgba(255, 217, 61, 0.2)',
  blue: 'rgba(77, 150, 255, 0.15)',
  green: 'rgba(107, 203, 119, 0.15)',
};

export function MoodMeterGrid({ activeRow, activeCol, compact }: Props) {
  const cellSize = compact ? 28 : 36;

  return (
    <View style={styles.container}>
      <View style={styles.axisLabels}>
        <Text style={styles.axisLabel}>High Energy</Text>
        <Text style={styles.axisLabel}>Low Energy</Text>
      </View>
      <View style={styles.gridWrapper}>
        {MOOD_GRID.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((emotion, c) => {
              const isActive = activeRow === r && activeCol === c;
              const quadrant = getQuadrant(r, c);
              return (
                <View
                  key={`${r}-${c}`}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: QUADRANT_BG[quadrant],
                    },
                    isActive && styles.cellActive,
                  ]}
                >
                  {isActive ? (
                    <View style={[styles.activeDot, { backgroundColor: getDotColor(quadrant) }]} />
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.bottomLabels}>
        <Text style={styles.axisLabelHorizontal}>Unpleasant</Text>
        <Text style={styles.axisLabelHorizontal}>Pleasant</Text>
      </View>
      {activeRow !== undefined && activeCol !== undefined ? (
        <Text style={styles.emotionLabel}>{MOOD_GRID[activeRow][activeCol]}</Text>
      ) : null}
    </View>
  );
}

function getDotColor(quadrant: string): string {
  const map: Record<string, string> = {
    red: colors.moodRed,
    yellow: colors.moodYellow,
    blue: colors.moodBlue,
    green: colors.moodGreen,
  };
  return map[quadrant] ?? colors.tint;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  axisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  axisLabel: {
    ...typography.caption2,
    color: colors.labelTertiary,
  },
  gridWrapper: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellActive: {
    borderWidth: 2,
    borderColor: colors.label,
  },
  activeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bottomLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  axisLabelHorizontal: {
    ...typography.caption2,
    color: colors.labelTertiary,
  },
  emotionLabel: {
    ...typography.title3,
    color: colors.label,
    marginTop: 12,
  },
});
