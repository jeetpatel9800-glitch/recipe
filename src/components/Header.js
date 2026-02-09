import React, { useState } from 'react';

function Header({ onSearch, onShowFavorites, showFavorites, favoritesCount }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(input);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-top">
          <div className="title-section">
            <h1 className="title">Recipe Finder</h1>
            </div>
          <button 
            className={`favorites-btn ${showFavorites ? 'active' : ''}`}
            onClick={onShowFavorites}
            title={`Favorites (${favoritesCount})`}
          >
            ⭐ {favoritesCount}
          </button>
        </div>
        <div className="search-container">
          <form onSubmit={handleSubmit} className="search-form">
            <input
              type="text"
              placeholder="Search for recipes..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">Search</button>
          </form>
        </div>
      </div>
    </header>
  );
}

export default Header;