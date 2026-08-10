import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, spacing } from '@/theme/useTheme';
import { Button } from './ui/Button';

function ErrorFallback({ onReset, message }: { onReset: () => void; message?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bgPrimary }]}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Etwas ist schiefgelaufen</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Ein unerwarteter Fehler ist aufgetreten. Versuche es erneut.
        </Text>
        {message ? <Text style={[styles.dev, { color: colors.textTertiary }]}>{message}</Text> : null}
        <Button label="Erneut versuchen" onPress={onReset} accessibilityLabel="Erneut versuchen" />
      </View>
    </View>
  );
}

interface State { hasError: boolean; error?: Error; }
interface Props { children: React.ReactNode; }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (__DEV__) { console.error('App-Fehler:', error, info); }
  }
  reset = () => this.setState({ hasError: false, error: undefined });
  render() {
    if (this.state.hasError) {
      return <ErrorFallback onReset={this.reset} message={__DEV__ ? this.state.error?.message : undefined} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  inner: { maxWidth: 420 },
  title: { ...typography.title, marginBottom: spacing.md },
  body: { ...typography.body, marginBottom: spacing.lg },
  dev: { ...typography.small, marginBottom: spacing.lg, fontFamily: 'Courier' },
});
