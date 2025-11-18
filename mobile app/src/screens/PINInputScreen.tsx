import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../constants/theme';
import { transferMoney } from '../services/paymentApi';
import { getStoredUser } from '../services/paymentApi';
import FraudAlertModal from '../components/FraudAlertModal';
import SuccessModal from '../components/SuccessModal';

interface PINInputScreenProps {
  navigation: any;
  route: {
    params: {
      paymentId?: string;
      amount?: number;
      onSuccess?: (pin: string) => Promise<void>;
    };
  };
}

export default function PINInputScreen({ navigation, route }: PINInputScreenProps) {
  const { paymentId, amount, onSuccess } = route.params;
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showFraudModal, setShowFraudModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [fraudData, setFraudData] = useState<any>(null);
  const [successData, setSuccessData] = useState<any>(null);
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await getStoredUser();
    setUser(userData);
  };

  const handleNumberPress = (num: string) => {
    if (pin.length < 4) {
      setPin(pin + num);
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSubmit = async () => {
    if (pin.length !== 4) {
      Alert.alert('Invalid PIN', 'Please enter a 4-digit PIN');
      return;
    }

    if (onSuccess) {
      setLoading(true);
      try {
        await onSuccess(pin);
      } catch (error: any) {
        shake();
        setPin('');
        Alert.alert('Error', error.message || 'Operation failed. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!paymentId || !amount) {
      Alert.alert('Error', 'Missing payment information');
      return;
    }

    setLoading(true);
    try {
      const response = await transferMoney({
        receiverPaymentId: paymentId,
        amount: amount,
        pin: pin,
      });

      if (response.success && response.data) {
        setSuccessData({
          amount: response.data.amount,
          receiverName: response.data.receiver.name,
          receiverPaymentId: response.data.receiver.paymentId,
          whitelistTag: response.data.whitelistTag,
          newBalance: response.data.senderNewBalance,
          transactionId: response.data.transactionId,
        });
        setShowSuccessModal(true);
      } else if (response.alert === 'FRAUD_ACCOUNT') {
        setFraudData({
          message: response.message || 'This account is blacklisted',
          reason: response.reason,
          paymentId: response.data?.paymentId || paymentId,
          blacklistReason: response.data?.blacklistReason,
          addedAt: response.data?.addedAt,
        });
        setShowFraudModal(true);
        setPin('');
      } else {
        throw new Error(response.message || 'Transfer failed');
      }
    } catch (error: any) {
      shake();
      setPin('');
      Alert.alert(
        'Transfer Failed',
        error.response?.data?.message || error.message || 'Please try again'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pin.length === 4) {
      handleSubmit();
    }
  }, [pin]);

  const formatAmount = (value: number) => {
    return value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Enter PIN</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.content}>
          {amount && (
            <View style={styles.amountInfo}>
              <Text style={styles.amountLabel}>Amount</Text>
              <Text style={styles.amountValue}>₹{formatAmount(amount)}</Text>
              {paymentId && (
                <Text style={styles.paymentIdText}>Payment ID: {paymentId}</Text>
              )}
            </View>
          )}

          <Animated.View
            style={[
              styles.pinContainer,
              { transform: [{ translateX: shakeAnimation }] },
            ]}
          >
            {[0, 1, 2, 3].map((index) => (
              <View
                key={index}
                style={[
                  styles.pinDot,
                  pin.length > index && styles.pinDotFilled,
                ]}
              />
            ))}
          </Animated.View>

          {loading && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Processing...</Text>
            </View>
          )}

          <View style={styles.keypad}>
            <View style={styles.keypadRow}>
              {['1', '2', '3'].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.keypadButton}
                  onPress={() => handleNumberPress(num)}
                  disabled={loading}
                >
                  <Text style={styles.keypadText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.keypadRow}>
              {['4', '5', '6'].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.keypadButton}
                  onPress={() => handleNumberPress(num)}
                  disabled={loading}
                >
                  <Text style={styles.keypadText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.keypadRow}>
              {['7', '8', '9'].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.keypadButton}
                  onPress={() => handleNumberPress(num)}
                  disabled={loading}
                >
                  <Text style={styles.keypadText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.keypadRow}>
              <View style={styles.keypadButton} />
              <TouchableOpacity
                style={styles.keypadButton}
                onPress={() => handleNumberPress('0')}
                disabled={loading}
              >
                <Text style={styles.keypadText}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.keypadButton}
                onPress={handleBackspace}
                disabled={loading || pin.length === 0}
              >
                <Icon
                  name="backspace-outline"
                  size={24}
                  color={pin.length > 0 ? colors.text : colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <FraudAlertModal
        visible={showFraudModal}
        onClose={() => {
          setShowFraudModal(false);
          navigation.goBack();
        }}
        message={fraudData?.message || 'This account is blacklisted'}
        reason={fraudData?.reason}
        paymentId={fraudData?.paymentId}
        blacklistReason={fraudData?.blacklistReason}
        addedAt={fraudData?.addedAt}
      />

      <SuccessModal
        visible={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { screen: 'Home' } }],
          });
        }}
        amount={successData?.amount || amount}
        receiverName={successData?.receiverName || ''}
        receiverPaymentId={successData?.receiverPaymentId || paymentId}
        whitelistTag={successData?.whitelistTag}
        newBalance={successData?.newBalance || 0}
        transactionId={successData?.transactionId || ''}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  amountInfo: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  amountLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  paymentIdText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  pinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  pinDotFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  keypad: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  keypadButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keypadText: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text,
  },
});

