// Payment API Configuration - Separate backend from Kawach API
import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Payment API Base URL - Update this with your payment backend URL
const PAYMENT_API_BASE_URL = __DEV__
  ? 'https://supercritically-unkempt-chad.ngrok-free.dev/api' // For local development
  : 'https://supercritically-unkempt-chad.ngrok-free.dev/api'; // For production

// Create axios instance for Payment API
export const paymentApiClient: AxiosInstance = axios.create({
  baseURL: PAYMENT_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
  timeout: 10000,
});

// Request interceptor to add token
paymentApiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('payment_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting payment token:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
paymentApiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage
      try {
        await AsyncStorage.removeItem('payment_token');
        await AsyncStorage.removeItem('payment_user');
      } catch (e) {
        console.error('Error clearing payment storage:', e);
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      name: string;
      phoneNumber: string;
      balance: number;
      profileCreated: boolean;
      pinCreated: boolean;
      paymentId?: string;
    };
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  phoneNumber: string;
  balance: number;
  profileCreated: boolean;
  pinCreated: boolean;
  paymentId?: string;
}

// Login user
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
    console.log('Login data:', data);
  const response = await paymentApiClient.post<AuthResponse>('/auth/login', data);
  console.log('Login response:', response.data);
  return response.data;
};

// Store auth data
export const storeAuthData = async (token: string, user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem('payment_token', token);
    await AsyncStorage.setItem('payment_user', JSON.stringify(user));
  } catch (error) {
    console.error('Error storing payment auth data:', error);
    throw error;
  }
};

// Get stored token
export const getStoredToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('payment_token');
  } catch (error) {
    console.error('Error getting payment token:', error);
    return null;
  }
};

// Get stored user
export const getStoredUser = async (): Promise<User | null> => {
  try {
    const userStr = await AsyncStorage.getItem('payment_user');
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error getting payment user:', error);
    return null;
  }
};

// Clear auth data (logout)
export const clearAuthData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('payment_token');
    await AsyncStorage.removeItem('payment_user');
  } catch (error) {
    console.error('Error clearing payment auth data:', error);
    throw error;
  }
};

// Store saved credentials (Remember Me)
export const storeSavedCredentials = async (email: string, password: string): Promise<void> => {
  try {
    await AsyncStorage.setItem('savedEmail', email);
    await AsyncStorage.setItem('savedPassword', password);
    await AsyncStorage.setItem('rememberMe', 'true');
  } catch (error) {
    console.error('Error storing saved credentials:', error);
    throw error;
  }
};

// Get saved credentials
export const getSavedCredentials = async (): Promise<{ email: string; password: string } | null> => {
  try {
    const rememberMe = await AsyncStorage.getItem('rememberMe');
    if (rememberMe !== 'true') return null;

    const email = await AsyncStorage.getItem('savedEmail');
    const password = await AsyncStorage.getItem('savedPassword');
    
    if (email && password) {
      return { email, password };
    }
    return null;
  } catch (error) {
    console.error('Error getting saved credentials:', error);
    return null;
  }
};

// Clear saved credentials
export const clearSavedCredentials = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('savedEmail');
    await AsyncStorage.removeItem('savedPassword');
    await AsyncStorage.removeItem('rememberMe');
  } catch (error) {
    console.error('Error clearing saved credentials:', error);
    throw error;
  }
};

// Payment API
export interface TransferRequest {
  receiverPaymentId: string;
  amount: number;
  pin: string;
}

export interface TransferResponse {
  success: boolean;
  message: string;
  data?: {
    transactionId: string;
    amount: number;
    receiver: {
      name: string;
      paymentId: string;
    };
    whitelistTag?: string | null;
    senderNewBalance: number;
    timestamp: string;
    paymentId?: string;
    blacklistReason?: string;
    addedAt?: string;
  };
  alert?: string;
  reason?: string;
}

export interface Transaction {
  _id: string;
  type: string;
  amount: number;
  status: string;
  timestamp: string;
  senderId?: {
    name: string;
    paymentId: string;
  };
  receiverId?: {
    name: string;
    paymentId: string;
  };
}

export interface TransactionsResponse {
  success: boolean;
  data: {
    transactions: Transaction[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
    currentBalance: number;
  };
}

// Transfer money
export const transferMoney = async (data: TransferRequest): Promise<TransferResponse> => {
  const response = await paymentApiClient.post<TransferResponse>('/payment/transfer', data);
  return response.data;
};

// Get transaction history
export const getTransactions = async (
  limit: number = 50,
  page: number = 1
): Promise<TransactionsResponse> => {
  const response = await paymentApiClient.get<TransactionsResponse>(
    `/payment/transactions?limit=${limit}&page=${page}`
  );
  return response.data;
};

// Profile API
export interface ProfileData {
  profile: {
    _id: string;
    userId: string;
    age?: number;
    monthlyIncome?: number;
    sideIncome?: number;
    location?: string;
    dependents?: number;
    occupation?: string;
    financialStatus?: string;
    summary?: string;
    savingsRecommendation?: string;
    expenses?: {
      rent?: number;
      utilities?: number;
      groceries?: number;
      transportation?: number;
      entertainment?: number;
      other?: number;
    };
    emis?: Array<{
      name: string;
      amount: number;
      dueDate: number;
      _id: string;
    }>;
    aiAnalysis?: {
      financialStatus?: string;
      summary?: string;
      savingsRecommendation?: string;
      debtToIncomeRatio?: string;
      emergencyFund?: string;
      keyInsights?: string[];
      riskFactors?: string[];
      optimizationTips?: string[];
    };
    createdAt?: string;
    updatedAt?: string;
  };
  paymentId: string;
  balance: number;
}

export interface ProfileResponse {
  success: boolean;
  data: ProfileData;
}

// Get user profile
export const getProfile = async (): Promise<ProfileResponse> => {
  const response = await paymentApiClient.get<ProfileResponse>('/profile/me');
  return response.data;
};

