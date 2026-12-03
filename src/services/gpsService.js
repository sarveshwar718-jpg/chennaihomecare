import { syncGpsToFirebase } from '../lib/firebase';

// Known central Chennai landmarks coordinates for fast reverse approximation
const CHENNAI_REGIONS = [
  { name: 'Poonamallee', lat: 13.0489, lng: 80.0967, branch: 'Poonamallee' },
  { name: 'Avadi', lat: 13.1147, lng: 80.1018, branch: 'Avadi' },
  { name: 'Thiruvallur', lat: 13.1432, lng: 79.9084, branch: 'Thiruvallur' },
  { name: 'Porur', lat: 13.0382, lng: 80.1565, branch: 'Poonamallee' },
  { name: 'Koyambedu', lat: 13.0732, lng: 80.1983, branch: 'All over Chennai' },
  { name: 'Anna Nagar', lat: 13.0850, lng: 80.2101, branch: 'All over Chennai' },
  { name: 'T. Nagar', lat: 13.0418, lng: 80.2341, branch: 'All over Chennai' },
  { name: 'Tambaram', lat: 12.9249, lng: 80.1000, branch: 'All over Chennai' },
  { name: 'Velachery', lat: 12.9759, lng: 80.2212, branch: 'All over Chennai' },
  { name: 'Guindy', lat: 13.0067, lng: 80.2025, branch: 'All over Chennai' },
];

/**
 * Calculates distance in kilometers between two GPS coordinates using Haversine formula.
 */
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Get device GPS coordinates using browser Geolocation API.
 * High accuracy, real-time GPS hardware.
 */
export const getCurrentGpsLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        // Find nearest known Chennai hub
        let nearest = CHENNAI_REGIONS[0];
        let minDist = 99999;
        for (const reg of CHENNAI_REGIONS) {
          const dist = getDistanceKm(lat, lng, reg.lat, reg.lng);
          if (dist < minDist) {
            minDist = dist;
            nearest = reg;
          }
        }

        const formattedPin = `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
        const suggestedAddress = `Near ${nearest.name}, Chennai (Accuracy: ±${Math.round(accuracy)}m)`;

        resolve({
          lat,
          lng,
          accuracy,
          formattedPin,
          nearestRegion: nearest.name,
          suggestedBranch: nearest.branch,
          suggestedAddress,
        });
      },
      (error) => {
        // Fallback for location permission denied or timeout
        console.warn('GPS permission denied or timeout, using Chennai default:', error.message);
        resolve({
          lat: 13.0489,
          lng: 80.0967,
          accuracy: 50,
          formattedPin: '13.0489° N, 80.0967° E',
          nearestRegion: 'Poonamallee',
          suggestedBranch: 'Poonamallee',
          suggestedAddress: 'Poonamallee Trunk Road, Chennai - 600056',
          isFallback: true,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 6000,
        maximumAge: 10000,
      }
    );
  });
};

/**
 * Save GPS location pin to Firebase and return directions link.
 */
export const attachGpsToBooking = async (bookingId, gpsCoords) => {
  const payload = {
    bookingId,
    lat: gpsCoords.lat,
    lng: gpsCoords.lng,
    pin: gpsCoords.formattedPin,
    accuracy: gpsCoords.accuracy,
    address: gpsCoords.suggestedAddress,
  };

  await syncGpsToFirebase(bookingId, payload);
  return payload;
};

/**
 * Generate a Google Maps turn-by-turn navigation URL for workers to open on phone.
 */
export const getGoogleMapsDirectionsUrl = (lat, lng, address = '') => {
  if (lat && lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || 'Chennai')}`;
};
