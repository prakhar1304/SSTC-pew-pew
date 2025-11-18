/**
 * Kawach Service - Manages Kawach protection state
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KAWACH_ENABLED_KEY = '@kawach_enabled';

export const kawachService = {
  /**
   * Check if Kawach protection is enabled
   */
  async isEnabled(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(KAWACH_ENABLED_KEY);
      // Default to true (enabled) if not set
      return value === null ? true : value === 'true';
    } catch (error) {
      console.error('Error checking Kawach state:', error);
      return true; // Default to enabled on error
    }
  },

  /**
   * Enable Kawach protection
   */
  async enable(): Promise<void> {
    try {
      await AsyncStorage.setItem(KAWACH_ENABLED_KEY, 'true');
    } catch (error) {
      console.error('Error enabling Kawach:', error);
      throw error;
    }
  },

  /**
   * Disable Kawach protection
   */
  async disable(): Promise<void> {
    try {
      await AsyncStorage.setItem(KAWACH_ENABLED_KEY, 'false');
    } catch (error) {
      console.error('Error disabling Kawach:', error);
      throw error;
    }
  },

  /**
   * Toggle Kawach protection
   */
  async toggle(): Promise<boolean> {
    try {
      const currentState = await this.isEnabled();
      const newState = !currentState;
      await AsyncStorage.setItem(KAWACH_ENABLED_KEY, newState.toString());
      return newState;
    } catch (error) {
      console.error('Error toggling Kawach:', error);
      throw error;
    }
  },
};

