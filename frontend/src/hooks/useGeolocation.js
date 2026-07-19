import { useState, useEffect } from 'react';

const useGeolocation = () => {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            return;
        }

        const handleSuccess = (position) => {
            const { latitude, longitude, heading, speed } = position.coords;
            setLocation({
                lat: latitude,
                lon: longitude,
                heading: heading,
                speed: speed,
                timestamp: position.timestamp
            });
        };

        const handleError = (error) => {
            setError(error.message);
        };

        const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        });

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    return { location, error };
};

export default useGeolocation;
