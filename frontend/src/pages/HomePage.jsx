import React from 'react';

const HomePage = () => {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>ברוכים הבאים לסוכנות הנסיעות שלנו</h1>
      <p style={{ fontSize: '1.2rem', color: '#666' }}>
        החופשה הבאה שלכם מתחילה כאן. גלו את היעדים הכי חמים!
      </p>
      
      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>חופשה בפריז 🗼</h3>
          <p>טיול רומנטי בעיר האורות</p>
        </div>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>נופש ביוון 🏖️</h3>
          <p>בטן גב על חופי כרתים</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;