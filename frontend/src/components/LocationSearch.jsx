import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

const LocationSearch = ({ label, value, onSelect, onFocus, placeholder }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef(null);

    // Sync internal query with external value (if it changes via map click)
    useEffect(() => {
        if (value && value.name) {
            setQuery(value.name);
        } else if (value && value.lat) {
            setQuery(`${value.lat.toFixed(4)}, ${value.lon.toFixed(4)}`);
        }
    }, [value]);

    useEffect(() => {
        // Click outside to close
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleSearch = async (input) => {
        setQuery(input);
        if (input.length < 3) {
            setSuggestions([]);
            return;
        }

        try {
            // Using OpenStreetMap Nominatim API (Free, no key required for low usage)
            const res = await axios.get(`https://nominatim.openstreetmap.org/search`, {
                params: {
                    q: input,
                    format: 'json',
                    limit: 5,
                    countrycodes: 'in' // Optional: limit to India for this demo context
                }
            });
            setSuggestions(res.data);
            setShowSuggestions(true);
        } catch (err) {
            console.error("Geocoding error", err);
        }
    };

    const handleSelect = (item) => {
        const location = {
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            name: item.display_name.split(',')[0] // Short name
        };
        setQuery(location.name);
        setShowSuggestions(false);
        onSelect(location);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={onFocus}
                    placeholder={placeholder}
                    className="input-field bg-dark-bg/50 pl-10"
                />
                <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-dark-card border border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {suggestions.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleSelect(item)}
                            className="w-full text-left px-4 py-2 hover:bg-eco-500/20 hover:text-eco-400 text-sm border-b border-gray-800 last:border-0 transition-colors"
                        >
                            <p className="font-medium text-white truncate">{item.display_name.split(',')[0]}</p>
                            <p className="text-xs text-gray-500 truncate">{item.display_name}</p>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSearch;
