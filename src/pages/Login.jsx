import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';
import '../css/Login.css';

const OTP_LENGTH = 6;

const Login = () => {
  const navigate = useNavigate();
  const { sendOtp, verifyOtp, isAuthenticated } = useAuth();

  const [step, setStep] = useState('phone'); 
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const otpInputs = useRef([]);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      await sendOtp(digits);
      setStep('otp');
      setResendTimer(30);
      setTimeout(() => otpInputs.current[0]?.focus(), 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = char;
    setOtp(newOtp);
    if (char && index < OTP_LENGTH - 1) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
    if (e.key === 'Enter') handleVerifyOtp();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const newOtp = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((c, i) => { newOtp[i] = c; });
    setOtp(newOtp);
    otpInputs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      setError('Please enter the complete OTP');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await verifyOtp(mobile, code);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setOtp(Array(OTP_LENGTH).fill(''));
      otpInputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setError('');
    setLoading(true);
    try {
      await sendOtp(mobile);
      setResendTimer(30);
      setOtp(Array(OTP_LENGTH).fill(''));
      otpInputs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lg-page">
      <div className="lg-bg-orb lg-bg-orb-1" />
      <div className="lg-bg-orb lg-bg-orb-2" />

      <div className="lg-card">
        <div className="lg-brand">
          <img src={logo} alt="Raju Ghee Sweets" className="lg-logo" />
          <h1 className="lg-title">Raju Ghee Sweets</h1>
          <p className="lg-subtitle">Admin Panel</p>
        </div>

        <div className="lg-steps">
          <div className={`lg-step ${step === 'phone' ? 'active' : 'done'}`}>
            <span className="lg-step-num">{step === 'phone' ? '1' : '✓'}</span>
            <span>Mobile</span>
          </div>
          <div className="lg-step-line" />
          <div className={`lg-step ${step === 'otp' ? 'active' : ''}`}>
            <span className="lg-step-num">2</span>
            <span>OTP</span>
          </div>
        </div>

        {error && (
          <div className="lg-error">
            <span>⚠</span> {error}
          </div>
        )}

        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="lg-form">
            <div>
              <label className="lg-label">Mobile Number</label>
              <div className="lg-phone-input">
                <span className="lg-phone-prefix">+91</span>
                <input
                  className="lg-input"
                  type="tel"
                  placeholder="Enter 10-digit number"
                  value={mobile}
                  onChange={e => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  autoFocus
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="lg-btn"
              disabled={loading || mobile.length < 10}
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <div className="lg-form">
            <p className="lg-hint">
              OTP sent to <strong>+91 {mobile}</strong>
              <button className="lg-change-num" onClick={() => { setStep('phone'); setOtp(Array(OTP_LENGTH).fill('')); setError(''); }}>
                Change
              </button>
            </p>
            <div className="lg-otp-inputs" onPaste={handleOtpPaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => otpInputs.current[i] = el}
                  type="tel"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  className={`lg-otp-box ${digit ? 'filled' : ''}`}
                />
              ))}
            </div>
            <button
              className="lg-btn"
              onClick={handleVerifyOtp}
              disabled={loading || otp.join('').length < OTP_LENGTH}
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>
            <div className="lg-resend">
              {resendTimer > 0 ? (
                <span>Resend in <strong>{resendTimer}s</strong></span>
              ) : (
                <button className="lg-resend-btn" onClick={handleResend} disabled={loading}>
                  Resend OTP
                </button>
              )}
            </div>
          </div>
        )}

        <div className="lg-footer">
          🔒 Secured by Descope · Raju Ghee Sweets © 2024
        </div>
      </div>
    </div>
  );
};

export default Login;

