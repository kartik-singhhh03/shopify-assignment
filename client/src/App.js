import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

function App() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop') || '';

  const fetchMessage = useCallback(async () => {
    if (!shop) {
      setLoading(false);
      setError('No shop parameter found');
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch(`/api/message?shop=${shop}`);
      const data = await response.json();
      
      if (data.success) {
        setMessage(data.message);
      } else {
        setError(data.error || 'Failed to load message');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }, [shop]);

  useEffect(() => {
    fetchMessage();
  }, [fetchMessage]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await fetch(`/api/message?shop=${shop}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, shop }),
      });
      
      const data = await response.json();

      if (data.success) {
        setSuccess('Message saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to save');
      }
    } catch (err) {
      setError('Failed to save message');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Post-Purchase Message</h1>
        <p>Customize the message customers see after checkout</p>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="card">
            <label htmlFor="message">Message:</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your post-purchase message..."
              rows="4"
              disabled={saving}
            />

            {error && <p className="error">{error}</p>}
            {success && <p className="success">{success}</p>}

            <button onClick={handleSave} disabled={saving || !message.trim()}>
              {saving ? 'Saving...' : 'Save Message'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
