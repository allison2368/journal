import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import {
  signInWithEmail,
  signInWithGoogle,
  signInWithFacebook,
  useGoogleAuth,
  useFacebookAuth,
  isDemoMode,
} from '@/services/auth';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing, typography } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { demoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [googleRequest, googleResponse, promptGoogle] = useGoogleAuth();
  const [fbRequest, fbResponse, promptFacebook] = useFacebookAuth();

  React.useEffect(() => {
    if (googleResponse?.type === 'success') {
      const idToken = googleResponse.params.id_token;
      if (idToken) handleGoogle(idToken);
    }
  }, [googleResponse]);

  React.useEffect(() => {
    if (fbResponse?.type === 'success') {
      const token = fbResponse.params.access_token;
      if (token) handleFacebook(token);
    }
  }, [fbResponse]);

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

  const handleGoogle = async (idToken: string) => {
    setLoading(true);
    try {
      await signInWithGoogle(idToken);
      router.replace('/(app)');
    } catch (e) {
      Alert.alert('Google Sign In', e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFacebook = async (token: string) => {
    setLoading(true);
    try {
      await signInWithFacebook(token);
      router.replace('/(app)');
    } catch (e) {
      Alert.alert('Facebook Sign In', e instanceof Error ? e.message : 'Failed');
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
                Demo mode — configure Firebase in .env to enable cloud sync & OAuth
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

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.social}>
            <Button
              title="Google"
              variant="social"
              onPress={() => {
                if (demoMode) {
                  handleDemoLogin();
                  return;
                }
                promptGoogle();
              }}
              disabled={!demoMode && !googleRequest}
              loading={loading}
            />
            <View style={styles.socialGap} />
            <Button
              title="Facebook"
              variant="social"
              onPress={() => {
                if (demoMode) {
                  handleDemoLogin();
                  return;
                }
                promptFacebook();
              }}
              disabled={!demoMode && !fbRequest}
              loading={loading}
            />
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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  divider: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  dividerText: {
    ...typography.footnote,
    color: colors.labelTertiary,
    marginHorizontal: 12,
  },
  social: { marginBottom: spacing.md },
  socialGap: { height: 10 },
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
