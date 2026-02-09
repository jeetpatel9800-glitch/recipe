import React from 'react';
import RecipeCard from './RecipeCard';

function RecipeGrid({ recipes, onToggleFavorite, isFavorite }) {
  if (recipes.length === 0) {
    return <div className="no-recipes">No recipes found. Try searching for something else!</div>;
  }

  return (
    <div className="recipe-grid">
      {recipes.map((recipe) => (
        <RecipeCard 
          key={recipe.idMeal} 
          recipe={recipe} 
          onToggleFavorite={onToggleFavorite}
          isFavorite={isFavorite}
        />
      ))}
    </div>
  );
}

export default RecipeGrid;