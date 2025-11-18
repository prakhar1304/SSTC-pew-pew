import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors, spacing, borderRadius } from '../constants/theme';

export default function ManageScreen({ navigation }: any) {
  const menuItems = [
    {
      id: '1',
      icon: 'shield-checkmark-outline',
      title: 'URL Protection',
      subtitle: 'Kawach API Settings',
      color: colors.primary,
      onPress: () => navigation.navigate('PhishingDetector'),
    },
    {
      id: '2',
      icon: 'notifications-outline',
      title: 'Notifications',
      subtitle: 'Manage notifications',
      color: colors.accent,
    },
    {
      id: '3',
      icon: 'language-outline',
      title: 'Language',
      subtitle: 'App language settings',
      color: '#9C27B0',
    },
    {
      id: '4',
      icon: 'lock-closed-outline',
      title: 'Security',
      subtitle: 'PIN and security settings',
      color: '#2196F3',
    },
    {
      id: '5',
      icon: 'help-circle-outline',
      title: 'Help & Support',
      subtitle: 'Get help and support',
      color: '#FF9800',
    },
    {
      id: '6',
      icon: 'information-circle-outline',
      title: 'About',
      subtitle: 'App version and info',
      color: colors.textSecondary,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Manage</Text>
          <Text style={styles.headerSubtitle}>App settings and preferences</Text>
        </View>

        <View style={styles.section}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={item.onPress}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                <Icon name={item.icon as any} size={24} color={item.color} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
              <Icon
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          ))}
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
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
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
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  menuSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

