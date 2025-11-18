import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../constants/theme';
import { clearAuthData, getStoredUser, getProfile } from '../services/paymentApi';
import { kawachService } from '../services/kawachService';

export default function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [kawachEnabled, setKawachEnabled] = useState(true);

  useEffect(() => {
    loadUser();
    loadProfile();
    loadKawachState();
  }, []);

  const loadUser = async () => {
    const userData = await getStoredUser();
    setUser(userData);
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await getProfile();
      if (response.success) {
        setProfileData(response.data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadKawachState = async () => {
    try {
      const enabled = await kawachService.isEnabled();
      setKawachEnabled(enabled);
    } catch (error) {
      console.error('Error loading Kawach state:', error);
    }
  };

  const handleKawachToggle = async (value: boolean) => {
    try {
      setKawachEnabled(value);
      if (value) {
        await kawachService.enable();
      } else {
        await kawachService.disable();
      }
    } catch (error) {
      console.error('Error toggling Kawach:', error);
      // Revert on error
      setKawachEnabled(!value);
      Alert.alert('Error', 'Failed to update Kawach protection. Please try again.');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAuthData();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      id: '1',
      icon: 'qr-code-outline',
      title: 'My QR Code',
      color: colors.primary,
      hasArrow: true,
      onPress: () => navigation.navigate('MyQRCode'),
    },
    {
      id: '2',
      icon: 'shield-checkmark-outline',
      title: 'Kawach Protection',
      subtitle: 'Auto-detect phishing links',
      color: '#4CAF50',
      hasToggle: true,
      toggleValue: kawachEnabled,
      onToggle: handleKawachToggle,
    },
    {
      id: '3',
      icon: 'notifications-outline',
      title: 'Notifications',
      color: colors.primary,
      hasToggle: true,
      toggleValue: true,
    },
    {
      id: '4',
      icon: 'receipt-outline',
      title: 'Transaction History',
      color: colors.success,
      hasArrow: true,
      onPress: () => navigation.navigate('Transactions'),
    },
    {
      id: '5',
      icon: 'card-outline',
      title: 'Payment Methods',
      color: colors.accent,
      hasArrow: true,
    },
    {
      id: '6',
      icon: 'lock-closed-outline',
      title: 'Security',
      color: '#2196F3',
      hasArrow: true,
    },
    {
      id: '7',
      icon: 'help-circle-outline',
      title: 'Help & Support',
      color: '#FF9800',
      hasArrow: true,
    },
  ];

  const getFinancialStatusColor = (status?: string) => {
    if (!status) return colors.textSecondary;
    if (status.toLowerCase().includes('good') || status.toLowerCase().includes('excellent')) {
      return colors.success;
    }
    if (status.toLowerCase().includes('concerning') || status.toLowerCase().includes('poor')) {
      return colors.error;
    }
    return '#FF9800';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Icon name="person" size={40} color={colors.textSecondary} />
            </View>
          </View>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || ''}</Text>
          {profileData?.paymentId && (
            <Text style={styles.paymentId}>Payment ID: {profileData.paymentId}</Text>
          )}
          {profileData?.balance !== undefined && (
            <Text style={styles.balance}>
              Balance: ₹{profileData.balance.toLocaleString('en-IN')}
            </Text>
          )}
          <TouchableOpacity style={styles.editButton} activeOpacity={0.8}>
            <Icon name="create-outline" size={16} color={colors.success} />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Financial Status Section */}
        {/* {profileData?.profile && (
          <View style={styles.financialSection}>
            <Text style={styles.sectionTitle}>Financial Overview</Text>
            
            {profileData.profile.financialStatus && (
              <View style={styles.statusCard}>
                <View style={styles.statusHeader}>
                  <Icon 
                    name="trending-up-outline" 
                    size={20} 
                    color={getFinancialStatusColor(profileData.profile.financialStatus)} 
                  />
                  <Text style={[
                    styles.statusText,
                    { color: getFinancialStatusColor(profileData.profile.financialStatus) }
                  ]}>
                    {profileData.profile.financialStatus}
                  </Text>
                </View>
              </View>
            )}

            {profileData.profile.summary && (
              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Summary</Text>
                <Text style={styles.infoContent}>{profileData.profile.summary}</Text>
              </View>
            )}

            {profileData.profile.savingsRecommendation && (
              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Savings Recommendation</Text>
                <Text style={styles.infoContent}>
                  {profileData.profile.savingsRecommendation}
                </Text>
              </View>
            )}

            {profileData.profile.monthlyIncome && (
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Monthly Income</Text>
                  <Text style={styles.statValue}>
                    ₹{profileData.profile.monthlyIncome.toLocaleString('en-IN')}
                  </Text>
                </View>
                {profileData.profile.sideIncome && (
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Side Income</Text>
                    <Text style={styles.statValue}>
                      ₹{profileData.profile.sideIncome.toLocaleString('en-IN')}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {profileData.profile.location && (
              <View style={[styles.infoCard, { flexDirection: 'row', alignItems: 'center' }]}>
                <Icon name="location-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.locationText}>{profileData.profile.location}</Text>
              </View>
            )}
          </View>
        )} */}

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={item.onPress}
              disabled={item.hasToggle}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                <Icon name={item.icon as any} size={24} color={item.color} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                {item.subtitle && (
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                )}
              </View>
              {item.hasToggle ? (
                <Switch
                  value={item.toggleValue}
                  onValueChange={item.onToggle}
                  trackColor={{ false: colors.border, true: item.color }}
                  thumbColor={colors.background}
                  ios_backgroundColor={colors.border}
                />
              ) : item.hasArrow ? (
                <Icon
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              ) : null}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Icon name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatarContainer: {
    marginBottom: spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  paymentId: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: spacing.md,
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  editButtonText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  settingsSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuTextContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  menuSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  toggleActive: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error + '20',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
  balance: {
    fontSize: 16,
    color: colors.success,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  financialSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.lg,
  },
  statusCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  infoContent: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  statItem: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  locationText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
    flex: 1,
  },
});

