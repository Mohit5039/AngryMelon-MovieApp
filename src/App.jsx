import React, { useEffect, useState } from "react";
import Search from "./Components/Search";
import Spinner from "./Components/Spinner";
import MovieCard from "./Components/MovieCard";
import { useDebounce, useStateList } from "react-use";
import { updateSearchCount , getTrendingMovies } from "./appwrite.js";

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
};

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const[debouncedSearchTerm, setdebouncedSearchTerm]  = useState('');
  const [trendingMovies, setTrendingMovies] = useState([]);

  useDebounce(() => {
    setdebouncedSearchTerm(searchTerm);
  }, 500, [searchTerm]);

  const fetchMovies = async (query ='') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query ?`${API_BASE_URL}/search/movie?query=${encodeURI(query)}`
                             : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS);
      if (!response.ok) {
        throw new Error('Failed to fetch movies');
      }

      const data = await response.json();
      setMovies(data.results || []);
     if(query && data.results.length>0){
       await updateSearchCount(query,data.results[0]);
     }
    } catch (error) {
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('Error fetching movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

   const loadTrendingMovies = async () => {
     try {
       const movies = await getTrendingMovies();
       setTrendingMovies(movies);

     } catch (error) {
       console.error(`Error fetching trending movies: ${error}`);
     }
   }


  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
  }, [])

  return (
    <main>
      <div className="pattern">
        <div className="wrapper">
          <header>
            <img src="./hero.png" alt="Hero Banner" />
            <h1 className="text-white text-4xl mt-4">
              <span className="text-gradient">Stream</span>. Chill. Repeat – It’s{" "}
              <span className="text-gradient">Movie</span> Time.
            </h1>
            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          </header>

       {trendingMovies.length > 0 && (
  <section className="trending mt-10">
    <h2 className="text-white text-2xl mb-4">Trending Movies</h2>
    <ul>
      {trendingMovies.map((movie, index) => (
        <li key={movie.$id}>
          <p>{index + 1}</p>

          {movie.poster_url ? (
            <img src={movie.poster_url} alt={movie.searchTerm} />
          ) : (
            <p className="text-white">{movie.searchTerm}</p>
          )}
          
        </li>
      ))}
    </ul>
  </section>
)}



          
          <section className="all-movies mt-10">
            <h2 className="text-white text-2xl mb-4">All Movies</h2>

            {isLoading ? (
              <Spinner />
            ) : errorMessage ? (
              <p className="text-red-500">{errorMessage}</p>
            ) : (
              <ul>
                {movies.map((movie) => (
                 <MovieCard key={movie.id} movie={movie}/>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
