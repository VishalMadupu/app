import { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { WebDatePicker, OptionalWebDatePicker } from '@/components/web-date-picker';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLoanStore } from '@/store/loan-store';
import { formatCurrency } from '@/utils/interest-calculator';

export default function AddLoanScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const [name, setName] = useState('');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('1');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  
  const { addLoan, loans, getTotalInterest, getTotalPrincipal } = useLoanStore();
  
  const formatDateDisplay = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };
  
  const formatDateForStore = (date: Date) => {
    return date.toISOString().split('T')[0];
  };
  
  const onStartDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };
  
  const onEndDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };
  
  const handleAddLoan = () => {
    const amount = parseFloat(principal);
    const rateValue = parseFloat(rate);
    
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter borrower name');
      return;
    }
    
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid principal amount');
      return;
    }
    
    if (isNaN(rateValue) || rateValue < 1 || rateValue > 100) {
      Alert.alert('Invalid Rate', 'Please enter a valid interest rate (1-100%)');
      return;
    }
    
    addLoan(
      name.trim(), 
      amount, 
      rateValue, 
      formatDateForStore(startDate), 
      endDate ? formatDateForStore(endDate) : undefined
    );
    
    // Reset form
    setName('');
    setPrincipal('');
    setRate('1');
    setStartDate(new Date());
    setEndDate(null);
    
    Alert.alert('Success! ✓', 'Loan entry added successfully');
  };
  
  const totalInterest = getTotalInterest();
  const totalPrincipal = getTotalPrincipal();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={[styles.header, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
              <IconSymbol name="indianrupeesign.circle.fill" size={40} color={colors.primary} />
            </View>
            <View style={styles.headerText}>
              <ThemedText type="title" style={styles.title}>Interest Calculator</ThemedText>
              <ThemedText style={[styles.subtitle, { color: colors.icon }]}>
                Add new loan entry
              </ThemedText>
            </View>
          </View>

          {/* Form Card */}
          <ThemedView style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Loan Details</ThemedText>
            
            {/* Borrower Name */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Borrower Name *</ThemedText>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.background, 
                  borderColor: colors.border,
                  color: colors.text 
                }]}
                placeholder="Enter borrower's name"
                placeholderTextColor={colors.icon}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Principal & Rate Row */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.flex1]}>
                <ThemedText style={styles.label}>Principal (₹) *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background, 
                    borderColor: colors.border,
                    color: colors.text 
                  }]}
                  placeholder="Amount"
                  placeholderTextColor={colors.icon}
                  keyboardType="numeric"
                  value={principal}
                  onChangeText={setPrincipal}
                />
              </View>
              <View style={styles.rowGap} />
              <View style={[styles.inputGroup, styles.flex1]}>
                <ThemedText style={styles.label}>Rate (%/month) *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background, 
                    borderColor: colors.border,
                    color: colors.text 
                  }]}
                  placeholder="1-100"
                  placeholderTextColor={colors.icon}
                  keyboardType="numeric"
                  value={rate}
                  onChangeText={setRate}
                />
              </View>
            </View>

            <ThemedText type="subtitle" style={[styles.sectionTitle, styles.sectionTitleSpaced]}>
              Date Range
            </ThemedText>

            {/* Start Date */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Start Date *</ThemedText>
              {Platform.OS === 'web' ? (
                <WebDatePicker
                  value={startDate}
                  onChange={setStartDate}
                  maximumDate={new Date()}
                />
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.dateButton, { 
                      backgroundColor: colors.background, 
                      borderColor: colors.border 
                    }]}
                    onPress={() => setShowStartPicker(true)}
                  >
                    <IconSymbol name="calendar" size={20} color={colors.primary} />
                    <ThemedText style={[styles.dateText, { color: colors.text }]}>
                      {formatDateDisplay(startDate)}
                    </ThemedText>
                    <ThemedText style={[styles.dateHint, { color: colors.icon }]}>Change</ThemedText>
                  </TouchableOpacity>
                  {showStartPicker && (
                    <DateTimePicker
                      value={startDate}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={onStartDateChange}
                      maximumDate={new Date()}
                    />
                  )}
                </>
              )}
            </View>

            {/* End Date */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>End Date (Optional)</ThemedText>
              {Platform.OS === 'web' ? (
                <OptionalWebDatePicker
                  value={endDate}
                  onChange={setEndDate}
                  minimumDate={startDate}
                />
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.dateButton, { 
                      backgroundColor: colors.background, 
                      borderColor: colors.border 
                    }]}
                    onPress={() => setShowEndPicker(true)}
                  >
                    <IconSymbol name="calendar" size={20} color={colors.secondary} />
                    <ThemedText style={[styles.dateText, { color: endDate ? colors.text : colors.icon }]}>
                      {endDate ? formatDateDisplay(endDate) : 'Uses today\'s date'}
                    </ThemedText>
                    <ThemedText style={[styles.dateHint, { color: colors.icon }]}>Set</ThemedText>
                  </TouchableOpacity>
                  {showEndPicker && (
                    <DateTimePicker
                      value={endDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={onEndDateChange}
                      minimumDate={startDate}
                    />
                  )}
                </>
              )}
              {endDate && (
                <TouchableOpacity 
                  style={[styles.clearButton, { backgroundColor: colors.dangerLight }]}
                  onPress={() => setEndDate(null)}
                >
                  <IconSymbol name="xmark.circle.fill" size={14} color={colors.danger} />
                  <ThemedText style={{ color: colors.danger, fontSize: 12 }}>Clear end date</ThemedText>
                </TouchableOpacity>
              )}
            </View>

            {/* Add Button */}
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={handleAddLoan}
              activeOpacity={0.8}
            >
              <IconSymbol name="plus.circle.fill" size={22} color="#FFFFFF" />
              <ThemedText style={styles.addButtonText}>Add Loan Entry</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          {/* Summary Card */}
          <ThemedView style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.summaryHeader}>
              <IconSymbol name="chart.bar.fill" size={20} color={colors.primary} />
              <ThemedText type="subtitle" style={styles.summaryTitle}>Quick Summary</ThemedText>
            </View>
            
            <View style={styles.statsGrid}>
              <View style={[styles.statBox, { backgroundColor: colors.background }]}>
                <ThemedText style={[styles.statNumber, { color: colors.text }]}>{loans.length}</ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Active Loans</ThemedText>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.background }]}>
                <ThemedText style={[styles.statNumber, { color: colors.text }]}>
                  {formatCurrency(totalPrincipal).replace('₹', '')}
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Principal (₹)</ThemedText>
              </View>
              <View style={[styles.statBox, { backgroundColor: colors.primaryLight }]}>
                <ThemedText style={[styles.statNumber, { color: colors.primary }]}>
                  {formatCurrency(totalInterest).replace('₹', '')}
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.primary }]}>Interest (₹)</ThemedText>
              </View>
            </View>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 16,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  formCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  sectionTitleSpaced: {
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
  },
  rowGap: {
    width: 12,
  },
  flex1: {
    flex: 1,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
  },
  dateHint: {
    fontSize: 12,
  },
  clearButton: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginTop: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  summaryCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
});
