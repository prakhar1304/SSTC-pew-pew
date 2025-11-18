import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../constants/theme';
import { getStoredUser, getProfile } from '../services/paymentApi';

export default function MyQRCodeScreen({ navigation }: any) {
  const [paymentId, setPaymentId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadPaymentId();
  }, []);

  const loadPaymentId = async () => {
    try {
      setLoading(true);
      // First try to get from stored user
      const user = await getStoredUser();
      if (user?.paymentId) {
        setPaymentId(user.paymentId);
        setUserName(user.name || '');
        setLoading(false);
        return;
      }

      // If not in stored user, fetch from profile API
      const profileResponse = await getProfile();
      if (profileResponse.success && profileResponse.data.paymentId) {
        setPaymentId(profileResponse.data.paymentId);
        setUserName(user?.name || '');
      } else {
        Alert.alert('Error', 'Unable to load payment ID. Please try again.');
      }
    } catch (error: any) {
      console.error('Error loading payment ID:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to load payment ID. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `My Payment ID: ${paymentId}\n\nScan this QR code to send me money!`,
        title: 'My Payment ID',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My QR Code</Text>
          <View style={styles.backButton} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading QR Code...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!paymentId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My QR Code</Text>
          <View style={styles.backButton} />
        </View>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle-outline" size={64} color={colors.error} />
          <Text style={styles.errorText}>Payment ID not available</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadPaymentId}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My QR Code</Text>
        <TouchableOpacity
          onPress={handleShare}
          style={styles.shareButton}
        >
          <Icon name="share-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.qrContainer}>
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Scan to Pay</Text>
            <Text style={styles.qrSubtitle}>
              Share this QR code to receive payments
            </Text>
            
            <View style={styles.qrCodeWrapper}>
              <QRCode
                value={paymentId}
                size={250}
                color={colors.text}
                backgroundColor={colors.background}
                logoSize={60}
                logoMargin={2}
                logoBackgroundColor={colors.background}
              />
            </View>

            <View style={styles.paymentIdContainer}>
              <Text style={styles.paymentIdLabel}>Payment ID</Text>
              <View style={styles.paymentIdBox}>
                <Text style={styles.paymentIdText}>{paymentId}</Text>
                <TouchableOpacity
                  onPress={() => {
                    // Copy to clipboard functionality can be added here
                    Alert.alert('Payment ID', `Your Payment ID: ${paymentId}`);
                  }}
                  style={styles.copyButton}
                >
                  <Icon name="copy-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {userName && (
              <Text style={styles.userName}>{userName}</Text>
            )}
          </View>

          <View style={styles.infoCard}>
            <Icon name="information-circle-outline" size={24} color={colors.primary} />
            <Text style={styles.infoText}>
              Others can scan this QR code to send you money directly to your account.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  retryButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  qrContainer: {
    alignItems: 'center',
  },
  qrCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  qrTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  qrSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  qrCodeWrapper: {
    backgroundColor: colors.background,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentIdContainer: {
    width: '100%',
    marginBottom: spacing.md,
  },
  paymentIdLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  paymentIdBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentIdText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 1,
  },
  copyButton: {
    padding: spacing.xs,
  },
  userName: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    width: '100%',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    marginLeft: spacing.sm,
    lineHeight: 20,
  },
});

