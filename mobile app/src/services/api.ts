// Kawach API Configuration - For URL detection/phishing
const KAWACH_API_BASE_URL = 'https://58b00d150f4e.ngrok-free.app';

// Type definitions based on the API response structure
export interface PredictRequest {
  url: string;
}

export interface IntelligenceSystem {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  timeout: number;
  malicious_ratio: number;
  suspicious_ratio: number;
  domain_age_days: number;
  registrar_trustworthiness: string;
  registrant_email_type: string;
  registrant_name_authenticity: string;
  country_of_registrant: string;
  tld_country_mismatch: boolean;
  domain_status: string[];
  name_servers: string[];
}

export interface BehaviourAnalysis {
  has_password_field: boolean;
  has_external_form_action: boolean;
  has_hidden_iframe: boolean;
  suspicious_js: boolean;
  num_redirects: number;
}

export interface PredictionData {
  ml_risk_score: number;
  prediction: string;
  URL: string;
  features: {
    [key: string]: number;
  };
  "inteligence system": IntelligenceSystem;
  behaviour_analysis: BehaviourAnalysis;
}

export interface PredictResponse {
  url: string;
  prediction: PredictionData;
}

class KawachApiService {
  private baseURL: string;

  constructor(baseURL: string = KAWACH_API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Predict if a URL is phishing
   * @param url - The URL to check
   * @returns Promise with prediction result
   */
  async predict(url: string): Promise<PredictResponse> {
    try {
        console.log('Predicting URL:'  , url);
        
      const response = await fetch(`${this.baseURL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      response.json().then(data => {
        console.log('Prediction result:', data);
      });
      return data;
    } catch (error) {
      console.error('Predict API error:', error);
      throw error;
    }
  }
}

// Export singleton instance for Kawach API
export const kawachApiService = new KawachApiService();

