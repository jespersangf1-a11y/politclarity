import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { lightColors } from '@/theme/colors';

interface State {
  hasError: boolean;
  error?: Error;
}

interface Props {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.error('App-Fehler:', error, info);
    }
  }

  reset = () => this.setState({ hasError: false, error: undefined });

  render() {
    if (this.state.hasError) {
      return (
        <View style={[styles.wrap, { backgroundColor: lightColors.bgPrimary }]}>
          <View style={styles.inner}>
            <Text style={[styles.title, { color: lightColors.textPrimary }]}>Etwas ist schiefgelaufen</Text>
            <Text style={[styles.body, { color: lightColors.textSecondary }]}>
              Ein unerwarteter Fehler ist aufgetreten. Versuche es erneut.
            </Text>
            {__DEV__ && this.state.error ? (
              <Text style={[styles.dev, { color: lightColors.textTertiary }]}>{this.state.error.message}</Text>
            ) : null}
            <Pressable
              onPress={this.reset}
              style={[styles.btn, { backgroundColor: lightColors.textPrimary }]}
              accessibilityRole="button"
              accessibilityLabel="Erneut versuchen"
            >
              <Text style={[styles.btnText, { color: lightColors.bgPrimary }]}>Erneut versuchen</Text>
            </Pressable>
          </View>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  inner: { maxWidth: 420 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, marginBottom: 12 },
  body: { fontSize: 15, lineHeight: 23, marginBottom: 16 },
  dev: { fontSize: 12, marginBottom: 16, fontFamily: 'Courier' },
  btn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, alignSelf: 'flex-start' },
  btnText: { fontSize: 14, fontWeight: '500' },
});
