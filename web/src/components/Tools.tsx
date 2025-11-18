import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Search, AlertTriangle, CheckCircle, XCircle, Info, Calendar, Building2, Activity } from 'lucide-react';
import Toast from './Toast';

interface PhishingResult {
  url: string;
  prediction: {
    ml_risk_score: number;
    prediction: string;
    URL: string;
    features: any;
    "inteligence system": {
      malicious: number;
      suspicious: number;
      harmless: number;
      undetected: number;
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
    };
    behaviour_analysis: {
      has_password_field: boolean;
      has_external_form_action: boolean;
      has_hidden_iframe: boolean;
      suspicious_js: boolean;
      num_redirects: number;
    };
  };
}

interface ThreatIntelligenceResult {
  total: number;
  results: Array<{
    firstSeen: string;
    lastSeen: string;
    threatType: string;
    iocType: string;
    value: string;
  }>;
}

const Tools: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'kavach' | 'intelligence'>('kavach');
  const [url, setUrl] = useState('');
  const [ioc, setIoc] = useState('apple*.com');
  const [loading, setLoading] = useState(false);
  const [phishingResult, setPhishingResult] = useState<PhishingResult | null>(null);
  const [threatResult, setThreatResult] = useState<ThreatIntelligenceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
    isVisible: boolean;
  } | null>(null);

  const handlePhishingDetection = async () => {
    if (!url.trim()) {
      setError('Please enter a URL to analyze');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setPhishingResult(null);
      
      const response = await fetch('https://58b00d150f4e.ngrok-free.app/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze URL');
      }

      const result = await response.json();
      setPhishingResult(result);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to analyze URL';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleThreatIntelligence = async () => {
    if (!ioc.trim()) {
      setError('Please enter an IOC to search');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const apiKey = 'at_1UNgtzONHEkOWkrOGNcHVfPnzttxx';
      const response = await fetch(
        `https://threat-intelligence.whoisxmlapi.com/api/v1?apiKey=${apiKey}&ioc=${encodeURIComponent(ioc.trim())}&outputFormat=JSON`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch threat intelligence');
      }

      const result = await response.json();
      setThreatResult(result);
      setToast({
        message: 'Threat intelligence search completed!',
        type: 'success',
        isVisible: true
      });
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch threat intelligence';
      setError(errorMessage);
      setToast({
        message: errorMessage,
        type: 'error',
        isVisible: true
      });
    } finally {
      setLoading(false);
    }
  };

  const closeToast = () => {
    setToast(null);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'safe':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'phishing':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'suspicious':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.7) return 'text-red-600';
    if (score >= 0.4) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatDomainAge = (days: number) => {
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''}${months > 0 ? ` ${months} month${months > 1 ? 's' : ''}` : ''}`;
    }
    return `${months} month${months > 1 ? 's' : ''}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={closeToast}
        />
      )}
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Community</span>
        </button>

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Security Tools</h1>
              <p className="text-gray-600">Advanced threat detection and intelligence gathering tools</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('kavach')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'kavach'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Shield className="h-4 w-4 inline mr-2" />
              Kavach
            </button>
            <button
              onClick={() => setActiveTab('intelligence')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'intelligence'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Search className="h-4 w-4 inline mr-2" />
              IntelligenceAPI
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'kavach' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Phishing Detection (Kavach)</h2>
            <p className="text-gray-600 mb-6">Analyze URLs for potential phishing threats using advanced AI detection</p>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="flex space-x-4 mb-6">
              <div className="flex-1">
                <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                  URL to Analyze
                </label>
                <input
                  type="url"
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handlePhishingDetection}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Analyzing...' : 'Analyze URL'}
                </button>
              </div>
            </div>

            {/* Results */}
            {phishingResult && phishingResult.prediction && (
              <div className="border-t pt-6 space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Results</h3>
                
                {/* Main Status Card */}
                <div className={`border-2 rounded-xl p-6 ${getStatusColor(phishingResult.prediction.prediction)}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {phishingResult.prediction.prediction === 'Safe' ? (
                        <CheckCircle className="h-8 w-8" />
                      ) : (
                        <XCircle className="h-8 w-8" />
                      )}
                      <div>
                        <h4 className="text-sm font-medium opacity-75">Threat Status</h4>
                        <p className="text-2xl font-bold">{phishingResult.prediction.prediction}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <h4 className="text-sm font-medium opacity-75">Risk Score</h4>
                      <p className={`text-3xl font-bold ${getRiskScoreColor(phishingResult.prediction.ml_risk_score)}`}>
                        {(phishingResult.prediction.ml_risk_score * 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Malicious Count */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <span className="text-sm font-medium text-red-900">Malicious</span>
                    </div>
                    <p className="text-2xl font-bold text-red-600">
                      {phishingResult.prediction["inteligence system"]?.malicious || 0}
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      {(phishingResult.prediction["inteligence system"]?.malicious_ratio * 100 || 0).toFixed(1)}% ratio
                    </p>
                  </div>

                  {/* Suspicious Count */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-900">Suspicious</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-600">
                      {phishingResult.prediction["inteligence system"]?.suspicious || 0}
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      {(phishingResult.prediction["inteligence system"]?.suspicious_ratio * 100 || 0).toFixed(1)}% ratio
                    </p>
                  </div>

                  {/* Domain Age */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">Domain Age</span>
                    </div>
                    <p className="text-lg font-bold text-blue-600">
                      {phishingResult.prediction["inteligence system"]?.domain_age_days 
                        ? formatDomainAge(phishingResult.prediction["inteligence system"].domain_age_days)
                        : 'Unknown'}
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      {phishingResult.prediction["inteligence system"]?.domain_age_days || 0} days
                    </p>
                  </div>

                  {/* Registrar Trustworthiness */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Building2 className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium text-green-900">Registrar</span>
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      {phishingResult.prediction["inteligence system"]?.registrar_trustworthiness || 'Unknown'}
                    </p>
                    <p className="text-xs text-green-700 mt-1">Trustworthiness</p>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Domain Status */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Activity className="h-5 w-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">Domain Status</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {phishingResult.prediction["inteligence system"]?.domain_status?.map((status, idx) => (
                        <span key={idx} className="px-3 py-1 bg-white rounded-full text-sm font-medium text-gray-700 border border-gray-300">
                          {status}
                        </span>
                      )) || <span className="text-gray-500 text-sm">No status available</span>}
                    </div>
                  </div>

                  {/* Behaviour Analysis */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Shield className="h-5 w-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">Behaviour Analysis</span>
                    </div>
                    <div className="space-y-2">
                      {phishingResult.prediction.behaviour_analysis?.has_password_field && (
                        <div className="flex items-center space-x-2 text-sm">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-gray-700">Password field detected</span>
                        </div>
                      )}
                      {phishingResult.prediction.behaviour_analysis?.has_external_form_action && (
                        <div className="flex items-center space-x-2 text-sm">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-gray-700">External form action</span>
                        </div>
                      )}
                      {phishingResult.prediction.behaviour_analysis?.has_hidden_iframe && (
                        <div className="flex items-center space-x-2 text-sm">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-gray-700">Hidden iframe detected</span>
                        </div>
                      )}
                      {phishingResult.prediction.behaviour_analysis?.suspicious_js && (
                        <div className="flex items-center space-x-2 text-sm">
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span className="text-gray-700">Suspicious JavaScript</span>
                        </div>
                      )}
                      {phishingResult.prediction.behaviour_analysis?.num_redirects > 0 && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Info className="h-4 w-4 text-yellow-500" />
                          <span className="text-gray-700">
                            {phishingResult.prediction.behaviour_analysis.num_redirects} redirect(s)
                          </span>
                        </div>
                      )}
                      {!phishingResult.prediction.behaviour_analysis?.has_password_field &&
                       !phishingResult.prediction.behaviour_analysis?.has_external_form_action &&
                       !phishingResult.prediction.behaviour_analysis?.has_hidden_iframe &&
                       !phishingResult.prediction.behaviour_analysis?.suspicious_js &&
                       phishingResult.prediction.behaviour_analysis?.num_redirects === 0 && (
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-gray-700">No suspicious behaviour detected</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'intelligence' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Threat Intelligence API</h2>
            <p className="text-gray-600 mb-6">Search for threat intelligence data using IOC patterns</p>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="flex space-x-4 mb-6">
              <div className="flex-1">
                <label htmlFor="ioc" className="block text-sm font-medium text-gray-700 mb-2">
                  IOC Pattern (e.g., apple*.com)
                </label>
                <input
                  type="text"
                  id="ioc"
                  value={ioc}
                  onChange={(e) => setIoc(e.target.value)}
                  placeholder="Enter IOC pattern to search"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleThreatIntelligence}
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Searching...' : 'Search IOC'}
                </button>
              </div>
            </div>

            {/* Results */}
            {threatResult && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Threat Intelligence Results</h3>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center space-x-2 mb-3">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <span className="font-medium text-gray-700">Total Results: {threatResult.total}</span>
                  </div>
                </div>

                {threatResult.results.length > 0 && (
                  <div className="space-y-3">
                    {threatResult.results.slice(0, 20).map((result, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{result.value}</span>
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            result.threatType === 'malware' ? 'bg-red-100 text-red-800' :
                            result.threatType === 'suspicious' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {result.threatType}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Type:</span> {result.iocType}
                          </div>
                          <div>
                            <span className="font-medium">First Seen:</span> {new Date(result.firstSeen).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Last Seen:</span> {new Date(result.lastSeen).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Threat Level:</span> {result.threatType}
                          </div>
                        </div>
                      </div>
                    ))}
                    {threatResult.results.length > 20 && (
                      <div className="text-center text-gray-500 py-4">
                        Showing first 20 results of {threatResult.total} total results
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tools;
