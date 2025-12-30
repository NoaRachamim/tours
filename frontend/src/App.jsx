import React from 'react';
import Navbar from './components/NavBar';
import HomePage from './pages/HomePage';

function App() {
  return (
    <div dir="rtl"> {/* ככה הכל יהיה מיושר לימין לעברית */}
      <Navbar />
      <main>
        <HomePage />
      </main>
    </div>
  );
}

export default App;