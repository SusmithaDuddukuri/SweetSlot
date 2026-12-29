"""Synthetic reference data used to build realistic (but fictional) seed records."""

# city, district, state, lat, lng
PLACES = [
    ("Guwahati", "Kamrup Metropolitan", "Assam", 26.14, 91.74), ("Dibrugarh", "Dibrugarh", "Assam", 27.48, 94.91),
    ("Silchar", "Cachar", "Assam", 24.83, 92.78), ("Jorhat", "Jorhat", "Assam", 26.75, 94.20),
    ("Tezpur", "Sonitpur", "Assam", 26.63, 92.80), ("Dhubri", "Dhubri", "Assam", 26.02, 89.98),
    ("Majuli", "Majuli", "Assam", 26.95, 94.17), ("Kolkata", "Kolkata", "West Bengal", 22.57, 88.36),
    ("Siliguri", "Darjeeling", "West Bengal", 26.72, 88.43), ("Cooch Behar", "Cooch Behar", "West Bengal", 26.32, 89.45),
    ("Kakdwip", "South 24 Parganas", "West Bengal", 21.88, 88.19), ("Malda", "Malda", "West Bengal", 25.00, 88.14),
    ("Bhubaneswar", "Khordha", "Odisha", 20.30, 85.82), ("Puri", "Puri", "Odisha", 19.81, 85.83),
    ("Cuttack", "Cuttack", "Odisha", 20.46, 85.88), ("Balasore", "Balasore", "Odisha", 21.49, 86.93),
    ("Berhampur", "Ganjam", "Odisha", 19.31, 84.79), ("Kendrapara", "Kendrapara", "Odisha", 20.50, 86.42),
    ("Visakhapatnam", "Visakhapatnam", "Andhra Pradesh", 17.69, 83.22), ("Vijayawada", "NTR", "Andhra Pradesh", 16.51, 80.65),
    ("Srikakulam", "Srikakulam", "Andhra Pradesh", 18.30, 83.90), ("Nellore", "Nellore", "Andhra Pradesh", 14.44, 79.99),
    ("Chennai", "Chennai", "Tamil Nadu", 13.08, 80.27), ("Cuddalore", "Cuddalore", "Tamil Nadu", 11.75, 79.77),
    ("Nagapattinam", "Nagapattinam", "Tamil Nadu", 10.77, 79.84), ("Madurai", "Madurai", "Tamil Nadu", 9.93, 78.12),
    ("Kochi", "Ernakulam", "Kerala", 9.93, 76.27), ("Alappuzha", "Alappuzha", "Kerala", 9.49, 76.34),
    ("Kalpetta", "Wayanad", "Kerala", 11.61, 76.08), ("Thiruvananthapuram", "Thiruvananthapuram", "Kerala", 8.52, 76.94),
    ("Bengaluru", "Bengaluru Urban", "Karnataka", 12.97, 77.59), ("Mangaluru", "Dakshina Kannada", "Karnataka", 12.91, 74.86),
    ("Madikeri", "Kodagu", "Karnataka", 12.42, 75.74), ("Belagavi", "Belagavi", "Karnataka", 15.85, 74.50),
    ("Mumbai", "Mumbai", "Maharashtra", 19.08, 72.88), ("Pune", "Pune", "Maharashtra", 18.52, 73.86),
    ("Kolhapur", "Kolhapur", "Maharashtra", 16.70, 74.24), ("Chiplun", "Ratnagiri", "Maharashtra", 17.53, 73.52),
    ("Ahmedabad", "Ahmedabad", "Gujarat", 23.02, 72.57), ("Surat", "Surat", "Gujarat", 21.17, 72.83),
    ("Bhuj", "Kachchh", "Gujarat", 23.25, 69.67), ("Porbandar", "Porbandar", "Gujarat", 21.64, 69.60),
    ("Patna", "Patna", "Bihar", 25.59, 85.14), ("Darbhanga", "Darbhanga", "Bihar", 26.15, 85.90),
    ("Saharsa", "Saharsa", "Bihar", 25.88, 86.60), ("Muzaffarpur", "Muzaffarpur", "Bihar", 26.12, 85.39),
    ("Lucknow", "Lucknow", "Uttar Pradesh", 26.85, 80.95), ("Gorakhpur", "Gorakhpur", "Uttar Pradesh", 26.76, 83.37),
    ("Prayagraj", "Prayagraj", "Uttar Pradesh", 25.44, 81.85), ("Varanasi", "Varanasi", "Uttar Pradesh", 25.32, 82.97),
    ("Dehradun", "Dehradun", "Uttarakhand", 30.32, 78.03), ("Gopeshwar", "Chamoli", "Uttarakhand", 30.41, 79.32),
    ("Pithoragarh", "Pithoragarh", "Uttarakhand", 29.58, 80.22), ("Shimla", "Shimla", "Himachal Pradesh", 31.10, 77.17),
    ("Kullu", "Kullu", "Himachal Pradesh", 31.96, 77.11), ("Mandi", "Mandi", "Himachal Pradesh", 31.71, 76.93),
    ("Srinagar", "Srinagar", "Jammu and Kashmir", 34.08, 74.80), ("Jammu", "Jammu", "Jammu and Kashmir", 32.73, 74.86),
    ("New Delhi", "New Delhi", "Delhi", 28.61, 77.21), ("Jaipur", "Jaipur", "Rajasthan", 26.91, 75.79),
    ("Barmer", "Barmer", "Rajasthan", 25.75, 71.39), ("Bhopal", "Bhopal", "Madhya Pradesh", 23.26, 77.41),
    ("Narmadapuram", "Narmadapuram", "Madhya Pradesh", 22.75, 77.73), ("Hyderabad", "Hyderabad", "Telangana", 17.39, 78.49),
    ("Warangal", "Warangal", "Telangana", 17.97, 79.59), ("Bhadrachalam", "Bhadradri Kothagudem", "Telangana", 17.67, 80.89),
    ("Gangtok", "East Sikkim", "Sikkim", 27.33, 88.61), ("Itanagar", "Papum Pare", "Arunachal Pradesh", 27.08, 93.61),
    ("Ludhiana", "Ludhiana", "Punjab", 30.90, 75.86), ("Ranchi", "Ranchi", "Jharkhand", 23.34, 85.31),
    ("Raipur", "Raipur", "Chhattisgarh", 21.25, 81.63), ("Shillong", "East Khasi Hills", "Meghalaya", 25.57, 91.88),
    ("Imphal", "Imphal West", "Manipur", 24.82, 93.94), ("Panaji", "North Goa", "Goa", 15.50, 73.83),
    ("Port Blair", "South Andaman", "Andaman and Nicobar Islands", 11.62, 92.73),
]

STATE_CODES = {
    "Assam": "AS", "West Bengal": "WB", "Odisha": "OD", "Andhra Pradesh": "AP", "Tamil Nadu": "TN", "Kerala": "KL", "Karnataka": "KA",
    "Maharashtra": "MH", "Gujarat": "GJ", "Bihar": "BR", "Uttar Pradesh": "UP", "Uttarakhand": "UK", "Himachal Pradesh": "HP",
    "Jammu and Kashmir": "JK", "Delhi": "DL", "Rajasthan": "RJ", "Madhya Pradesh": "MP", "Telangana": "TS", "Sikkim": "SK",
    "Arunachal Pradesh": "AR", "Punjab": "PB", "Jharkhand": "JH", "Chhattisgarh": "CG", "Meghalaya": "ML", "Manipur": "MN",
    "Goa": "GA", "Andaman and Nicobar Islands": "AN",
}

FIRST = ["Aarav", "Ananya", "Bhaskar", "Chitra", "Deepak", "Esha", "Farhan", "Gauri", "Harish", "Indira", "Jasleen", "Kiran", "Lakshmi", "Manoj",
         "Nandini", "Omkar", "Priya", "Qasim", "Rohan", "Sunita", "Tenzin", "Uma", "Vikram", "Waseem", "Yamini", "Zoya", "Arjun", "Bina", "Chandan",
         "Divya", "Imran", "Jyoti", "Karthik", "Leela", "Mohan", "Neha", "Pranab", "Rekha", "Sanjay", "Tara", "Utpal", "Vandana", "Aditi", "Biju",
         "Dhruv", "Fatima", "Gopal", "Hema", "Ishaan", "Kavya", "Lalit", "Meera", "Nikhil", "Pooja", "Rajesh", "Sneha", "Tarun", "Vidya"]
LAST = ["Sharma", "Das", "Nair", "Reddy", "Khan", "Singh", "Gogoi", "Bora", "Patel", "Iyer", "Mukherjee", "Banerjee", "Pillai", "Rao", "Mishra", "Yadav",
        "Choudhury", "Hazarika", "Sethi", "Mohanty", "Naidu", "Joshi", "Kulkarni", "Bhat", "Menon", "Thakur", "Lepcha", "Sherpa", "Dkhar", "Singha",
        "Barman", "Kalita", "Gill", "Kaur", "Dsouza", "Fernandes", "Pandey", "Rawat", "Negi", "Ahmed", "Begum", "Chakraborty", "Deka", "Kumar"]

ORG_A = ["Asha", "Seva", "Jeevan", "Sahara", "Nirmal", "Udaan", "Prerana", "Disha", "Ujjwal", "Sampark", "Navjeevan", "Aashray", "Karuna", "Manavta", "Pratigya",
         "Sankalp", "Rahat", "Suraksha", "Tarang", "Vikas"]
ORG_B = ["Foundation", "Trust", "Mission", "Samiti", "Collective", "Sangh", "Initiative", "Society"]
RIVERS = ["Brahmaputra", "Ganga", "Kosi", "Mahanadi", "Godavari", "Krishna", "Kaveri", "Yamuna", "Narmada", "Teesta", "Beas", "Sutlej", "Subarnarekha", "Gandak"]
LANDMARKS = ["Government School", "Community Hall", "Bus Stand", "Panchayat Office", "Railway Station", "Market Yard", "Playground", "Temple Ground", "Health Centre", "Fire Station"]
VACCINES = ["Tetanus", "Cholera", "Typhoid", "Hepatitis A", "Measles", "Polio", "COVID-19 Booster", "Rabies"]
TOPICS = ["First Aid", "Boat Handling", "Search & Rescue", "Psychosocial Support", "Shelter Management", "Radio Operations", "CPR", "Fire Safety"]
CAMPAIGNS = ["Flood Relief 2026", "Rebuild Together", "Winter Warmth", "Clean Water Drive", "Cyclone Response Fund", "Seva Month", "Monsoon Readiness"]
ADJ = ["Signature", "Classic", "Festive", "Premium", "Handmade", "Seasonal", "Artisan", "Fresh"]
NOUN = ["house blend", "tasting note", "special request", "display item", "family recipe", "chef special"]
SENT_A = ["Customer asked for", "Kitchen team confirmed", "Store manager noted", "Decorator will prepare", "Delivery team will handle"]
SENT_B = ["a softer sponge with less sugar", "extra dark chocolate ganache on top", "eggless preparation with a gold-leaf finish", "a pastel floral piping design",
          "a hand-written message on a chocolate plaque", "fresh fruit toppings added on the day", "careful packing for a long-distance delivery"]
SENT_C = ["Please confirm the slot a day before.", "No allergies were reported.", "Photo reference was shared on chat.", "Customer prefers a call before arrival.", "Advance payment received."]
THEMES = ["Floral", "Minimal", "Superhero", "Princess", "Galaxy", "Wedding Lace", "Cartoon", "Drip", "Rustic", "Gold & Black"]
MESSAGES = ["Happy Birthday!", "Congratulations!", "Happy Anniversary", "Best Wishes", "With Love", "Enjoy!", "Cheers to you", "Thank You"]
COMPANY_A = ["Apex", "Nova", "Zenith", "Orbit", "Pinnacle", "Vertex", "Summit", "Horizon"]
COMPANY_B = ["Technologies", "Industries", "Bank", "Pharma", "Logistics", "Media", "Consulting", "Realty"]
