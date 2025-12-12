import { StyleSheet, View, TextInput, TextInputProps, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface FormInputProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
}

export function FormInput({ label, hint, error, style, ...props }: FormInputProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <View style={styles.container}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.background,
            borderColor: error ? colors.danger : colors.border,
            color: colors.text,
          },
          style,
        ]}
        placeholderTextColor={colors.icon}
        {...props}
      />
      {hint && !error && (
        <ThemedText style={[styles.hint, { color: colors.icon }]}>{hint}</ThemedText>
      )}
      {error && (
        <ThemedText style={[styles.hint, { color: colors.danger }]}>{error}</ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
  },
});
