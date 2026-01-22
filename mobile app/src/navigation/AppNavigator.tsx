import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Linking } from 'react-native';
import UrlSecurityScreen from '../screens/UrlSecurityScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const navigationRef = useRef<NavigationContainerRef<any>>(null);

  // Handle deep links to intercept all URL clicks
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
  }, []);

  const handleDeepLink = async (url: string) => {
    console.log('Deep link received:', url);

    // Extract the actual URL from deep link
    let targetUrl = url;
    
    // Handle different URL schemes
    if (url.startsWith('urldetect://') || url.startsWith('urldetect:')) {
      targetUrl = url.replace('urldetect://', '').replace('urldetect:', '');
    } else if (url.startsWith('http://') || url.startsWith('https://')) {
      // Direct HTTP/HTTPS link - this is what WhatsApp sends
      targetUrl = url;
    }

    // Navigate to UrlSecurity screen with the URL
    if (targetUrl && (targetUrl.startsWith('http://') || targetUrl.startsWith('https://'))) {
      console.log('Intercepting URL:', targetUrl);
      
      // Wait for navigation to be ready
      if (navigationRef.current?.isReady()) {
        navigationRef.current.navigate('UrlSecurity', { url: targetUrl });
      } else {
        // If navigation isn't ready, wait a bit and try again
        setTimeout(() => {
          if (navigationRef.current?.isReady()) {
            navigationRef.current.navigate('UrlSecurity', { url: targetUrl });
          }
        }, 1000);
      }
    }
  };

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName="UrlSecurity"
      >
        <Stack.Screen name="UrlSecurity" component={UrlSecurityScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
