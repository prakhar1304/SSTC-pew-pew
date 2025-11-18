import { api } from '../lib/api';

export interface URLCheckRequest {
  url: string;
}

export interface URLCheckResponse {
  domain: string;
  url: string;
  safetyRating: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';
  safetyLevel: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  maxScore: number;
  scorePercentage: number;
  breakdown: {
    domain: {
      score: number;
      maxScore: number;
      reasons: string[];
    };
    urlPath: {
      score: number;
      maxScore: number;
      reasons: string[];
    };
    whois: {
      score: number;
      maxScore: number;
      reasons: string[];
    };
    reputation: {
      score: number;
      maxScore: number;
      reasons: string[];
    };
    threatIntel: {
      score: number;
      maxScore: number;
      reasons: string[];
    };
  };
  topReasons: string[];
  timestamp: string;
  rawData: {
    whois: {
      domainName: string;
      createdDate: string;
      updatedDate: string;
      expiresDate: string;
      registrar: string;
      registrantOrg: string;
      registrantCountry: string;
      nameServers: string[];
      status: string;
      estimatedDomainAge: number;
    };
    reputation: {
      mode: string;
      reputationScore: number;
      testResults: Array<{
        test: string;
        testCode: number;
        warnings: Array<{
          warningDescription: string;
          warningCode: number;
        }>;
      }>;
    };
    threatIntelligence: {
      total: number;
      results: any[];
    };
  };
}

export interface DetectionStats {
  totalUrlsAnalyzed: number;
  threatsDetected: number;
  successRate: number;
  lastUpdated: string;
}

class DetectionService {
  private readonly STATS_KEY = 'detection_stats';
  private readonly HISTORY_KEY = 'detection_history';

  // Check URL using the API
  async checkURL(url: string): Promise<URLCheckResponse> {
    try {
      const response = await api.post('/directory/check-url', { url });
      this.updateStats(response.data);
      this.addToHistory(response.data);
      return response.data;
    } catch (error) {
      console.error('URL check failed:', error);
      throw error;
    }
  }

  // Get local statistics
  getStats(): DetectionStats {
    const stored = localStorage.getItem(this.STATS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Default stats
    const defaultStats: DetectionStats = {
      totalUrlsAnalyzed: 0,
      threatsDetected: 0,
      successRate: 100,
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(this.STATS_KEY, JSON.stringify(defaultStats));
    return defaultStats;
  }

  // Update statistics based on new scan result
  private updateStats(result: URLCheckResponse) {
    const stats = this.getStats();
    
    stats.totalUrlsAnalyzed += 1;
    
    if (result.safetyRating !== 'SAFE') {
      stats.threatsDetected += 1;
    }
    
    stats.successRate = ((stats.totalUrlsAnalyzed - stats.threatsDetected) / stats.totalUrlsAnalyzed) * 100;
    stats.lastUpdated = new Date().toISOString();
    
    localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
  }

  // Get scan history
  getHistory(): URLCheckResponse[] {
    const stored = localStorage.getItem(this.HISTORY_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  }

  // Add result to history
  private addToHistory(result: URLCheckResponse) {
    const history = this.getHistory();
    const newHistory = [result, ...history].slice(0, 20); // Keep last 20 scans
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(newHistory));
  }

  // Clear history
  clearHistory() {
    localStorage.removeItem(this.HISTORY_KEY);
  }

  // Reset statistics
  resetStats() {
    localStorage.removeItem(this.STATS_KEY);
  }
}

export const detectionService = new DetectionService();
export default detectionService;
