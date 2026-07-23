import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const EsewaCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying | success | failed
  const [message, setMessage] = useState('Confirming your payment with eSewa...');

  useEffect(() => {
    const verify = async () => {
      const failedFlag = searchParams.get('status');
      const orderId = sessionStorage.getItem('pendingEsewaOrderId');
      const transactionUuid = sessionStorage.getItem('pendingEsewaTransactionUuid');
      const token = localStorage.getItem('token');

      if (failedFlag === 'failed') {
        setStatus('failed');
        setMessage('Payment was cancelled or failed at eSewa.');
        return;
      }

      if (!orderId || !transactionUuid || !token) {
        setStatus('failed');
        setMessage('Missing payment details. Please contact support if you were charged.');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/payment/esewa/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId, transactionUuid }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Payment verification failed');
        }

        sessionStorage.removeItem('pendingEsewaOrderId');
        sessionStorage.removeItem('pendingEsewaTransactionUuid');
        setStatus('success');
        setMessage('Payment confirmed! Redirecting to your orders...');
        setTimeout(() => navigate('/account'), 2000);
      } catch (err) {
        setStatus('failed');
        setMessage(err.message || 'Could not verify payment.');
      }
    };

    verify();
  }, []);

  return (
    <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center', padding: '0 20px' }}>
      <h2>
        {status === 'verifying' && 'Verifying Payment...'}
        {status === 'success' && '✅ Payment Successful'}
        {status === 'failed' && '❌ Payment Failed'}
      </h2>
      <p>{message}</p>
      {status === 'failed' && (
        <button onClick={() => navigate('/checkout')} style={{ marginTop: 16 }}>
          Return to Checkout
        </button>
      )}
    </div>
  );
};

export default EsewaCallback;