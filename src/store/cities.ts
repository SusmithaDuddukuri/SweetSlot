export interface City {
  name: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
}

export const CITIES: City[] = [
  { name: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.97, lng: 77.59 },
  { name: 'Mumbai', district: 'Mumbai', state: 'Maharashtra', lat: 19.08, lng: 72.88 },
  { name: 'Pune', district: 'Pune', state: 'Maharashtra', lat: 18.52, lng: 73.86 },
  { name: 'New Delhi', district: 'New Delhi', state: 'Delhi', lat: 28.61, lng: 77.21 },
  { name: 'Kolkata', district: 'Kolkata', state: 'West Bengal', lat: 22.57, lng: 88.36 },
  { name: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lng: 80.27 },
  { name: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', lat: 17.39, lng: 78.49 },
  { name: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lng: 72.57 },
  { name: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', lat: 26.91, lng: 75.79 },
  { name: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lng: 80.95 },
  { name: 'Kochi', district: 'Ernakulam', state: 'Kerala', lat: 9.93, lng: 76.27 },
  { name: 'Guwahati', district: 'Kamrup Metropolitan', state: 'Assam', lat: 26.14, lng: 91.74 },
  { name: 'Bhubaneswar', district: 'Khordha', state: 'Odisha', lat: 20.3, lng: 85.82 },
  { name: 'Patna', district: 'Patna', state: 'Bihar', lat: 25.59, lng: 85.14 },
  { name: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lng: 77.41 },
  { name: 'Chandigarh', district: 'Chandigarh', state: 'Chandigarh', lat: 30.73, lng: 76.78 },
];
