/**
 * Phishing Detector Screen - Extracted from App.tsx
 * Handles URL detection using Kawach API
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { kawachApiService, PredictResponse } from '../services/api';
import { colors, spacing, borderRadius } from '../constants/theme';

interface PhishingDetectorScreenProps {
  navigation: any;
  route: {
    params?: {
      url?: string;
    };
  };
}

export default function PhishingDetectorScreen({ navigation, route }: PhishingDetectorScreenProps) {
  const [currentScreen, setCurrentScreen] = useState<'loader' | 'redirecting' | 'phishing'>('loader');
  const [urlToCheck, setUrlToCheck] = useState<string>('');
  const [preferredBrowser, setPreferredBrowser] = useState<'chrome' | 'samsung' | 'firefox' | 'default'>('chrome');
  const [predictionResult, setPredictionResult] = useState<PredictResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get URL from route params or deep link
    const url = route.params?.url || '';
    if (url) {
      setUrlToCheck(url);
    }
  }, [route.params]);

  // Function to open preferred browser directly on Android
  const openPreferredBrowser = async (url: string) => {
    console.log(`Opening URL: ${url} with browser: ${preferredBrowser}`);
    
    if (Platform.OS === 'android') {
      try {
        switch (preferredBrowser) {
          case 'chrome':
            await Linking.openURL(`googlechrome://navigate?url=${encodeURIComponent(url)}`);
            return;
          case 'samsung':
            await Linking.openURL(`samsunginternet://${url}`);
            return;
          case 'firefox':
            await Linking.openURL(`firefox://open-url?url=${encodeURIComponent(url)}`);
            return;
          default:
            await Linking.openURL(url);
            return;
        }
      } catch (error) {
        console.log(`Error opening ${preferredBrowser}:`, error);
        await Linking.openURL(url);
      }
    } else {
      await Linking.openURL(url);
    }
  };

  // Function to extract clean URL from deep link
  const extractUrl = (url: string): string => {
    let cleanUrl = url;
    if (cleanUrl.startsWith('urldetect://')) {
      cleanUrl = cleanUrl.replace('urldetect://', '');
    } else if (cleanUrl.startsWith('urldetect:')) {
      cleanUrl = cleanUrl.replace('urldetect:', '');
    }
    
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'https://' + cleanUrl;
    }
    
    try {
      const urlObj = new URL(cleanUrl);
      return urlObj.href;
    } catch (error) {
      return cleanUrl;
    }
  };

  // Handle loader with API call
  useEffect(() => {
    if (currentScreen === 'loader' && urlToCheck) {
      setIsAnalyzing(true);
      setError(null);
      setPredictionResult(null);

      let cleanUrl: string;
      try {
        cleanUrl = extractUrl(urlToCheck);
      } catch (error) {
        cleanUrl = urlToCheck.replace(/^urldetect:\/\/?/, '');
      }

      // Call the Kawach predict API
      kawachApiService
        .predict(cleanUrl)
        .then((result) => {
          console.log('Prediction result:', result);
          setPredictionResult(result);
          setIsAnalyzing(false);

          // Check if it's phishing
          if (result.prediction.prediction === 'Phishing') {
            setCurrentScreen('phishing');
          } else {
            // Legitimate URL - auto redirect
            setCurrentScreen('redirecting');
            setTimeout(() => {
              if (urlToCheck) {
                openPreferredBrowser(cleanUrl);
              }
            }, 1000);
          }
        })
        .catch((err) => {
          console.error('Prediction failed:', err);
          setError(err.message || 'Failed to analyze URL');
          setIsAnalyzing(false);
          // On error, still redirect (fail open)
          setCurrentScreen('redirecting');
          setTimeout(() => {
            if (urlToCheck) {
              openPreferredBrowser(cleanUrl);
            }
          }, 1000);
        });
    }
  }, [currentScreen, urlToCheck]);

  const renderLoaderScreen = () => (
    <View style={styles.container}>
      <View style={styles.loaderContent}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loaderText}>Analyzing URL...</Text>
        <Text style={styles.urlText}>{urlToCheck}</Text>
        {isAnalyzing && <Text style={styles.timerText}>Checking for phishing threats...</Text>}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderPhishingScreen = () => {
    if (!predictionResult) return null;

    const prediction = predictionResult.prediction;
    const intelligence = prediction['inteligence system'];
    const behaviour = prediction.behaviour_analysis;

    return (
      <View style={styles.container}>
        <View style={styles.phishingContent}>
          <View style={styles.phishingHeader}>
            <Text style={styles.phishingIcon}>🚨</Text>
            <Text style={styles.phishingTitle}>PHISHING DETECTED</Text>
            <Text style={styles.phishingSubtitle}>This URL is potentially dangerous</Text>
          </View>

          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Analysis Details</Text>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Risk Score:</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {(prediction.ml_risk_score * 100).toFixed(1)}%
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Malicious Reports:</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {intelligence.malicious} / {intelligence.malicious + intelligence.suspicious + intelligence.harmless + intelligence.undetected}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Malicious Ratio:</Text>
              <Text style={[styles.detailValue, styles.highRisk]}>
                {(intelligence.malicious_ratio * 100).toFixed(1)}%
              </Text>
            </View>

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

            {behaviour.suspicious_js && (
              <View style={styles.warningBadge}>
                <Text style={styles.warningText}>⚠️ Suspicious JavaScript Detected</Text>
              </View>
            )}

            {behaviour.num_redirects > 0 && (
              <View style={styles.warningBadge}>
                <Text style={styles.warningText}>
                  ⚠️ {behaviour.num_redirects} Redirect(s) Detected
                </Text>
              </View>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                navigation.goBack();
              }}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderRedirectingScreen = () => (
    <View style={styles.container}>
      <View style={styles.loaderContent}>
        <Text style={styles.redirectText}>✅ URL Analysis Complete</Text>
        <Text style={styles.urlText}>{urlToCheck}</Text>
        <Text style={styles.redirectingText}>Redirecting to browser...</Text>
        <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
      </View>
    </View>
  );

  const renderScreen = () => {
    switch (currentScreen) {
      case 'loader':
        return renderLoaderScreen();
      case 'redirecting':
        return renderRedirectingScreen();
      case 'phishing':
        return renderPhishingScreen();
      default:
        return renderLoaderScreen();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderScreen()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loaderContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  loaderText: {
    fontSize: 20,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  urlText: {
    fontSize: 14,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  timerText: {
    fontSize: 16,
    color: colors.textSecondary,
    opacity: 0.8,
  },
  redirectText: {
    fontSize: 24,
    color: colors.success,
    fontWeight: 'bold',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  redirectingText: {
    fontSize: 18,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  errorContainer: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.error,
    borderRadius: borderRadius.md,
    maxWidth: '90%',
  },
  errorText: {
    color: colors.background,
    fontSize: 14,
    textAlign: 'center',
  },
  phishingContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    justifyContent: 'center',
  },
  phishingHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  phishingIcon: {
    fontSize: 64,
    marginBottom: spacing.sm,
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
    opacity: 0.8,
    textAlign: 'center',
  },
  detailsContainer: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.success,
    flex: 1,
    textAlign: 'right',
  },
  highRisk: {
    color: colors.error,
  },
  warningBadge: {
    backgroundColor: colors.error,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
  },
  warningText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  backButtonText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

