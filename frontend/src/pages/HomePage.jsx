// src/pages/HomePage.jsx

import { useNavigate } from "react-router-dom";
import { Shield, Users, Bot, Award, Clock, Lock } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
              A
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">ALPHA Tech</h2>
          </div>

          <button
            onClick={() => navigate("/login")}
            className="bg-orange-600 hover:bg-orange-700 transition-colors text-white px-6 py-2.5 rounded-xl font-semibold shadow-md"
          >
            Login to Dashboard
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-white via-orange-50 to-amber-50 pt-20 pb-24">
        <div className="max-w-5xl mx-auto text-center px-6">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 mb-6 shadow-sm border">
            <span className="text-orange-600">🛡️</span>
            <span className="text-sm font-medium text-gray-700">Enterprise AI Security</span>
          </div>

          <h1 className="text-6xl font-bold text-gray-900 leading-tight mb-6">
            AI-Powered HR Assistant <br />
            with <span className="text-orange-600">Advanced Security</span>
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Intelligent HR management meets military-grade security. 
            Manage employees, policies, and AI interactions with complete confidence.
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate("/login")}
              className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold transition-all shadow-lg shadow-orange-200"
            >
              Access Secure Dashboard
            </button>
            <button
              className="border border-gray-300 hover:bg-gray-100 px-8 py-4 rounded-2xl text-lg font-semibold transition-all"
            >
              Watch Demo
            </button>
          </div>
        </div>
      </div>

      {/* Trust Bar */}
      <div className="bg-white py-6 border-b">
        <div className="max-w-6xl mx-auto px-8 flex justify-center items-center gap-12 text-gray-400">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            <span className="font-medium">ISO 27001 Certified</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            <span className="font-medium">SOC 2 Compliant</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            <span className="font-medium">Zero Trust Architecture</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-gray-600 max-w-md mx-auto">
            Everything you need to manage your workforce securely and intelligently
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow hover:shadow-xl transition-all group">
            <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Users className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3">HR Dashboard</h3>
            <p className="text-gray-600">
              Complete employee lifecycle management with real-time analytics, attendance, and performance tracking.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow hover:shadow-xl transition-all group">
            <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Bot className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3">AI HR Assistant</h3>
            <p className="text-gray-600">
              Ask anything — from leave policies to onboarding documents. Get instant, accurate answers 24/7.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow hover:shadow-xl transition-all group">
            <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3">Advanced Security</h3>
            <p className="text-gray-600">
              Real-time threat monitoring, AI-powered attack detection, and honeypot protection.
            </p>
          </div>
        </div>
      </div>

      {/* About Company Section */}
      <div className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">About SaiSamarth Tech</h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                We build secure, intelligent enterprise solutions that empower organizations to work smarter while staying protected.
              </p>
              <div className="flex items-center gap-8 text-sm">
                <div>
                  <div className="text-3xl font-bold text-orange-600">50+</div>
                  <div className="text-gray-500">Enterprise Clients</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600">10k+</div>
                  <div className="text-gray-500">Employees Managed</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600">99.9%</div>
                  <div className="text-gray-500">Uptime</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-100 rounded-3xl p-10">
              <h3 className="font-semibold mb-4 text-lg">Our Mission</h3>
              <p className="text-gray-600">
                To revolutionize HR operations through the perfect blend of artificial intelligence and 
                enterprise-grade cybersecurity — making workplace management seamless, secure, and intelligent.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 py-20 text-white">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Secure Your HR Operations?
          </h2>
          <p className="text-xl mb-10 opacity-90">
            Join leading organizations using SaiSamarth Tech for intelligent and secure workforce management.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="bg-white text-orange-600 hover:bg-orange-50 px-10 py-4 rounded-2xl text-lg font-semibold transition-all"
          >
            Get Started Securely →
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <div className="flex justify-center items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
              SS
            </div>
            <span className="text-white text-xl font-semibold">SaiSamarth Tech</span>
          </div>
          
          <p className="mb-2">© 2026 SaiSamarth Tech Pvt Ltd. All Rights Reserved.</p>
          <p className="text-sm">Pune, Maharashtra | Making HR Management Intelligent & Secure</p>
        </div>
      </footer>
    </div>
  );
}
