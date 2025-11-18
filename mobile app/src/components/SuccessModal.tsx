import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../constants/theme';

interface SuccessModalProps {
  visible: boolean;
  onClose: () => void;
  amount: number;
  receiverName: string;
  receiverPaymentId: string;
  whitelistTag?: string | null;
  newBalance: number;
  transactionId: string;
}

export default function SuccessModal({
  visible,
  onClose,
  amount,
  receiverName,
  receiverPaymentId,
  whitelistTag,
  newBalance,
  transactionId,
}: SuccessModalProps) {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Icon name="checkmark-circle" size={64} color={colors.success} />
            </View>
          </View>

          <Text style={styles.title}>Payment Successful!</Text>
          <Text style={styles.subtitle}>Transfer completed</Text>

          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>Amount Transferred</Text>
            <Text style={styles.amountValue}>₹{formatCurrency(amount)}</Text>
          </View>

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Icon name="person" size={20} color={colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>To</Text>
                <Text style={styles.detailValue}>{receiverName}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Icon name="card" size={20} color={colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Payment ID</Text>
                <Text style={styles.detailValue}>{receiverPaymentId}</Text>
              </View>
            </View>
            {whitelistTag && (
              <View style={styles.whitelistContainer}>
                <Icon name="shield-checkmark" size={20} color={colors.success} />
                <View style={styles.whitelistContent}>
                  <Text style={styles.whitelistLabel}>Verified</Text>
                  <Text style={styles.whitelistTag}>{whitelistTag}</Text>
                </View>
              </View>
            )}
            <View style={styles.detailRow}>
              <Icon name="wallet" size={20} color={colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>New Balance</Text>
                <Text style={styles.detailValue}>₹{formatCurrency(newBalance)}</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.buttonText}>Done</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContainer: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: spacing.lg,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.success,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    fontWeight: '600',
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.success + '10',
    borderRadius: borderRadius.md,
    width: '100%',
  },
  amountLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.success,
  },
  detailsContainer: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  whitelistContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success + '15',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  whitelistContent: {
    flex: 1,
  },
  whitelistLabel: {
    fontSize: 12,
    color: colors.success,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  whitelistTag: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
  button: {
    backgroundColor: colors.success,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl * 2,
    borderRadius: borderRadius.md,
    width: '100%',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
});

