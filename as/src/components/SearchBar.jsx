import { useState } from "react";
import { FaSearch } from "react-icons/fa";

import "./SearchBar.css";

export const SearchBar = ({ setResults }) => {
  const [input, setInput] = useState("");

  
  // const fetchData = (value) => {
  //   // fetch("https://jsonplaceholder.typicode.com/users")
  //   fetch("http://localhost:3001/api/get-books")
  //     .then((response) => response.json())
  //     .then((json) => {
  //       const results = json.filter((user) => {
  //         return (
  //           value &&
  //           user &&
  //           user.title &&
  //           user.languages &&
  //           user.title.toLowerCase().includes(value)
  //           // user.languages.toLowerCase().includes(value)
  //         );
  //       });
  //       setResults(results);
  //     });
  // };
  const fetchData = (value) => {
    // fetch("https://jsonplaceholder.typicode.com/users")
    fetch("http://localhost:3001/api/get-books")
        .then((response) => response.json())
        .then((json) => {
            const results = json.filter((book) => {
              const titleMatches = book.title && book.title.toLowerCase().includes(value);
              const authorMatches = book.author && book.author.toLowerCase().includes(value);
              const priceMatches = book.price && book.price.toString().includes(value);
              const categoryMatches = book.category && book.category.toLowerCase().includes(value);
              const languageMatches =
                  book.languages && Array.isArray(book.languages) &&
                  book.languages.some((language) => language.toLowerCase().includes(value));

              return value && (titleMatches || authorMatches || priceMatches || categoryMatches || languageMatches);
            });

            setResults(results);
        });
};
  
  const handleChange = (value) => {
    setInput(value);
    fetchData(value);
  };

  return (
    <div className="input-wrapper">
      <FaSearch id="search-icon" />
      <input
        placeholder="Type to search..."
        value={input}
        onChange={(e) => handleChange(e.target.value)}
      />
    </div>
  );
};
