import React, { useState, useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Linking } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/theme';
import { getStoredToken } from '../services/paymentApi';
import { kawachService } from '../services/kawachService';

// Screens
import HomeScreen from '../screens/HomeScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import ManageScreen from '../screens/ManageScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginScreen from '../screens/LoginScreen';
import QRScannerScreen from '../screens/QRScannerScreen';
import AmountInputScreen from '../screens/AmountInputScreen';
import PINInputScreen from '../screens/PINInputScreen';
import PhishingDetectorScreen from '../screens/PhishingDetectorScreen';
import MyQRCodeScreen from '../screens/MyQRCodeScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="list" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Manage"
        component={ManageScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="settings" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigationRef = useRef<NavigationContainerRef<any>>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = await getStoredToken();
    setIsAuthenticated(!!token);
  };

  // Handle deep links for Kawach auto-activation
  useEffect(() => {
    // Handle initial URL when app is opened from a link
    const handleInitialURL = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          await handleDeepLink(initialUrl);
        }
      } catch (error) {
        console.error('Error handling initial URL:', error);
      }
    };

    // Handle URLs when app is already running
    const handleURLChange = (event: { url: string }) => {
      handleDeepLink(event.url);
    };

    // Set up listeners
    handleInitialURL();
    const subscription = Linking.addEventListener('url', handleURLChange);

    // Cleanup
    return () => {
      subscription.remove();
    };
  }, [isAuthenticated]);

  const handleDeepLink = async (url: string) => {
    console.log('Deep link received:', url);

    // Check if Kawach is enabled
    const kawachEnabled = await kawachService.isEnabled();
    
    // Extract the actual URL from deep link
    let targetUrl = url;
    
    // Handle different URL schemes
    if (url.startsWith('urldetect://') || url.startsWith('urldetect:')) {
      targetUrl = url.replace('urldetect://', '').replace('urldetect:', '');
    } else if (url.startsWith('http://') || url.startsWith('https://')) {
      // Direct HTTP/HTTPS link - this is what WhatsApp sends
      targetUrl = url;
    }

    // Auto-activate Kawach for any external URL (cold flow)
    // This ensures protection is always on when links come from WhatsApp or other apps
    if (targetUrl && (targetUrl.startsWith('http://') || targetUrl.startsWith('https://'))) {
      console.log('Auto-activating Kawach for URL:', targetUrl);
      
      // Enable Kawach if not already enabled
      if (!kawachEnabled) {
        await kawachService.enable();
        console.log('Kawach auto-enabled for incoming link');
      }

      // Navigate to PhishingDetector screen with the URL
      // Wait for navigation to be ready
      if (navigationRef.current?.isReady()) {
        navigationRef.current.navigate('PhishingDetector', { url: targetUrl });
      } else {
        // If navigation isn't ready, wait a bit and try again
        setTimeout(() => {
          if (navigationRef.current?.isReady()) {
            navigationRef.current.navigate('PhishingDetector', { url: targetUrl });
          }
        }, 1000);
      }
    }
  };

  if (isAuthenticated === null) {
    // Return null or loading screen while checking auth
    return null;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={isAuthenticated ? 'MainTabs' : 'Login'}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="PhishingDetector" component={PhishingDetectorScreen} />
        <Stack.Screen name="QRScanner" component={QRScannerScreen} />
        <Stack.Screen name="MyQRCode" component={MyQRCodeScreen} />
        <Stack.Screen name="AmountInput" component={AmountInputScreen} />
        <Stack.Screen name="PINInput" component={PINInputScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

