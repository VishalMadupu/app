import { StyleSheet, View, TextInput as RNTextInput, Platform } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface WebDatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
  maximumDate?: Date;
  minimumDate?: Date;
}

export function WebDatePicker({ 
  value, 
  onChange, 
  placeholder = 'Select date',
  maximumDate,
  minimumDate 
}: WebDatePickerProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={styles.container}>
      <input
        type="date"
        value={formatDateForInput(value)}
        max={maximumDate ? formatDateForInput(maximumDate) : undefined}
        min={minimumDate ? formatDateForInput(minimumDate) : undefined}
        onChange={(e) => {
          const newDate = new Date(e.target.value);
          if (!isNaN(newDate.getTime())) {
            onChange(newDate);
          }
        }}
        style={{
          width: '100%',
          padding: 14,
          fontSize: 16,
          borderRadius: 12,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.background,
          color: colors.text,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      />
    </View>
  );
}

interface OptionalWebDatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  maximumDate?: Date;
  minimumDate?: Date;
}

export function OptionalWebDatePicker({ 
  value, 
  onChange, 
  placeholder = 'Select date (optional)',
  maximumDate,
  minimumDate 
}: OptionalWebDatePickerProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={styles.container}>
      <input
        type="date"
        value={value ? formatDateForInput(value) : ''}
        max={maximumDate ? formatDateForInput(maximumDate) : undefined}
        min={minimumDate ? formatDateForInput(minimumDate) : undefined}
        onChange={(e) => {
          if (!e.target.value) {
            onChange(null);
          } else {
            const newDate = new Date(e.target.value);
            if (!isNaN(newDate.getTime())) {
              onChange(newDate);
            }
          }
        }}
        style={{
          width: '100%',
          padding: 14,
          fontSize: 16,
          borderRadius: 12,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.background,
          color: value ? colors.text : colors.icon,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
