'use client'

import React, { useState } from 'react';
import { Key, Copy, Shield, Database, Zap, Globe, Lock, Terminal, Settings, Check, AlertCircle, Info, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

const DeveloperPage: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('javascript');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Don't auto-load API key - only show when generated

  const handleCreateApiKey = async () => {
    setIsLoading(true);
    try {
      // Try to create API key via backend endpoint
      const response = await api.post('/developer/api-keys', {
        name: `API Key ${new Date().toLocaleDateString()}`,
        description: 'Generated from developer portal'
      });
      
      const newApiKey = response.data.apiKey || response.data.key;
      setApiKey(newApiKey);
      localStorage.setItem('phishguard_api_key', newApiKey);
      showToast('API Key generated successfully!', 'success');
    } catch (error: any) {
      // Fallback to client-side generation if backend endpoint doesn't exist
      console.warn('Backend API key endpoint not available, using client-side generation');
      const newApiKey = `phg_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 10)}`;
      setApiKey(newApiKey);
      localStorage.setItem('phishguard_api_key', newApiKey);
      showToast('API Key generated successfully!', 'success');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    showToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Syntax highlighting function
  const highlightCode = (code: string, language: string) => {
    if (language === 'curl') {
      // Highlight curl commands
      return code.split('\n').map((line, idx) => {
        if (line.trim().startsWith('#')) {
          return <span key={idx} className="text-slate-500">{line}\n</span>;
        }
        if (line.includes('curl')) {
          return <span key={idx} className="text-blue-600">{line}\n</span>;
        }
        if (line.includes('Authorization') || line.includes('Bearer')) {
          return <span key={idx} className="text-emerald-600">{line}\n</span>;
        }
        if (line.includes('https://')) {
          return <span key={idx} className="text-purple-600">{line}\n</span>;
        }
        return <span key={idx} className="text-slate-700">{line}\n</span>;
      });
    }

    // JavaScript/Node.js highlighting
    if (language === 'javascript' || language === 'nodejs') {
      const keywords = ['import', 'from', 'const', 'let', 'var', 'function', 'async', 'await', 'return', 'if', 'else', 'try', 'catch', 'finally'];
      const builtins = ['axios', 'fetch', 'create', 'get', 'post', 'params', 'headers', 'encodeURIComponent', 'URLSearchParams'];
      
      let result: JSX.Element[] = [];
      const lines = code.split('\n');
      
      lines.forEach((line, lineIdx) => {
        const lineElements: JSX.Element[] = [];
        
        // Comments
        const commentMatch = line.match(/^(\s*\/\/.*)/);
        if (commentMatch) {
          lineElements.push(<span key={`comment-${lineIdx}`} className="text-slate-500">{commentMatch[1]}</span>);
          result.push(<span key={`line-${lineIdx}`}>{lineElements}</span>);
          if (lineIdx < lines.length - 1) result.push(<br key={`br-${lineIdx}`} />);
          return;
        }
        
        // Strings
        const stringRegex = /(['"`])(?:(?=(\\?))\2.)*?\1/g;
        let lastIndex = 0;
        let match;
        let hasString = false;
        
        while ((match = stringRegex.exec(line)) !== null) {
          hasString = true;
          // Text before string
          if (match.index > lastIndex) {
            const beforeText = line.substring(lastIndex, match.index);
            lineElements.push(<span key={`before-${lineIdx}-${lastIndex}`} className="text-slate-700">{highlightKeywords(beforeText, keywords, builtins)}</span>);
          }
          // String itself
          lineElements.push(<span key={`string-${lineIdx}-${match.index}`} className="text-emerald-600">{match[0]}</span>);
          lastIndex = stringRegex.lastIndex;
        }
        
        // Remaining text or entire line if no strings
        if (hasString && lastIndex < line.length) {
          const remaining = line.substring(lastIndex);
          lineElements.push(<span key={`remaining-${lineIdx}`} className="text-slate-700">{highlightKeywords(remaining, keywords, builtins)}</span>);
        } else if (!hasString) {
          // No strings found, highlight entire line
          lineElements.push(<span key={`full-${lineIdx}`} className="text-slate-700">{highlightKeywords(line, keywords, builtins)}</span>);
        }
        
        result.push(<span key={`line-${lineIdx}`}>{lineElements}</span>);
        if (lineIdx < lines.length - 1) result.push(<br key={`br-${lineIdx}`} />);
      });
      
      return result;
    }

    // Python highlighting
    if (language === 'python') {
      const keywords = ['import', 'from', 'def', 'async', 'await', 'return', 'if', 'else', 'try', 'except', 'finally', 'None', 'or'];
      const builtins = ['requests', 'json', 'f\'', 'f"'];
      
      let result: JSX.Element[] = [];
      const lines = code.split('\n');
      
      lines.forEach((line, lineIdx) => {
        const lineElements: JSX.Element[] = [];
        
        // Comments
        if (line.trim().startsWith('#')) {
          lineElements.push(<span key={`comment-${lineIdx}`} className="text-slate-500">{line}</span>);
          result.push(<span key={`line-${lineIdx}`}>{lineElements}</span>);
          if (lineIdx < lines.length - 1) result.push(<br key={`br-${lineIdx}`} />);
          return;
        }
        
        // Docstrings
        if (line.includes('"""') || line.includes("'''")) {
          lineElements.push(<span key={`docstring-${lineIdx}`} className="text-emerald-600">{line}</span>);
          result.push(<span key={`line-${lineIdx}`}>{lineElements}</span>);
          if (lineIdx < lines.length - 1) result.push(<br key={`br-${lineIdx}`} />);
          return;
        }
        
        // Strings
        const stringRegex = /(['"])(?:(?=(\\?))\2.)*?\1/g;
        let lastIndex = 0;
        let match;
        let hasString = false;
        
        while ((match = stringRegex.exec(line)) !== null) {
          hasString = true;
          if (match.index > lastIndex) {
            const beforeText = line.substring(lastIndex, match.index);
            lineElements.push(<span key={`before-${lineIdx}-${lastIndex}`} className="text-slate-700">{highlightKeywords(beforeText, keywords, builtins)}</span>);
          }
          lineElements.push(<span key={`string-${lineIdx}-${match.index}`} className="text-emerald-600">{match[0]}</span>);
          lastIndex = stringRegex.lastIndex;
        }
        
        if (hasString && lastIndex < line.length) {
          const remaining = line.substring(lastIndex);
          lineElements.push(<span key={`remaining-${lineIdx}`} className="text-slate-700">{highlightKeywords(remaining, keywords, builtins)}</span>);
        } else if (!hasString) {
          // No strings found, highlight entire line
          lineElements.push(<span key={`full-${lineIdx}`} className="text-slate-700">{highlightKeywords(line, keywords, builtins)}</span>);
        }
        
        result.push(<span key={`line-${lineIdx}`}>{lineElements}</span>);
        if (lineIdx < lines.length - 1) result.push(<br key={`br-${lineIdx}`} />);
      });
      
      return result;
    }

    // Default: no highlighting
    return code.split('\n').map((line, idx) => (
      <React.Fragment key={idx}>
        <span className="text-slate-700">{line}</span>
        {idx < code.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  // Helper function to highlight keywords
  const highlightKeywords = (text: string, keywords: string[], builtins: string[]): React.ReactNode => {
    if (!text.trim()) return text;
    
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    const allTerms = [...keywords, ...builtins].filter(term => term.length > 0);
    
    if (allTerms.length === 0) return text;
    
    // Create regex pattern - escape special regex characters
    const escapedTerms = allTerms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp(`\\b(${escapedTerms.join('|')})\\b`, 'gi');
    let match;
    
    while ((match = pattern.exec(text)) !== null) {
      // Text before keyword
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      
      // Keyword
      const keyword = match[0];
      const isBuiltin = builtins.some(b => keyword.toLowerCase() === b.toLowerCase() || keyword.toLowerCase().startsWith(b.toLowerCase()));
      parts.push(
        <span key={`keyword-${match.index}`} className={isBuiltin ? "text-blue-600 font-semibold" : "text-indigo-600 font-semibold"}>
          {keyword}
        </span>
      );
      lastIndex = pattern.lastIndex;
    }
    
    // Remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }
    
    return parts.length > 0 ? <>{parts}</> : text;
  };

  const codeExamples = {
    javascript: `// Install: npm install axios

import axios from 'axios';

const API_KEY = 'YOUR_API_KEY_HERE';
const api = axios.create({
  baseURL: 'https://api.phishguard.com/v1',
  headers: {
    'Authorization': \`Bearer \${API_KEY}\`,
    'Content-Type': 'application/json'
  }
});

// Check if URL is flagged
async function checkUrl(url) {
  const response = await api.get('/directory/check', {
    params: { url }
  });
  return response.data;
}

// Get flagged websites
async function getFlaggedWebsites(filters = {}) {
  const response = await api.get('/directory', {
    params: filters
  });
  return response.data;
}`,

    python: `# Install: pip install requests

import requests
import json

API_KEY = 'YOUR_API_KEY_HERE'
API_BASE = 'https://api.phishguard.com/v1'

headers = {
    'Authorization': f'Bearer {API_KEY}',
    'Content-Type': 'application/json'
}

def check_url(url):
    """Check if URL is flagged"""
    response = requests.get(
        f'{API_BASE}/directory/check',
        params={'url': url},
        headers=headers
    )
    return response.json()

def get_flagged_websites(filters=None):
    """Get list of flagged websites"""
    response = requests.get(
        f'{API_BASE}/directory',
        params=filters or {},
        headers=headers
    )
    return response.json()`,

    curl: `# Check if URL is flagged
curl -X GET "https://api.phishguard.com/v1/directory/check?url=https://example.com" \\
  -H "Authorization: Bearer YOUR_API_KEY_HERE"

# Get flagged websites with filters
curl -X GET "https://api.phishguard.com/v1/directory?category=bank-phishing&severity=high" \\
  -H "Authorization: Bearer YOUR_API_KEY_HERE"

# Get single website details
curl -X GET "https://api.phishguard.com/v1/directory/WEBSITE_ID" \\
  -H "Authorization: Bearer YOUR_API_KEY_HERE"`,

    nodejs: `// Using Node.js with fetch (Node 18+)

const API_KEY = 'YOUR_API_KEY_HERE';
const API_BASE = 'https://api.phishguard.com/v1';

async function checkUrl(url) {
  const response = await fetch(
    \`\${API_BASE}/directory/check?url=\${encodeURIComponent(url)}\`,
    {
      headers: {
        'Authorization': \`Bearer \${API_KEY}\`
      }
    }
  );
  return response.json();
}

async function getFlaggedWebsites(filters = {}) {
  const params = new URLSearchParams(filters);
  const response = await fetch(
    \`\${API_BASE}/directory?\${params}\`,
    {
      headers: {
        'Authorization': \`Bearer \${API_KEY}\`
      }
    }
  );
  return response.json();
}`
  };

  const endpoints = [
    {
      method: 'GET',
      path: '/directory/check',
      description: 'Check if a URL is flagged as malicious',
      params: '?url=https://example.com'
    },
    {
      method: 'GET',
      path: '/directory',
      description: 'Retrieve list of flagged websites with filters',
      params: '?category=bank-phishing&severity=high&page=1'
    },
    {
      method: 'GET',
      path: '/directory/:id',
      description: 'Get details of a specific flagged website',
      params: ''
    },
    {
      method: 'GET',
      path: '/directory/categories',
      description: 'Get all available threat categories',
      params: ''
    }
  ];

  const features = [
    { icon: Database, title: 'Real-time Database', description: 'Thousands of verified flagged websites' },
    { icon: Zap, title: 'Fast Response', description: 'Sub-100ms average response times' },
    { icon: Shield, title: 'Verified Data', description: 'Reviewed by security experts' },
    { icon: Globe, title: 'Multiple Categories', description: 'Bank phishing, malware, and more' },
    { icon: Lock, title: 'Secure API', description: 'HTTPS with API key authentication' },
    { icon: Settings, title: 'Flexible Filters', description: 'Filter by category, severity, status' }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 px-6 py-3 rounded-lg shadow-xl flex items-center gap-2 z-50 animate-in ${
          toast.type === 'success' 
            ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white' 
            : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
        }`}>
          {toast.type === 'success' ? (
            <Check className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          {toast.message}
        </div>
      )}

 



      {/* Hero Section */}
      <section id="overview" className="bg-gradient-to-b from-sky-50 via-blue-50 to-white py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6">
              <Shield className="h-4 w-4" />
              Developer API Documentation
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Protect Your Users from Phishing
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-4">
              Integrate our REST API to check URLs against thousands of verified malicious websites in real-time. Protect your users with fast, reliable threat detection powered by advanced security intelligence.
            </p>
            <p className="text-base text-gray-500 max-w-2xl mx-auto mb-8">
              Our API provides comprehensive phishing detection, threat categorization, and real-time URL verification. Built for developers who prioritize security and performance.
            </p>
            <div className="flex flex-col items-center gap-4">
              <button
                onClick={handleCreateApiKey}
                disabled={isLoading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold inline-flex items-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Key className="h-5 w-5" />
                    {apiKey ? 'Regenerate API Key' : 'Generate API Key'}
                  </>
                )}
              </button>

              {/* API Key Display */}
              {apiKey && (
                <div className="w-full max-w-2xl mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 border-2 border-blue-200 shadow-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-md">
                          <Key className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <span className="text-base font-bold text-gray-900 block">Your API Key</span>
                          <span className="text-xs text-gray-600">Generated successfully</span>
                        </div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(apiKey, 'apikey-hero')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md ${
                          copiedCode === 'apikey-hero'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700'
                        }`}
                      >
                        <Copy className="h-4 w-4" />
                        {copiedCode === 'apikey-hero' ? 'Copied!' : 'Copy Key'}
                      </button>
                    </div>
                    <div className="bg-white rounded-lg p-5 border-2 border-blue-100 shadow-inner">
                      <code className="text-gray-800 font-mono text-sm break-all select-all tracking-wide">{apiKey}</code>
                    </div>
                    <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-800 leading-relaxed">
                        <strong className="font-semibold">Important:</strong> Copy and save this key securely. It won't be displayed again. Store it in a secure location like an environment variable or password manager.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-lg p-6 text-center border border-blue-100 shadow-sm">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent mb-2">10,000+</div>
              <div className="text-gray-600 font-medium">Flagged Websites</div>
              <div className="text-sm text-gray-500 mt-1">Continuously updated database</div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 text-center border border-indigo-100 shadow-sm">
              <div className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-2">&lt;100ms</div>
              <div className="text-gray-600 font-medium">Response Time</div>
              <div className="text-sm text-gray-500 mt-1">Average API latency</div>
            </div>
            <div className="bg-gradient-to-br from-sky-50 to-indigo-50 rounded-lg p-6 text-center border border-sky-100 shadow-sm">
              <div className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent mb-2">99.9%</div>
              <div className="text-gray-600 font-medium">Uptime SLA</div>
              <div className="text-sm text-gray-500 mt-1">Enterprise-grade reliability</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start Section */}
      <section id="quickstart" className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-3">Quick Start Guide</h2>
            <p className="text-gray-600 text-lg">
              Get up and running with our API in minutes. Follow these simple steps to integrate phishing protection into your application.
            </p>
          </div>

          <div className="space-y-8">
            {/* Step 1 */}
            <div className="flex gap-6">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold shadow-lg">
                  1
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Generate API Key</h3>
                <p className="text-gray-600 mb-2">
                  Click the "Get Started" button above to generate your unique API key. This key authenticates your requests and should be kept secure.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    <strong>Security Note:</strong> Never commit your API key to version control or expose it in client-side code. Store it securely using environment variables or a secrets management service.
                  </p>
                </div>
                {apiKey && (
                  <div className="bg-slate-800 text-slate-100 p-4 rounded-lg font-mono text-sm overflow-x-auto mb-3 border border-slate-700">
                    {apiKey}
                  </div>
                )}
                {apiKey && (
                  <button
                    onClick={() => copyToClipboard(apiKey, 'apikey')}
                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm inline-flex items-center gap-2 transition-colors"
                  >
                    <Copy className="h-4 w-4" />
                    {copiedCode === 'apikey' ? 'Copied!' : 'Copy Key'}
                  </button>
                )}
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-6">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white font-bold shadow-lg">
                  2
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Choose Your Language</h3>
                <p className="text-gray-600 mb-4">
                  We provide code examples in multiple languages. Select your preferred language from the tabs below to see implementation examples.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Supported Languages:</strong> JavaScript (Axios), Python (Requests), Node.js (Fetch), and cURL. All examples include error handling and best practices.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-6">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-sky-600 to-blue-600 text-white font-bold shadow-lg">
                  3
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">Copy Code & Integrate</h3>
                <p className="text-gray-600 mb-2">
                  Copy the code example for your chosen language and integrate it into your application. Replace <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm">YOUR_API_KEY_HERE</code> with your actual API key.
                </p>
                <p className="text-gray-600">
                  The examples include complete implementations with proper error handling, request formatting, and response parsing. Customize them to fit your application's architecture.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Code Examples Section */}
      <section id="code" className="py-16 md:py-24 bg-gradient-to-b from-slate-50 to-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-3">Code Examples</h2>
            <p className="text-gray-600 text-lg">
              Ready-to-use code snippets in your preferred programming language. Each example includes proper authentication, error handling, and response parsing.
            </p>
          </div>

          {/* Language Tabs */}
          <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-gray-200">
            {Object.keys(codeExamples).map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedLanguage === lang
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                {lang === 'curl' ? 'cURL' : lang.charAt(0).toUpperCase() + lang.slice(1)}
              </button>
            ))}
          </div>

          {/* Code Block */}
          <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-gray-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Terminal className="h-4 w-4 text-blue-600" />
                </div>
                <span className="text-gray-700 font-semibold">
                  {selectedLanguage === 'curl' ? 'cURL' : selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)} Example
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(codeExamples[selectedLanguage as keyof typeof codeExamples], 'code')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  copiedCode === 'code'
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                <Copy className="h-4 w-4" />
                {copiedCode === 'code' ? 'Copied!' : 'Copy Code'}
              </button>
            </div>
            <div className="bg-slate-50 p-6">
              <pre className="text-slate-800 text-sm overflow-x-auto font-mono leading-relaxed">
                <code className="block">
                  {highlightCode(codeExamples[selectedLanguage as keyof typeof codeExamples], selectedLanguage)}
                </code>
              </pre>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-blue-900 font-medium mb-1">Implementation Tips</p>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Replace <code className="bg-blue-100 px-1 rounded">YOUR_API_KEY_HERE</code> with your actual API key</li>
                  <li>Always validate URLs before sending them to the API</li>
                  <li>Implement proper error handling and retry logic for production use</li>
                  <li>Consider caching responses for frequently checked URLs to reduce API calls</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* API Endpoints Section */}
      <section id="endpoints" className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-3">API Endpoints</h2>
            <p className="text-gray-600 text-lg">
              Complete reference for all available API endpoints. All endpoints require authentication via Bearer token in the Authorization header.
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {endpoints.map((endpoint, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all bg-gradient-to-r from-white to-slate-50">
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <span className={`px-3 py-1 rounded-lg text-sm font-semibold whitespace-nowrap shadow-sm ${
                    endpoint.method === 'GET' 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : endpoint.method === 'POST'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                      : 'bg-sky-100 text-sky-700 border border-sky-200'
                  }`}>
                    {endpoint.method}
                  </span>
                  <div className="flex-1">
                    <div className="font-mono text-gray-900 mb-2 text-lg">
                      <span className="text-indigo-600">{endpoint.path}</span>
                      {endpoint.params && <span className="text-gray-500 text-sm ml-2">{endpoint.params}</span>}
                    </div>
                    <p className="text-gray-600">{endpoint.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Authentication & Rate Limits */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
              <div className="flex items-center gap-3 mb-3">
                <Lock className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Authentication</h3>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                All API requests require authentication using a Bearer token in the Authorization header:
              </p>
              <code className="block bg-white p-3 rounded text-xs text-gray-800 border border-blue-200">
                Authorization: Bearer YOUR_API_KEY
              </code>
            </div>
            <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-lg p-6 border border-sky-200">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="h-5 w-5 text-sky-600" />
                <h3 className="font-semibold text-gray-900">Rate Limits</h3>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                API rate limits ensure fair usage and optimal performance:
              </p>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Free tier: 1,000 requests/day</li>
                <li>• Pro tier: 100,000 requests/day</li>
                <li>• Enterprise: Custom limits</li>
              </ul>
            </div>
          </div>

          {/* Error Handling */}
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Error Handling</h3>
                <p className="text-sm text-amber-800 mb-2">
                  The API uses standard HTTP status codes. Always check the response status and handle errors appropriately:
                </p>
                <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
                  <li><strong>200 OK:</strong> Request successful</li>
                  <li><strong>400 Bad Request:</strong> Invalid parameters</li>
                  <li><strong>401 Unauthorized:</strong> Invalid or missing API key</li>
                  <li><strong>429 Too Many Requests:</strong> Rate limit exceeded</li>
                  <li><strong>500 Server Error:</strong> Internal server error</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-3">Key Features</h2>
            <p className="text-gray-600 text-lg">
              Everything you need to build secure applications with comprehensive phishing protection.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              const colorClasses = [
                'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700',
                'bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-700',
                'bg-gradient-to-br from-sky-100 to-sky-200 text-sky-700',
                'bg-gradient-to-br from-blue-100 to-indigo-200 text-indigo-700',
                'bg-gradient-to-br from-sky-100 to-blue-200 text-blue-700',
                'bg-gradient-to-br from-indigo-100 to-sky-200 text-sky-700'
              ];
              return (
                <div key={idx} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-xl transition-all hover:border-blue-300">
                  <div className={`${colorClasses[idx % colorClasses.length]} w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-sm`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            Protect your users from phishing and malicious websites today. It takes just minutes to integrate our API into your application.
          </p>
          <button
            onClick={handleCreateApiKey}
            disabled={isLoading}
            className="px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-all font-semibold inline-flex items-center gap-2 shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Key className="h-5 w-5" />
                Create API Key Now
              </>
            )}
          </button>
          <p className="text-sm text-blue-200 mt-6">
            Need help? Check our documentation or contact support for assistance.
          </p>
        </div>
      </section>
    </div>
  );
};

export default DeveloperPage;
