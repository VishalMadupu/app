import { StyleSheet, View, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { LoanCard } from '@/components/cards';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLoanStore } from '@/store/loan-store';
import { formatCurrency } from '@/utils/interest-calculator';

export default function LoansListScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const { loans, removeLoan, clearAllLoans, getTotalInterest, getTotalPrincipal } = useLoanStore();

  const handleClearAll = () => {
    if (loans.length === 0) return;
    
    Alert.alert(
      'Clear All Loans',
      'Are you sure you want to delete all loan entries? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearAllLoans },
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
        <IconSymbol name="doc.text.fill" size={48} color={colors.primary} />
      </View>
      <ThemedText type="subtitle" style={styles.emptyTitle}>No Loans Yet</ThemedText>
      <ThemedText style={[styles.emptyText, { color: colors.icon }]}>
        Add your first loan entry from the "Add Loan" tab to start tracking interest.
      </ThemedText>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerContent}>
          <ThemedText type="title" style={styles.headerTitle}>My Loans</ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: colors.icon }]}>
            {loans.length} {loans.length === 1 ? 'entry' : 'entries'}
          </ThemedText>
        </View>
        {loans.length > 0 && (
          <TouchableOpacity 
            style={[styles.clearButton, { backgroundColor: colors.dangerLight }]}
            onPress={handleClearAll}
          >
            <IconSymbol name="trash.fill" size={14} color={colors.danger} />
            <ThemedText style={{ color: colors.danger, fontWeight: '600', fontSize: 12 }}>Clear All</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {/* Summary Stats */}
      {loans.length > 0 && (
        <View style={[styles.statsContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Total Principal</ThemedText>
            <ThemedText type="subtitle" style={styles.statValue}>{formatCurrency(getTotalPrincipal())}</ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <ThemedText style={[styles.statLabel, { color: colors.icon }]}>Total Interest</ThemedText>
            <ThemedText type="subtitle" style={[styles.statValue, { color: colors.primary }]}>
              {formatCurrency(getTotalInterest())}
            </ThemedText>
          </View>
        </View>
      )}

      {/* List */}
      <FlatList
        data={loans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LoanCard loan={item} onDelete={removeLoan} />
        )}
        contentContainerStyle={[
          styles.listContent,
          loans.length === 0 && styles.emptyListContent
        ]}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    marginHorizontal: 16,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 22,
  },
});
