import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const KhaltiCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying | success | failed
  const [message, setMessage] = useState('Confirming your payment with Khalti...');

  useEffect(() => {
    const verify = async () => {
      const pidx = searchParams.get('pidx');
      const orderId = sessionStorage.getItem('pendingKhaltiOrderId');
      const token = localStorage.getItem('token');

      if (!pidx || !orderId || !token) {
        setStatus('failed');
        setMessage('Missing payment details. Please contact support if you were charged.');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/payment/khalti/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ pidx, orderId }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Payment verification failed');
        }

        sessionStorage.removeItem('pendingKhaltiOrderId');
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

export default KhaltiCallback;