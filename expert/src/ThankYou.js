import config from './config';
import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function ThankYou() {
  const [formData, setFormData] = useState({
    AIUsage: 0, // Default value for AI usage
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Likert scale labels
  const likertLabels = [
    "No, never",
    "Yes, once",
    "Yes, occasionally",
    "Yes, regularly"
  ];

  // Handle AI usage selection
  const handleAIUsageChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      AIUsage: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);

    try {
      await axios.post(
        config.submitEndpoint, // 🔄 Replace with your function URL
        formData,
        { headers: { "Content-Type": "application/json" } }
      );

      // Redirect to Prolific
      if (config.completionRedirectUrl) { window.location.href = config.completionRedirectUrl; }
    } catch (error) {
      alert("Submission failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="App">
      <div className="App-header">
        <form onSubmit={handleSubmit}>
          {/* AI Chatbot Usage Frequency (Likert Scale) */}
          <div className="professionalQuestion">
            <p><b>Thank you for your responses. Please press next to submit your responses and redirect to Prolific.</b></p>
            <div className="likert-container">
              <div className="likert-options">
              </div>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Next"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ThankYou;
