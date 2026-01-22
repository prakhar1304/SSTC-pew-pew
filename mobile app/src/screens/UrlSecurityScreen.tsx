/**
 * Main URL Security Screen
 * Beautiful UI for URL security analysis with manual check and browser selection
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  TextInput,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { urlSecurityApiService, PredictResponse } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing, borderRadius } from '../constants/theme';

const BROWSER_STORAGE_KEY = '@preferred_browser';
const DEFAULT_HANDLER_PROMPT_KEY = '@default_handler_prompt_shown';

type BrowserType = 'chrome' | 'samsung' | 'firefox' | 'default';

interface UrlSecurityScreenProps {
  navigation: any;
  route: {
    params?: {
      url?: string;
    };
  };
}

export default function UrlSecurityScreen({ navigation, route }: UrlSecurityScreenProps) {
  const [urlInput, setUrlInput] = useState<string>('');
  const [preferredBrowser, setPreferredBrowser] = useState<BrowserType>('default');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [predictionResult, setPredictionResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showBrowserSelector, setShowBrowserSelector] = useState<boolean>(false);
  const [showDefaultHandlerModal, setShowDefaultHandlerModal] = useState<boolean>(false);

  useEffect(() => {
    // Load saved browser preference
    loadBrowserPreference();
    
    // Check if we should show default handler prompt
    checkDefaultHandlerPrompt();
    
    // Check if URL came from deep link
    const url = route.params?.url;
    if (url) {
      setUrlInput(url);
      analyzeUrl(url);
    }
  }, [route.params]);

  const checkDefaultHandlerPrompt = async () => {
    try {
      const hasSeenPrompt = await AsyncStorage.getItem(DEFAULT_HANDLER_PROMPT_KEY);
      if (!hasSeenPrompt) {
        // Show modal after a short delay
        setTimeout(() => {
          setShowDefaultHandlerModal(true);
        }, 1000);
      }
    } catch (error) {
      console.error('Error checking default handler prompt:', error);
    }
  };

  const handleSetAsDefault = async () => {
    try {
      // Mark that user has seen the prompt
      await AsyncStorage.setItem(DEFAULT_HANDLER_PROMPT_KEY, 'true');
      setShowDefaultHandlerModal(false);
      
      // Open app settings on Android
      if (Platform.OS === 'android') {
        try {
          // Try to open the app's settings page
          await Linking.openSettings();
        } catch (error) {
          // Fallback to general settings
          Alert.alert(
            'Set as Default',
            'Please go to Settings > Apps > URL Security > Set as default > Open supported links and select "Open in this app"',
            [{ text: 'OK' }]
          );
        }
      } else {
        // iOS - open settings
        await Linking.openSettings();
      }
    } catch (error) {
      console.error('Error opening settings:', error);
    }
  };

  const handleDismissDefaultHandler = async () => {
    try {
      await AsyncStorage.setItem(DEFAULT_HANDLER_PROMPT_KEY, 'true');
      setShowDefaultHandlerModal(false);
    } catch (error) {
      console.error('Error dismissing prompt:', error);
    }
  };

  const loadBrowserPreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(BROWSER_STORAGE_KEY);
      if (saved) {
        setPreferredBrowser(saved as BrowserType);
      }
    } catch (error) {
      console.error('Error loading browser preference:', error);
    }
  };

  const saveBrowserPreference = async (browser: BrowserType) => {
    try {
      await AsyncStorage.setItem(BROWSER_STORAGE_KEY, browser);
      setPreferredBrowser(browser);
      setShowBrowserSelector(false);
    } catch (error) {
      console.error('Error saving browser preference:', error);
    }
  };

  const normalizeUrl = (url: string): string => {
    let cleanUrl = url.trim();
    
    // Remove app scheme if present
    if (cleanUrl.startsWith('urldetect://') || cleanUrl.startsWith('urldetect:')) {
      cleanUrl = cleanUrl.replace(/^urldetect:\/\/?/, '');
    }
    
    // Add protocol if missing
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'https://' + cleanUrl;
    }
    
    return cleanUrl;
  };

  const analyzeUrl = async (url: string) => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please enter a URL to analyze');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setPredictionResult(null);

    try {
      const normalizedUrl = normalizeUrl(url);
      const result = await urlSecurityApiService.predict(normalizedUrl);
      
      setPredictionResult(result);
      setIsAnalyzing(false);

      // Auto-redirect if legitimate
      if (result.prediction?.prediction === 'Legitimate') {
        setTimeout(() => {
          const finalUrl = normalizeUrl(result.url || result.prediction?.URL || normalizedUrl);
          openUrlInBrowser(finalUrl);
        }, 1500);
      }
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to analyze URL');
      setIsAnalyzing(false);
    }
  };

  const openUrlInBrowser = async (url: string) => {
    console.log(`Opening URL: ${url} with browser: ${preferredBrowser}`);
    
    try {
      if (Platform.OS === 'android') {
        switch (preferredBrowser) {
          case 'chrome':
            const chromeUrl = `googlechrome://navigate?url=${encodeURIComponent(url)}`;
            const canOpenChrome = await Linking.canOpenURL(chromeUrl);
            if (canOpenChrome) {
              await Linking.openURL(chromeUrl);
              return;
            }
            break;
          case 'samsung':
            const samsungUrl = `samsunginternet://${url}`;
            const canOpenSamsung = await Linking.canOpenURL(samsungUrl);
            if (canOpenSamsung) {
              await Linking.openURL(samsungUrl);
              return;
            }
            break;
          case 'firefox':
            const firefoxUrl = `firefox://open-url?url=${encodeURIComponent(url)}`;
            const canOpenFirefox = await Linking.canOpenURL(firefoxUrl);
            if (canOpenFirefox) {
              await Linking.openURL(firefoxUrl);
              return;
            }
            break;
        }
      }
      // Fallback to default browser
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening browser:', error);
      Alert.alert('Error', 'Could not open browser. Please try again.');
    }
  };

  const handleCheckUrl = () => {
    if (urlInput.trim()) {
      analyzeUrl(urlInput);
    }
  };

  const handleContinueAtOwnRisk = () => {
    if (predictionResult) {
      const url = normalizeUrl(predictionResult.url || predictionResult.prediction?.URL || urlInput);
      openUrlInBrowser(url);
    }
  };

  const getBrowserName = (browser: BrowserType): string => {
    switch (browser) {
      case 'chrome': return 'Chrome';
      case 'samsung': return 'Samsung Internet';
      case 'firefox': return 'Firefox';
      default: return 'Default Browser';
    }
  };

  const getBrowserIcon = (browser: BrowserType): string => {
    switch (browser) {
      case 'chrome': return 'logo-chrome';
      case 'samsung': return 'globe';
      case 'firefox': return 'logo-firefox';
      default: return 'globe-outline';
    }
  };

  const getBrowserEmoji = (browser: BrowserType): string => {
    switch (browser) {
      case 'chrome': return '🔴';
      case 'samsung': return '🔵';
      case 'firefox': return '🦊';
      default: return '🌐';
    }
  };

  const renderMainScreen = () => (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Icon name="shield-checkmark" size={64} color={colors.primary} />
        </View>
        <Text style={styles.title}>URL Security</Text>
        <Text style={styles.subtitle}>Protect yourself from phishing attacks</Text>
      </View>

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <Icon name="link" size={24} color={colors.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.urlInput}
            placeholder="Enter URL to check..."
            placeholderTextColor={colors.textSecondary}
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            onSubmitEditing={handleCheckUrl}
          />
        </View>
        <TouchableOpacity
          style={[styles.checkButton, isAnalyzing && styles.checkButtonDisabled]}
          onPress={handleCheckUrl}
          disabled={isAnalyzing || !urlInput.trim()}
        >
          {isAnalyzing ? (
            <ActivityIndicator size="small" color={colors.background} />
          ) : (
            <>
              <Icon name="search" size={20} color={colors.background} />
              <Text style={styles.checkButtonText}>Check URL</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.browserSelector}
        onPress={() => setShowBrowserSelector(!showBrowserSelector)}
      >
        <Text style={styles.browserEmoji}>{getBrowserEmoji(preferredBrowser)}</Text>
        <Text style={styles.browserSelectorText}>
          Default Browser: {getBrowserName(preferredBrowser)}
        </Text>
        <Icon 
          name={showBrowserSelector ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={colors.textSecondary} 
        />
      </TouchableOpacity>

      {showBrowserSelector && (
        <View style={styles.browserOptions}>
          <TouchableOpacity
            style={[
              styles.browserOption,
              preferredBrowser === 'default' && styles.browserOptionActive
            ]}
            onPress={() => saveBrowserPreference('default')}
          >
            <View style={styles.browserOptionLeft}>
              <Text style={styles.browserOptionEmoji}>{getBrowserEmoji('default')}</Text>
              <Text style={[
                styles.browserOptionText,
                preferredBrowser === 'default' && styles.browserOptionTextActive
              ]}>
                Default Browser
              </Text>
            </View>
            {preferredBrowser === 'default' && (
              <Icon name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.browserOption,
              preferredBrowser === 'chrome' && styles.browserOptionActive
            ]}
            onPress={() => saveBrowserPreference('chrome')}
          >
            <View style={styles.browserOptionLeft}>
              <Text style={styles.browserOptionEmoji}>{getBrowserEmoji('chrome')}</Text>
              <Text style={[
                styles.browserOptionText,
                preferredBrowser === 'chrome' && styles.browserOptionTextActive
              ]}>
                Google Chrome
              </Text>
            </View>
            {preferredBrowser === 'chrome' && (
              <Icon name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.browserOption,
              preferredBrowser === 'samsung' && styles.browserOptionActive
            ]}
            onPress={() => saveBrowserPreference('samsung')}
          >
            <View style={styles.browserOptionLeft}>
              <Text style={styles.browserOptionEmoji}>{getBrowserEmoji('samsung')}</Text>
              <Text style={[
                styles.browserOptionText,
                preferredBrowser === 'samsung' && styles.browserOptionTextActive
              ]}>
                Samsung Internet
              </Text>
            </View>
            {preferredBrowser === 'samsung' && (
              <Icon name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.browserOption,
              preferredBrowser === 'firefox' && styles.browserOptionActive
            ]}
            onPress={() => saveBrowserPreference('firefox')}
          >
            <View style={styles.browserOptionLeft}>
              <Text style={styles.browserOptionEmoji}>{getBrowserEmoji('firefox')}</Text>
              <Text style={[
                styles.browserOptionText,
                preferredBrowser === 'firefox' && styles.browserOptionTextActive
              ]}>
                Firefox
              </Text>
            </View>
            {preferredBrowser === 'firefox' && (
              <Icon name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={24} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderAnalyzingScreen = () => (
    <View style={styles.container}>
      <View style={styles.analyzingContent}>
        <View style={styles.analyzingIconContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
        <Text style={styles.analyzingTitle}>Analyzing URL...</Text>
        <Text style={styles.analyzingUrl}>{urlInput}</Text>
        <Text style={styles.analyzingSubtitle}>Checking for security threats</Text>
      </View>
    </View>
  );

  const renderRedirectingScreen = () => {
    const displayUrl = predictionResult?.url || predictionResult?.prediction?.URL || urlInput;
    return (
      <View style={styles.container}>
        <View style={styles.analyzingContent}>
          <Icon name="checkmark-circle" size={80} color={colors.success} />
          <Text style={styles.redirectingTitle}>✅ Safe to Open</Text>
          <Text style={styles.analyzingUrl}>{displayUrl}</Text>
          <Text style={styles.redirectingSubtitle}>Redirecting to browser...</Text>
          <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
        </View>
      </View>
    );
  };

  const renderPhishingWarning = () => {
    if (!predictionResult || !predictionResult.prediction) return null;

    const prediction = predictionResult.prediction;
    
    // Add null checks and default values to prevent crashes
    const intelligence = prediction.inteligence_system || {
      malicious: 0,
      suspicious: 0,
      harmless: 0,
      undetected: 0,
      timeout: 0,
      malicious_ratio: 0,
      suspicious_ratio: 0,
      domain_age_days: 0,
      registrar_trustworthiness: 'Unknown',
      registrant_email_type: 'Unknown',
      registrant_name_authenticity: 'Unknown',
      country_of_registrant: 'Unknown',
      tld_country_mismatch: false,
      domain_status: [],
      name_servers: [],
    };
    
    const behaviour = prediction.behaviour_analysis || {
      has_password_field: false,
      has_external_form_action: false,
      has_hidden_iframe: false,
      suspicious_js: false,
      num_redirects: 0,
    };

    return (
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.phishingScrollContent}
      >
        <View style={styles.phishingHeader}>
          <View style={styles.warningIconContainer}>
            <Icon name="warning" size={80} color={colors.error} />
          </View>
          <Text style={styles.phishingTitle}>PHISHING DETECTED</Text>
          <Text style={styles.phishingSubtitle}>This URL is potentially dangerous</Text>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Security Analysis</Text>
          
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Risk Score</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {((prediction.ml_risk_score || 0) * 100).toFixed(0)}%
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {prediction.prediction || 'Unknown'}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Threat Intelligence</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{intelligence.malicious}</Text>
                <Text style={styles.statLabel}>Malicious</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{intelligence.suspicious}</Text>
                <Text style={styles.statLabel}>Suspicious</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{intelligence.harmless}</Text>
                <Text style={styles.statLabel}>Harmless</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Malicious Ratio:</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {(intelligence.malicious_ratio * 100).toFixed(1)}%
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Domain Information</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Domain Age:</Text>
              <Text style={styles.detailValue}>
                {intelligence.domain_age_days} days
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Registrar Trust:</Text>
              <Text style={styles.detailValue}>
                {intelligence.registrar_trustworthiness}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Country:</Text>
              <Text style={styles.detailValue}>
                {intelligence.country_of_registrant}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Behavioral Analysis</Text>
            {behaviour.suspicious_js && (
              <View style={styles.warningBadge}>
                <Icon name="code-working" size={20} color={colors.background} />
                <Text style={styles.warningText}>Suspicious JavaScript Detected</Text>
              </View>
            )}
            {behaviour.has_password_field && (
              <View style={styles.warningBadge}>
                <Icon name="lock-closed" size={20} color={colors.background} />
                <Text style={styles.warningText}>Password Field Detected</Text>
              </View>
            )}
            {behaviour.num_redirects > 0 && (
              <View style={styles.warningBadge}>
                <Icon name="arrow-redo" size={20} color={colors.background} />
                <Text style={styles.warningText}>
                  {behaviour.num_redirects} Redirect(s) Detected
                </Text>
              </View>
            )}
            {behaviour.has_external_form_action && (
              <View style={styles.warningBadge}>
                <Icon name="document" size={20} color={colors.background} />
                <Text style={styles.warningText}>External Form Action</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setPredictionResult(null);
              setUrlInput('');
            }}
          >
            <Icon name="arrow-back" size={20} color={colors.background} />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.riskButton}
            onPress={handleContinueAtOwnRisk}
          >
            <Icon name="warning" size={20} color={colors.background} />
            <Text style={styles.riskButtonText}>Continue at Own Risk</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  // Determine which screen to show
  if (isAnalyzing) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {renderAnalyzingScreen()}
      </SafeAreaView>
    );
  }

  if (predictionResult) {
    if (predictionResult.prediction?.prediction === 'Legitimate') {
      return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          {renderRedirectingScreen()}
        </SafeAreaView>
      );
    } else {
      return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          {renderPhishingWarning()}
        </SafeAreaView>
      );
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {renderMainScreen()}
      
      {/* Default Handler Modal */}
      <Modal
        visible={showDefaultHandlerModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleDismissDefaultHandler}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Icon name="shield-checkmark" size={48} color={colors.primary} />
              </View>
              <Text style={styles.modalTitle}>Set as Default Browser</Text>
              <Text style={styles.modalSubtitle}>
                Make this app your default link handler to automatically check all URLs for security threats before opening them.
              </Text>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalSecondaryButton}
                onPress={handleDismissDefaultHandler}
              >
                <Text style={styles.modalSecondaryButtonText}>Maybe Later</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalPrimaryButton}
                onPress={handleSetAsDefault}
              >
                <Icon name="settings" size={20} color={colors.background} />
                <Text style={styles.modalPrimaryButtonText}>Open Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  urlInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    paddingVertical: spacing.md,
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  checkButtonDisabled: {
    opacity: 0.6,
  },
  checkButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
  browserSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
  },
  browserEmoji: {
    fontSize: 24,
    marginRight: spacing.xs,
  },
  browserSelectorText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  browserOptions: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.border,
  },
  browserOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  browserOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  browserOptionEmoji: {
    fontSize: 24,
  },
  browserOptionActive: {
    backgroundColor: colors.primary + '15',
  },
  browserOptionText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  browserOptionTextActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error + '15',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: 14,
  },
  analyzingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  analyzingIconContainer: {
    marginBottom: spacing.xl,
  },
  analyzingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  analyzingUrl: {
    fontSize: 16,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  analyzingSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  redirectingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.success,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  redirectingSubtitle: {
    fontSize: 18,
    color: colors.text,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  phishingScrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  phishingHeader: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  warningIconContainer: {
    marginBottom: spacing.lg,
  },
  phishingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.error,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  phishingSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  detailsCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 2,
    borderColor: colors.border,
  },
  detailsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.success,
  },
  highRisk: {
    color: colors.error,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  warningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  warningText: {
    flex: 1,
    color: colors.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  buttonContainer: {
    gap: spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  backButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
  riskButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  riskButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  modalSecondaryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.cardBackground,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  modalSecondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  modalPrimaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
    gap: spacing.sm,
  },
  modalPrimaryButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

