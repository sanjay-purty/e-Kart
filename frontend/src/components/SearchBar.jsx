import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Search } from "lucide-react";

const SearchBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    setKeyword(searchParams.get("keyword") || "");
  }, [location.search]);

  const submitHandler = (e) => {
    e.preventDefault();
    const trimmedKeyword = keyword.trim();

    if (trimmedKeyword) {
      navigate(`/?keyword=${encodeURIComponent(trimmedKeyword)}`);
    } else {
      navigate("/");
    }
  };

  return (
    <form onSubmit={submitHandler} className="relative flex w-full max-w-md">
      <input
        type="text"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Search products..."
        className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-gray-50"
      />
      <button
        type="submit"
        aria-label="Search products"
        className="absolute right-0 top-0 h-full px-3 text-gray-500 hover:text-indigo-600 transition"
      >
        <Search size={18} />
      </button>
    </form>
  );
};

export default SearchBar;
