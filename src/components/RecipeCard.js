import React from 'react';

function RecipeCard({ recipe, onToggleFavorite, isFavorite }) {
  const getIngredients = () => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push(`${measure} ${ingredient}`);
      }
    }
    return ingredients;
  };

  const isVegetarian = () => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push(ingredient.toLowerCase());
      }
    }

    const nonVegIngredients = [
      'chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'shrimp', 'prawn',
      'meat', 'lamb', 'turkey', 'duck', 'bacon', 'ham', 'sausage', 'pepperoni'
    ];

    return !ingredients.some(ing =>
      nonVegIngredients.some(nonVeg => ing.includes(nonVeg))
    );
  };

  const getDietaryBadges = () => {
    const badges = [];
    if (isVegetarian()) badges.push('🥬 Veg');
    return badges;
  };

  const getMealTypeIcon = () => {
    switch (recipe.mealType) {
      case 'breakfast': return '🌅';
      case 'lunch': return '🥗';
      case 'dinner': return '🍽️';
      case 'dessert': return '🍰';
      default: return '🍽️';
    }
  };

  return (
    <div className="recipe-card">
      <div className="recipe-image-container">
        <img src={recipe.strMealThumb} alt={recipe.strMeal} className="recipe-image" />
      </div>
      
      <div className="recipe-badges">
        {getDietaryBadges().map((badge, index) => (
          <span key={index} className="recipe-badge">{badge}</span>
        ))}
        <span className="recipe-badge meal-type">{getMealTypeIcon()} {recipe.mealType}</span>
      </div>
      
      <div className="recipe-content">
        <h3 className="recipe-title">{recipe.strMeal}</h3>
        <p className="recipe-category">{recipe.strCategory} - {recipe.strArea}</p>
        <div className="recipe-ingredients">
          <h4>Ingredients:</h4>
          <ul>
            {getIngredients().slice(0, 5).map((ing, index) => (
              <li key={index}>{ing}</li>
            ))}
            {getIngredients().length > 5 && <li>...and more</li>}
          </ul>
        </div>
        <p className="recipe-instructions">{recipe.strInstructions.substring(0, 150)}...</p>
        <a href={recipe.strSource || '#'} target="_blank" rel="noopener noreferrer" className="recipe-link">
          View Full Recipe
        </a>
        <button 
          className={`favorite-btn ${isFavorite(recipe.idMeal) ? 'favorited' : ''}`}
          onClick={() => onToggleFavorite(recipe)}
          title={isFavorite(recipe.idMeal) ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite(recipe.idMeal) ? '❤️' : '🤍'} {isFavorite(recipe.idMeal) ? 'Remove from Favorites' : 'Add to Favorites'}
        </button>
      </div>
    </div>
  );
}

export default RecipeCard;