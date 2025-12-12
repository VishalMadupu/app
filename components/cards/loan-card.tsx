import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { 
  LoanEntry, 
  calculateInterest, 
  formatCurrency, 
  formatDate,
  parseDate
} from '@/utils/interest-calculator';

interface LoanCardProps {
  loan: LoanEntry;
  onDelete: (id: string) => void;
}

export function LoanCard({ loan, onDelete }: LoanCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  // Use endDate if provided, otherwise use current date
  const endDate = loan.endDate ? parseDate(loan.endDate) ?? new Date() : new Date();
  const calculation = calculateInterest(loan.principal, loan.rate, loan.startDate, endDate);
  
  // Determine if this is a closed loan (has end date) or ongoing
  const isOngoing = !loan.endDate;
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Entry',
      `Are you sure you want to delete the loan for "${loan.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(loan.id) },
      ]
    );
  };

  return (
    <ThemedView style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.nameContainer}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <ThemedText style={[styles.avatarText, { color: colors.primary }]}>
              {loan.name.charAt(0).toUpperCase()}
            </ThemedText>
          </View>
          <View style={styles.nameDetails}>
            <ThemedText type="defaultSemiBold" style={styles.name}>{loan.name}</ThemedText>
            <View style={styles.dateRow}>
              <ThemedText style={[styles.date, { color: colors.icon }]}>
                {formatDate(loan.startDate)} → {loan.endDate ? formatDate(loan.endDate) : 'Today'}
              </ThemedText>
              {isOngoing && (
                <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                  <ThemedText style={[styles.badgeText, { color: colors.primary }]}>Ongoing</ThemedText>
                </View>
              )}
            </View>
          </View>
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <IconSymbol name="trash.fill" size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>

      {/* Details Grid */}
      <View style={[styles.detailsGrid, { borderTopColor: colors.border }]}>
        <View style={styles.detailItem}>
          <ThemedText style={[styles.detailLabel, { color: colors.icon }]}>PRINCIPAL</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.detailValue}>
            {formatCurrency(loan.principal)}
          </ThemedText>
        </View>
        <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />
        <View style={styles.detailItem}>
          <ThemedText style={[styles.detailLabel, { color: colors.icon }]}>RATE</ThemedText>
          <ThemedText type="defaultSemiBold" style={[styles.detailValue, { color: colors.primary }]}>
            {loan.rate}%/mo
          </ThemedText>
        </View>
        <View style={[styles.detailDivider, { backgroundColor: colors.border }]} />
        <View style={styles.detailItem}>
          <ThemedText style={[styles.detailLabel, { color: colors.icon }]}>DURATION</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.detailValue}>
            {calculation.months}m {calculation.days}d
          </ThemedText>
        </View>
      </View>

      {/* Interest Summary */}
      <View style={[styles.interestSection, { backgroundColor: colors.primaryLight }]}>
        <View style={styles.interestRow}>
          <View style={styles.interestItem}>
            <ThemedText style={[styles.interestLabel, { color: colors.primary }]}>
              Monthly Interest
            </ThemedText>
            <ThemedText style={[styles.interestValue, { color: colors.primary }]}>
              {formatCurrency(calculation.monthlyInterest)}
            </ThemedText>
          </View>
          <View style={[styles.interestDivider, { backgroundColor: colors.primary }]} />
          <View style={styles.interestItem}>
            <ThemedText style={[styles.interestLabel, { color: colors.primary }]}>
              Total Interest
            </ThemedText>
            <ThemedText style={[styles.totalInterest, { color: colors.primary }]}>
              {formatCurrency(calculation.totalInterest)}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Total Payable */}
      <View style={styles.totalRow}>
        <ThemedText style={[styles.totalLabel, { color: colors.icon }]}>Total Payable</ThemedText>
        <ThemedText style={[styles.totalPayable, { color: colors.success }]}>
          {formatCurrency(calculation.totalAmount)}
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontWeight: '700',
    fontSize: 18,
  },
  nameDetails: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  date: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
    marginTop: -4,
    marginRight: -4,
  },
  detailsGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 16,
    marginHorizontal: 16,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailDivider: {
    width: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
  },
  interestSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },
  interestRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interestItem: {
    flex: 1,
    alignItems: 'center',
  },
  interestLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  interestValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  totalInterest: {
    fontSize: 20,
    fontWeight: '700',
  },
  interestDivider: {
    width: 1,
    height: 40,
    opacity: 0.3,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  totalLabel: {
    fontSize: 14,
  },
  totalPayable: {
    fontSize: 20,
    fontWeight: '700',
  },
});
