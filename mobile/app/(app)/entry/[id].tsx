import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SaveIndicator } from '@/components/SaveIndicator';
import { MoodMeterGrid } from '@/components/MoodMeterGrid';
import { useAuth } from '@/context/AuthContext';
import { useAutoSave } from '@/hooks/useAutoSave';
import { fetchEntry } from '@/services/entries';
import { analyzeSentiment } from '@/services/sentiment';
import { colors, spacing, typography } from '@/constants/theme';
import type { SentimentResult } from '@/types';

export default function EntryEditorScreen() {
  const { id, new: isNew } = useLocalSearchParams<{ id: string; new?: string }>();
  const { user, profile, refreshProfile } = useAuth();
  const userId = user?.uid ?? '';

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [createdAt, setCreatedAt] = useState<number | undefined>(
    isNew ? Date.now() : undefined,
  );
  const [loaded, setLoaded] = useState(false);
  const [sentiment, setSentiment] = useState<SentimentResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const analyzeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mlEnabled = profile?.mlEnabled ?? false;

  const autoSave = useAutoSave(userId, id, title, body, {
    createdAt,
    emotion: sentiment?.emotion,
    moodRow: sentiment?.row,
    moodCol: sentiment?.col,
    sentimentEnabled: mlEnabled,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!userId || !id) return;

      const draft = await autoSave.restoreDraft();
      const saved = await fetchEntry(userId, id);

      if (cancelled) return;

      const draftIsNewer =
        draft && saved ? draft.updatedAt > saved.updatedAt : Boolean(draft && !saved);

      if (draftIsNewer && draft) {
        setTitle(draft.title);
        setBody(draft.body);
      } else if (saved) {
        setTitle(saved.title);
        setBody(saved.body);
        setCreatedAt(saved.createdAt);
        if (saved.emotion && saved.moodRow !== undefined && saved.moodCol !== undefined) {
          setSentiment({
            emotion: saved.emotion,
            row: saved.moodRow,
            col: saved.moodCol,
            valence: 0,
            arousal: 0,
            confidence: 1,
            quadrant: 'green',
            color: colors.moodGreen,
          });
        }
      }

      setLoaded(true);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [userId, id]);

  const runAnalysis = useCallback(
    async (text: string) => {
      if (!mlEnabled || text.trim().length < 8) {
        setSentiment(null);
        return;
      }
      setAnalyzing(true);
      try {
        const result = await analyzeSentiment(text);
        setSentiment(result);
      } finally {
        setAnalyzing(false);
      }
    },
    [mlEnabled],
  );

  useEffect(() => {
    if (!loaded || !mlEnabled) {
      if (!mlEnabled) setSentiment(null);
      return;
    }
    if (analyzeTimer.current) clearTimeout(analyzeTimer.current);
    analyzeTimer.current = setTimeout(() => runAnalysis(body), 1200);
    return () => {
      if (analyzeTimer.current) clearTimeout(analyzeTimer.current);
    };
  }, [body, mlEnabled, loaded, runAnalysis]);

  useEffect(() => {
    refreshProfile();
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
            <Text style={styles.back}>← Journal</Text>
          </TouchableOpacity>
          <SaveIndicator
            saving={autoSave.saving}
            lastSaved={autoSave.lastSaved}
            dirty={autoSave.dirty}
          />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.editor}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.labelTertiary}
            multiline
          />
          <TextInput
            style={styles.bodyInput}
            value={body}
            onChangeText={setBody}
            placeholder="Start writing…"
            placeholderTextColor={colors.labelQuaternary}
            multiline
            textAlignVertical="top"
          />

          {mlEnabled ? (
            <View style={styles.sentimentSection}>
              <Text style={styles.sectionLabel}>Mood Meter</Text>
              {analyzing ? (
                <Text style={styles.analyzing}>Analyzing emotion…</Text>
              ) : sentiment ? (
                <>
                  <MoodMeterGrid
                    activeRow={sentiment.row}
                    activeCol={sentiment.col}
                    compact
                  />
                  <Text style={styles.confidence}>
                    Confidence: {Math.round(sentiment.confidence * 100)}%
                  </Text>
                </>
              ) : (
                <Text style={styles.analyzing}>
                  Write a few words to detect your mood
                </Text>
              )}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.backgroundSecondary },
  flex: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  back: {
    ...typography.body,
    color: colors.tint,
  },
  editor: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 40,
    flexGrow: 1,
  },
  titleInput: {
    ...typography.title1,
    color: colors.label,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    padding: 0,
  },
  bodyInput: {
    ...typography.body,
    color: colors.label,
    lineHeight: 26,
    minHeight: 300,
    padding: 0,
  },
  sentimentSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
    alignItems: 'center',
  },
  sectionLabel: {
    ...typography.headline,
    color: colors.label,
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  analyzing: {
    ...typography.subhead,
    color: colors.labelTertiary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  confidence: {
    ...typography.caption1,
    color: colors.labelTertiary,
    marginTop: 8,
  },
});
