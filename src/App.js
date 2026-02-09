import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import RecipeGrid from './components/RecipeGrid';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [mealTypeFilter, setMealTypeFilter] = useState('all');
  const recipesPerPage = 10;

  useEffect(() => {
    const savedFavorites = localStorage.getItem('recipeFavorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('recipeFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (recipe) => {
    setFavorites(prev => {
      const isAlreadyFavorite = prev.some(fav => fav.idMeal === recipe.idMeal);
      if (isAlreadyFavorite) {
        return prev.filter(fav => fav.idMeal !== recipe.idMeal);
      } else {
        return [...prev, recipe];
      }
    });
  };

  const isFavorite = (recipeId) => {
    return favorites.some(fav => fav.idMeal === recipeId);
  };

  const getFilteredRecipes = () => {
    let filteredRecipes = showFavorites ? favorites : recipes;

    if (mealTypeFilter !== 'all') {
      filteredRecipes = filteredRecipes.filter(recipe => recipe.mealType === mealTypeFilter);
    }

    return filteredRecipes;
  };

  const getPaginatedRecipes = () => {
    const filteredRecipes = getFilteredRecipes();
    const startIndex = (currentPage - 1) * recipesPerPage;
    const endIndex = startIndex + recipesPerPage;
    return filteredRecipes.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    return Math.ceil(getFilteredRecipes().length / recipesPerPage);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleMealTypeFilterChange = (mealType) => {
    setMealTypeFilter(mealType);
    setCurrentPage(1); 
  };

  const handleShowFavorites = () => {
    setShowFavorites(!showFavorites);
    setCurrentPage(1); 
  };

  const isVegetarian = useCallback((recipe) => {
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
  }, []);

  const getMealType = useCallback((recipe) => {
    const category = recipe.strCategory?.toLowerCase() || '';
    if (category.includes('breakfast') || category.includes('starter')) return 'breakfast';
    if (category.includes('lunch') || category.includes('main') || category.includes('chicken') || category.includes('beef') || category.includes('pork')) return 'lunch';
    if (category.includes('dinner') || category.includes('seafood') || category.includes('pasta')) return 'dinner';
    if (category.includes('dessert') || category.includes('cake') || category.includes('pie')) return 'dessert';
    return 'other';
  }, []);

  const fetchAllProducts = useCallback(async () => {
    try {
      const categories = ['vegetarian', 'chicken', 'beef', 'seafood', 'pasta', 'dessert', 'breakfast'];
      const allMeals = [];

      for (const category of categories) {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
        const data = await response.json();
        if (data.meals) {
          
          for (let i = 0; i < Math.min(4, data.meals.length); i++) {
            const detailResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${data.meals[i].idMeal}`);
            const detailData = await detailResponse.json();
            if (detailData.meals) {
              allMeals.push(detailData.meals[0]);
            }
          }
        }
      }

      const uniqueMeals = allMeals.filter((meal, index, self) =>
        index === self.findIndex(m => m.strMeal === meal.strMeal)
      );

      
      const mealsWithInfo = uniqueMeals.map(meal => ({
        ...meal,
        mealType: getMealType(meal)
      }));

      setAllProducts(mealsWithInfo.slice(0, 24));
      setRecipes(mealsWithInfo.slice(0, 24));
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  }, [getMealType]);

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  useEffect(() => {
    const fetchRecipes = async (query) => {
      setLoading(true);
      try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        const data = await response.json();
        const meals = data.meals || [];

        const mealsWithInfo = meals.map(meal => ({
          ...meal,
          mealType: getMealType(meal)
        }));

        setRecipes(mealsWithInfo);
      } catch (error) {
        console.error('Error fetching recipes:', error);
        setRecipes([]);
      }
      setLoading(false);
    };

    if (searchTerm) {
      fetchRecipes(searchTerm);
    } else {

      setRecipes(allProducts);
    }
    setCurrentPage(1);
  }, [searchTerm, isVegetarian, allProducts, getMealType]);

  useEffect(() => {
    setCurrentPage(1);
  }, [mealTypeFilter, showFavorites]);

  return (
    <div className="App">
      <Header 
        onSearch={setSearchTerm} 
        onShowFavorites={handleShowFavorites}
        showFavorites={showFavorites}
        favoritesCount={favorites.length}
      />
      <main>
        
        <div className="filter-group">
          <h3>Meal Type:</h3>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${mealTypeFilter === 'all' ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterChange('all')}
            >
              🍽️ All Meals
            </button>
            <button
              className={`filter-btn ${mealTypeFilter === 'breakfast' ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterChange('breakfast')}
            >
              🌅 Breakfast
            </button>
            <button
              className={`filter-btn ${mealTypeFilter === 'lunch' ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterChange('lunch')}
            >
              🥗 Lunch
            </button>
            <button
              className={`filter-btn ${mealTypeFilter === 'dinner' ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterChange('dinner')}
            >
              🍽️ Dinner
            </button>
            <button
              className={`filter-btn ${mealTypeFilter === 'dessert' ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterChange('dessert')}
            >
              🍰 Dessert
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <span>Finding delicious recipes...</span>
          </div>
        ) : getFilteredRecipes().length === 0 ? (
          <div className="no-recipes">
            <div className="no-results-icon">🔍</div>
            <h3>{showFavorites ? 'No favorite recipes yet' : 'No recipes found'}</h3>
            <p>{showFavorites ? 'Start adding recipes to your favorites!' : 'Try adjusting your filters or search for different ingredients!'}</p>
          </div>
        ) : (
          <>
            <RecipeGrid 
              recipes={getPaginatedRecipes()} 
              onToggleFavorite={toggleFavorite}
              isFavorite={isFavorite}
            />
            
            {getTotalPages() > 1 && (
              <div className="pagination">
                <button 
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                
                {Array.from({ length: getTotalPages() }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
                
                <button 
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === getTotalPages()}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
      <footer className="footer">
        <div className="footer-content">
          <p>© 2026 Recipe Finder. Discover, cook, and enjoy!</p>
          <div className="footer-links">
            <span>Powered by TheMealDB API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
