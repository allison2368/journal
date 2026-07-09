import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { signInWithEmail } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, typography } from '@/constants/theme';

export default function LoginScreen() {
  const { demoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      router.replace('/(app)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      await signInWithEmail('demo@journal.app', 'demo');
      router.replace('/(app)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <Text style={styles.appName}>Journal</Text>
            <Text style={styles.tagline}>Your thoughts, beautifully preserved.</Text>
          </View>

          {demoMode ? (
            <View style={styles.demoBanner}>
              <Text style={styles.demoText}>
                Demo mode — configure Firebase in .env to save your email and entries to the cloud
              </Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="••••••••"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button title="Sign In" onPress={handleEmailLogin} loading={loading} />
          </View>

          {demoMode ? (
            <Button
              title="Try Demo"
              variant="secondary"
              onPress={handleDemoLogin}
              style={styles.demoBtn}
            />
          ) : null}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity>
                <Text style={styles.link}> Sign Up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    justifyContent: 'center',
  },
  hero: {
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
  },
  appName: {
    ...typography.largeTitle,
    color: colors.label,
  },
  tagline: {
    ...typography.body,
    color: colors.labelTertiary,
    marginTop: 8,
  },
  demoBanner: {
    backgroundColor: colors.fill,
    borderRadius: 12,
    padding: 12,
    marginBottom: spacing.md,
  },
  demoText: {
    ...typography.footnote,
    color: colors.labelSecondary,
    textAlign: 'center',
  },
  form: { marginBottom: spacing.md },
  error: {
    ...typography.footnote,
    color: colors.destructive,
    marginBottom: 12,
    marginLeft: 4,
  },
  demoBtn: { marginTop: 4 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    ...typography.subhead,
    color: colors.labelTertiary,
  },
  link: {
    ...typography.subhead,
    color: colors.tint,
    fontWeight: '600',
  },
});
