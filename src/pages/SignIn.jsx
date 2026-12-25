import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithGoogle } from '../services/authService';
import { AlertCircle } from 'lucide-react';
import analytics from '../utils/analytics';

const SignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    analytics({ 'gtm.text': 'Login_ContinuewithGoogle' });
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      console.error('Sign in error:', err);
      let errorMessage = 'Failed to sign in. Please try again.';

      if (err.code === 'auth/access-restricted') {
        errorMessage = 'Access Restricted: Your email is not authorized to access this application. Please contact your administrator.';
      } else if (err.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Sign in was cancelled. Please try again.';
      } else if (err.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (err.code === 'auth/unauthorized-domain') {
        errorMessage = 'This domain is not authorized. Please contact support.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <img src="/AcmevoiceLogo.png" alt="Acmevoice" className="h-16 mb-8" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Log in to Acmevoice</h1>
            <p className="text-gray-600 text-sm">Transform your meetings into actionable insights</p>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 rounded-lg px-6 py-3 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-700"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M19.8 10.2273C19.8 9.51819 19.7364 8.83637 19.6182 8.18182H10.2V12.05H15.5818C15.3273 13.3 14.5636 14.3591 13.4182 15.0682V17.5773H16.7364C18.7091 15.7682 19.8 13.2273 19.8 10.2273Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M10.2 20C12.9 20 15.1636 19.1045 16.7364 17.5773L13.4182 15.0682C12.4636 15.6682 11.2545 16.0227 10.2 16.0227C7.59091 16.0227 5.38182 14.1955 4.52727 11.8H1.11364V14.3909C2.67727 17.4909 6.17727 20 10.2 20Z"
                      fill="#34A853"
                    />
                    <path
                      d="M4.52727 11.8C4.30909 11.2 4.18182 10.5545 4.18182 9.88636C4.18182 9.21818 4.30909 8.57273 4.52727 7.97273V5.38182H1.11364C0.418182 6.76364 0 8.28182 0 9.88636C0 11.4909 0.418182 13.0091 1.11364 14.3909L4.52727 11.8Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M10.2 3.75C11.3545 3.75 12.3909 4.13182 13.2091 4.90909L16.1455 1.97273C15.1591 1.07273 12.9 0 10.2 0C6.17727 0 2.67727 2.50909 1.11364 5.38182L4.52727 7.97273C5.38182 5.57727 7.59091 3.75 10.2 3.75Z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-pink-300 via-purple-300 to-blue-300 opacity-70"></div>
        <div className="relative z-10 flex items-center justify-center w-full p-12">
          <div className="bg-white rounded-2xl shadow-2xl p-4 max-w-lg">
            <h2 className="text-2xl font-bold text-gray-900">Welcome to Acmevoice</h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
