// src/components/SearchBar.tsx
import React, { useState, useEffect } from 'react';
import { TextField } from '@mui/material';

interface SearchBarProps {
  placeholder?: string;
  onSearch: (term: string) => void;
  delay?: number; // debounce delay in ms
}

const SearchBar: React.FC<SearchBarProps> = ({ placeholder = 'Search...', onSearch, delay = 300 }) => {
  const [term, setTerm] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(term.trim());
    }, delay);
    return () => clearTimeout(handler);
  }, [term, onSearch, delay]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTerm(e.target.value);
  };

  return (
    <TextField
      label={placeholder}
      variant="outlined"
      size="small"
      value={term}
      onChange={handleChange}
      fullWidth
    />
  );
};

export default SearchBar;
