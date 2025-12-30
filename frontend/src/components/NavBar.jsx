import React from 'react';

const Navbar = () => {
  return (
    <nav style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      padding: '1rem 2rem', 
      backgroundColor: '#2c3e50', 
      color: 'white' 
    }}>
      <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Miri Tours ✈️</div>
      <ul style={{ display: 'flex', gap: '20px', listStyle: 'none', margin: 0 }}>
        <li>דף הבית</li>
        <li>חבילות נופש</li>
        <li>צור קשר</li>
      </ul>
    </nav>
  );
};

export default Navbar;