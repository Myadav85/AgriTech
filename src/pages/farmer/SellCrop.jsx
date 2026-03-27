import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import ImageUpload from '../../components/ImageUpload'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { FiInfo, FiAlertTriangle, FiX, FiSearch } from 'react-icons/fi'

const MSP_PRICES = { Wheat: 2275, Rice: 2183, Maize: 2090, Soybean: 4600, Cotton: 7521, Mustard: 5650, Gram: 5440 }

const CROP_DATA = {
  "Grains & Cereals": {
    "Wheat": ['HD 2967', 'HD 3086', 'PBW 343', 'PBW 725', 'WH 1105', 'Lok-1', 'GW 322', 'DBW 187', 'DBW 222', 'Sharbati', 'MP Sehore', 'Lokwan', 'Sona Moti', 'Kalyan Sona', 'Raj 4037', 'Raj 3077', 'HI 1544', 'C 306', 'Kundan', 'Sonalika', 'Arjun', 'Sujata'],
    "Rice (Paddy)": ['Basmati 1121', 'Pusa Basmati 1', 'Pusa 44', 'IR 64', 'Sona Masuri', 'Swarna (MTU 7029)', 'BPT 5204', 'Ponni', 'Kolam', 'Gobind Bhog', 'HMT', 'Jeera Shankar', 'Indrayani', 'PR 126', 'Sugandha 5', 'Sharbati Basmati', 'Jaya', 'Ratna', 'Mahsuri', 'Tulsi', 'Kalanamak', 'Mushk Budji'],
    "Maize (Corn)": ['DHM 117', 'DHM 121', 'HQPM 1', 'HQPM 5', 'Vivek 9', 'Vivek 27', 'Shaktiman 1', 'Shaktiman 2', 'Ganga 5', 'Navjot', 'Pusa Composite 3', 'Baby Corn', 'Sweet Corn', 'Pop Corn', 'Prabhat', 'Kanak'],
    "Barley (Jau)": ['DWRB 101', 'DWRB 123', 'RD 2552', 'RD 2035', 'BH 946', 'Jyoti', 'Azad', 'VLB 118', 'Pusa Losar'],
    "Bajra (Pearl Millet)": ['Pusa 23', 'Pusa 383', 'Paisa', 'HHB 67', 'HHB 197', 'ICTP 8203', 'RHRB 30', 'JBV 2', 'Nandi 63'],
    "Jowar (Sorghum)": ['CSH 16', 'CSH 23', 'CSV 15', 'CSV 20', 'CSV 27', 'M-35-1', 'Phule Yasodha', 'Maldandi', 'Parbhani Moti'],
    "Ragi (Finger Millet)": ['GPU 28', 'GPU 45', 'GPU 48', 'ML 365', 'MR 6', 'Indaf 5', 'PR 202', 'VZM 2']
  },
  "Pulses & Lentils": {
    "Gram (Chickpea)": ['Pusa 256', 'Pusa 372', 'JG 11', 'JG 14', 'JAKI 9218', 'Vijay', 'Vishal', 'KAK 2', 'GNG 1581', 'Annigeri 1', 'RSG 888', 'Radhey', 'Pant G 186', 'Ujjwal'],
    "Arhar (Tuvar/Pigeon Pea)": ['UPAS 120', 'Pusa 992', 'ICP 8863 (Maruti)', 'TAT 10', 'ICPL 151', 'Vishaka 1', 'BDN 2', 'Pragati'],
    "Moong (Green Gram)": ['Pusa Baisakhi', 'Pusa Ratna', 'Pusa 9531', 'K 851', 'ML 267', 'SML 668', 'PDM 139 (Samrat)', 'IPM 02-3'],
    "Urad (Black Gram)": ['T 9', 'Pant U 19', 'Pant U 31', 'Pusa 1', 'LBG 20', 'LBG 623', 'WBU 108', 'VBN 3'],
    "Lentil (Masoor)": ['Pant L 406', 'Pant L 639', 'DPL 15', 'DPL 62', 'JL 3', 'Pusa Vaibhav', 'Noori', 'K 75'],
    "Peas (Matar)": ['Arkel', 'Bonneville', 'Azad P 1', 'Lincoln', 'Palam Priya', 'Pusa Pragati', 'Jawahar Matar 1', 'GS 10']
  },
  "Fruits": {
    "Mango": ['Alphonso (Hapus)', 'Kesar', 'Dasheri', 'Langra', 'Chausa', 'Totapuri', 'Banganapalli (Safeda)', 'Neelum', 'Amarapali', 'Mallika', 'Ratna', 'Sindhu'],
    "Banana": ['Grand Nain', 'Robusta', 'Dwarf Cavendish', 'Poovan', 'Rasthali', 'Nendran', 'Red Banana', 'Elakki', 'Kapur'],
    "Apple": ['Royal Delicious', 'Red Delicious', 'Golden Delicious', 'Gala', 'Fuji', 'Granny Smith', 'Pink Lady', 'Anna', 'Ambri'],
    "Orange/Citrus": ['Nagpur Orange', 'Kinnow', 'Coorg Mandarin', 'Khasi Mandarin', 'Sathgudi', 'Valencia', 'Jaffa'],
    "Grapes": ['Thomson Seedless', 'Bangalore Blue', 'Anab-e-Shahi', 'Dilkhush', 'Sharad Seedless', 'Flame Seedless', 'Tas-A-Ganesh'],
    "Guava": ['Allahabad Safeda', 'Lucknow 49 (Sardar)', 'Lalit', 'Shweta', 'Arka Mridula', 'Arka Amulya', 'Pant Prabhat'],
    "Papaya": ['Coorg Honey Dew', 'Pusa Delicious', 'Pusa Nanha', 'Pusa Dwarf', 'Pusa Majesty', 'Arka Surya', 'Arka Prabhat', 'Taiwan 786'],
    "Pomegranate": ['Bhagawa', 'Phule Arakta', 'Mridula', 'Ganesh', 'Ruby', 'Dholka', 'Kandhari'],
    "Watermelon": ['Sugar Baby', 'Arka Manik', 'Arka Jyoti', 'Asahi Yamato', 'Durgapura Kesar'],
    "Pineapple": ['Giant Kew', 'Queen', 'Mauritius', 'Jaldhup', 'Lakhat']
  },
  "Vegetables": {
    "Potato": ['Kufri Jyoti', 'Kufri Bahar', 'Kufri Pukhraj', 'Kufri Sindhuri', 'Kufri Chandramukhi', 'Kufri Arun', 'Kufri Chipsona', 'Lady Rosetta', 'Atlantic', 'Kufri Khyati', 'Kufri Lauvkar', 'Kufri Badshah'],
    "Onion": ['Nasik Red', 'Agrifound Dark Red', 'Pusa Red', 'Arka Kalyan', 'Bhima Shakti', 'Bhima Super', 'N-53', 'Agrifound Light Red', 'Pusa Ratnar', 'Bellary Red', 'Arka Pragati', 'Spanish White'],
    "Tomato": ['Pusa Ruby', 'Pusa Rohini', 'Arka Vikas', 'Arka Rakshak', 'Arka Samrat', 'Naveen', 'Lakshmi', 'US 618', 'Heemshikhar', 'Cherry Tomato', 'Desi Tamatar', 'Roma', 'Abhinav', 'Rashmi', 'Swaraksha'],
    "Brinjal (Eggplant)": ['Pusa Purple Long', 'Pusa Purple Round', 'Pusa Hybrid 6', 'Arka Kusmakar', 'Arka Shirish', 'Arka Navneet', 'Pant Samrat', 'Manjari Gota'],
    "Cauliflower": ['Pusa Katki', 'Pusa Deepali', 'Pusa Early Synthetic', 'Pusa Snowball 1', 'Pusa Himjyoti', 'Improved Japanese'],
    "Cabbage": ['Pride of India', 'Golden Acre', 'Pusa Drum Head', 'Pusa Synthetic', 'September', 'Rare Ball'],
    "Carrot": ['Pusa Rudhira', 'Pusa Nayanjyoti', 'Pusa Meghali', 'Zeno', 'Nantes', 'Chantenay'],
    "Spinach (Palak)": ['Pusa Jyoti', 'Pusa All Green', 'Pusa Harit', 'Arka Anupama', 'All Green', 'Virginia Savoy'],
    "Chili": ['Guntur Red', 'Byadagi', 'Kashmiri', 'Jwala', 'Pusa Sadabahar', 'Pusa Jwala', 'Arka Lohit', 'Teja'],
    "Ginger": ['Nadia', 'Maran', 'Varada', 'Mahima', 'Rejatha', 'Suprabha', 'Suruchi'],
    "Garlic": ['G-1', 'G-41', 'G-50', 'G-282 (Yamuna Safed)', 'Amrit', 'Sweta']
  },
  "Mushrooms": {
    "Button Mushroom": ['S-11', 'MS-39', 'N-6', 'U-3'],
    "Oyster Mushroom": ['Florida (White)', 'Sajor-caju (Grey)', 'Citrino-pileatus (Yellow)', 'Djamor (Pink)'],
    "Milky Mushroom": ['APK 2', 'Calocybe indica']
  },
  "Cash Crops": {
    "Sugarcane": ['Co 0238', 'CoJ 64', 'CoS 767', 'Co 86032', 'CoC 671', 'Co 0118', 'Co 0239', 'CoLk 94184', 'BO 91', 'CoS 8436', 'Co 419', 'Co 740', 'Co 8021'],
    "Cotton": ['Bt Cotton', 'Suraj', 'Bunny', 'Brahma', 'Rasi 2', 'Ankur 651', 'NHH 44', 'DCH 32', 'Suvin', 'MCU 5', 'LRA 5166', 'Jayadhar', 'Digvijay', 'Pratap', 'Hybrid 6'],
    "Soybean": ['JS 335', 'JS 9305', 'JS 2034', 'JS 2069', 'NRC 37', 'NRC 86', 'MACS 450', 'MAUS 71', 'Pusa 9712', 'Ahilya 1', 'KDS 344 (Phule Sangam)', 'DS 228 (Phule Kalyani)'],
    "Tobacco": ['Hema', 'Soma', 'Gautami', 'Bhavya', 'Abhirami', 'N-1', 'N-2'],
    "Tea": ['Assam Hybrid', 'Darjeeling Longberry', 'Nilgiri Green', 'Kangra Tea'],
    "Coffee": ['Arabica', 'Robusta', 'Sln 795', 'Cauvery'],
    "Rubber": ['RRII 105', 'RRII 414', 'RRII 430']
  },
  "Oilseeds & Spices": {
    "Mustard": ['Pusa Bold', 'Pusa Jai Kisan', 'Varuna', 'RH 749', 'NRCHB 101', 'Bio 902', 'Giriraj', 'Maya', 'Kranti', 'RGN 73', 'Laxmi', 'Rohini'],
    "Groundnut": ['TG 37A', 'TAG 24', 'JL 24', 'TMV 2', 'ICGV 91114', 'DH 86', 'GG 20', 'Kaushal', 'Kadiri 6', 'Tirupati 4', 'Chitra', 'Prakash'],
    "Sunflower": ['KBSH 44', 'MSFH 8', 'Morden', 'DRSH 1', 'TNAU SUF 7', 'CO 2', 'Surya', 'LSFH 35', 'PAC 1091', 'Jwala', 'Bhaskar'],
    "Turmeric": ['Erode Local', 'Salem Red', 'Pragati', 'Pratibha', 'Suguna', 'Sudarsana', 'IISR Alleppey Supreme'],
    "Cumin (Jeera)": ['RZ 19', 'RZ 209', 'RZ 223', 'GC 4'],
    "Cardamom (Elaichi)": ['Malabar', 'Mysore', 'Vazhukka'],
    "Coconut": ['West Coast Tall', 'East Coast Tall', 'Chowghat Orange Dwarf', 'Tiptur Tall']
  },
  "Others": {
    "Other": []
  }
}

// Flatten for easier lookup but grouped for selection
const CATEGORIES = Object.keys(CROP_DATA)
const ALL_CROPS = Object.entries(CROP_DATA).flatMap(([cat, crops]) => Object.keys(crops))
const CROP_TO_CATEGORY = Object.entries(CROP_DATA).reduce((acc, [cat, crops]) => { 
  Object.keys(crops).forEach(crop => acc[crop] = cat); return acc; 
}, {})
const CROP_TO_VARIETIES = Object.entries(CROP_DATA).reduce((acc, [cat, crops]) => { 
  Object.assign(acc, crops); return acc; 
}, {})

const STATE_DISTRICTS = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Kadapa', 'Krishna', 'Kurnool', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari'],
  'Arunachal Pradesh': ['Anjaw', 'Changlang', 'Dibang Valley', 'East Kameng', 'East Siang', 'Kamle', 'Kra Daadi', 'Kurung Kumey', 'Lohit', 'Longding', 'Lower Dibang Valley', 'Lower Siang', 'Lower Subansiri', 'Namsai', 'Papum Pare', 'Shi Yomi', 'Siang', 'Tawang', 'Tirap', 'Upper Siang', 'Upper Subansiri', 'West Kameng', 'West Siang'],
  'Assam': ['Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar', 'Charaideo', 'Chirang', 'Darrang', 'Dhemaji', 'Dhubri', 'Dibrugarh', 'Dima Hasao', 'Doom Dooma', 'Goalpara', 'Golaghat', 'Hailakandi', 'Hojai', 'Jorhat', 'Kamrup', 'Kamrup Metropolitan', 'Karbi Anglong', 'Karimganj', 'Kokrajhar', 'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari', 'Sivasagar', 'Sonitpur', 'Tinsukia', 'Udalguri'],
  'Bihar': ['Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur (Bhabua)', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali'],
  'Chhattisgarh': ['Balod', 'Baloda Bazar', 'Balrampur', 'Bastar', 'Bemetara', 'Bijapur', 'Bilaspur', 'Dantewada', 'Dhamtari', 'Durg', 'Gariaband', 'Janjgir-Champa', 'Jashpur', 'Kabirdham', 'Kanker', 'Kondagaon', 'Korba', 'Korea', 'Mahasamund', 'Mungeli', 'Narayanpur', 'Raigarh', 'Raipur', 'Rajnandgaon', 'Sukma', 'Surajpur', 'Surguja'],
  'Goa': ['North Goa', 'South Goa'],
  'Gujarat': ['Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch', 'Bhavnagar', 'Dahod', 'Dang', 'Devbhoomi Dwarka', 'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch', 'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Patan', 'Panchmahal', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar', 'Tapi', 'Vadodara', 'Valsad'],
  'Haryana': ['Ambala', 'Bhiwani', 'Charki Dadri', 'Faridabad', 'Fatehabad', 'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal', 'Kurukshetra', 'Mahendragarh', 'Mewat', 'Palwal', 'Panchkula', 'Panipat', 'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'],
  'Himachal Pradesh': ['Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu', 'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una'],
  'Jharkhand': ['Bokaro', 'Chatra', 'Deoghar', 'Dhanbad', 'Dumka', 'East Singhbhum', 'Garhwa', 'Giridih', 'Godda', 'Gumla', 'Hazaribagh', 'Jamtara', 'Khunti', 'Koderma', 'Latehar', 'Lohardaga', 'Pakur', 'Palamu', 'Ramgarh', 'Ranchi', 'Sahibganj', 'Saraikela-Kharsawan', 'Simdega', 'West Singhbhum'],
  'Karnataka': ['Bagalkote', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar', 'Chamarajanagar', 'Chikkaballapur', 'Chikkamagaluru', 'Chitradurga', 'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada', 'Vijayanagara', 'Yadgir'],
  'Kerala': ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'],
  'Madhya Pradesh': ['Alirajpur', 'Anuppur', 'Ashok Nagar', 'Balaghat', 'Barwani', 'Betul', 'Bhind', 'Bhopal', 'Burhanpur', 'Chhatarpur', 'Chhindwara', 'Damoh', 'Datia', 'Dewas', 'Dhar', 'Dindori', 'Guna', 'Gwalior', 'Harda', 'Hoshangabad', 'Indore', 'Jabalpur', 'Jhabua', 'Katni', 'Khandwa', 'Khargone', 'Mandla', 'Mandsaur', 'Morena', 'Narsinghpur', 'Neemuch', 'Panna', 'Raisen', 'Rajgarh', 'Ratlam', 'Rewa', 'Sagar', 'Satna', 'Sehore', 'Seoni', 'Shahdol', 'Shajapur', 'Sheopur', 'Shivpuri', 'Sidhi', 'Singrauli', 'Tikamgarh', 'Ujjain', 'Umaria', 'Vidisha'],
  'Maharashtra': ['Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana', 'Chandrapur', 'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded', 'Nandurbar', 'Nashik', 'Osmanabad', 'Palghar', 'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane', 'Wardha', 'Washim', 'Yavatmal'],
  'Manipur': ['Bishnupur', 'Chandel', 'Churachandpur', 'Imphal East', 'Imphal West', 'Jiribam', 'Kakching', 'Kamjong', 'Kangpokpi', 'Noney', 'Pherzawl', 'Senapati', 'Tamenglong', 'Tengnoupal', 'Thoubal', 'Ukhrul'],
  'Meghalaya': ['East Garo Hills', 'East Jaintia Hills', 'East Khasi Hills', 'North Garo Hills', 'Ri Bhoi', 'South Garo Hills', 'South West Garo Hills', 'South West Khasi Hills', 'West Garo Hills', 'West Jaintia Hills', 'West Khasi Hills'],
  'Mizoram': ['Aizawl', 'Champhai', 'Kolasib', 'Lawngtlai', 'Lunglei', 'Mamit', 'Saiha', 'Serchhip'],
  'Nagaland': ['Dimapur', 'Kiphire', 'Kohima', 'Longleng', 'Mokokchung', 'Mon', 'Peren', 'Phek', 'Tuensang', 'Wokha', 'Zunheboto'],
  'Odisha': ['Angul', 'Balangir', 'Baleswar', 'Bargarh', 'Bhadrak', 'Boudh', 'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur', 'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara', 'Kendujhar', 'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj', 'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada', 'Sambalpur', 'Sonepur', 'Sundargarh'],
  'Punjab': ['Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib', 'Fazilka', 'Firozpur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar', 'Kapurthala', 'Ludhiana', 'Mansa', 'Moga', 'Mohali', 'Muktsar', 'Nawanshahr', 'Pathankot', 'Patiala', 'Rupnagar', 'Sangrur', 'Shahid Bhagat Singh Nagar', 'Sri Muktsar Sahib', 'Tarn Taran'],
  'Rajasthan': ['Ajmer', 'Alwar', 'Banswara', 'Baran', 'Barmer', 'Bharatpur', 'Bhilwara', 'Bikaner', 'Bundi', 'Chittorgarh', 'Churu', 'Dausa', 'Dholpur', 'Dungarpur', 'Hanumangarh', 'Jaipur', 'Jaisalmer', 'Jalore', 'Jhalawar', 'Jhunjhunu', 'Jodhpur', 'Karauli', 'Kota', 'Nagaur', 'Pali', 'Pratapgarh', 'Rajsamand', 'Sawai Madhopur', 'Sikar', 'Sirohi', 'Sri Ganganagar', 'Tonk', 'Udaipur'],
  'Sikkim': ['East Sikkim', 'North Sikkim', 'South Sikkim', 'West Sikkim'],
  'Tamil Nadu': ['Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thiruvallur', 'Thiruvarur', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tiruppur', 'Tiruvannamalai', 'Vellore', 'Viluppuram', 'Virudhunagar'],
  'Telangana': ['Adilabad', 'Bhadradri Kothagudem', 'Hyderabad', 'Jagtial', 'Jangaon', 'Jayashankar Bhupalpally', 'Jogulamba Gadwal', 'Kamareddy', 'Karimnagar', 'Khammam', 'Komaram Bheem Asifabad', 'Mahabubabad', 'Mahbubnagar', 'Mancherial', 'Medak', 'Medchal-Malkajgiri', 'Mulugu', 'Nagarkurnool', 'Nalgonda', 'Nirmal', 'Nizamabad', 'Peddapalli', 'Rajanna Sircilla', 'Rangareddy', 'Sangareddy', 'Siddipet', 'Suryapet', 'Vikarabad', 'Wanaparthy', 'Warangal Urban', 'Warangal Rural', 'Yadadri Bhuvanagiri'],
  'Tripura': ['Dhalai', 'Gomati', 'Khowai', 'North Tripura', 'Sepahijala', 'South Tripura', 'Unakoti', 'West Tripura'],
  'Uttar Pradesh': ['Agra', 'Aligarh', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya', 'Ayodhya', 'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur', 'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Budaun', 'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah', 'Farrukhabad', 'Fatehpur', 'Firozabad', 'Gautam Buddh Nagar', 'Ghaziabad', 'Ghazipur', 'Gonda', 'Gorakhpur', 'Hamirpur', 'Hapur', 'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur', 'Jhansi', 'Jyotiba Phule Nagar', 'Kannauj', 'Kanpur Dehat', 'Kanpur Nagar', 'Kanshiram Nagar', 'Kaushambi', 'Kushinagar', 'Lakhimpur Kheri', 'Lalitpur', 'Lucknow', 'Maharajganj', 'Mahoba', 'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad', 'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Raebareli', 'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar', 'Shahjahanpur', 'Shamli', 'Shrawasti', 'Siddharthnagar', 'Sitapur', 'Sonbhadra', 'Sultanpur', 'Unnao', 'Varanasi'],
  'Uttarakhand': ['Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun', 'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh', 'Rudraprayag', 'Tehri Garhwal', 'Udhamsingh Nagar', 'Udham Singh Nagar', 'Uttarkashi'],
  'West Bengal': ['Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur', 'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram', 'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas', 'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas', 'Uttar Dinajpur'],
  'Andaman and Nicobar Islands': ['Nicobars', 'North and Middle Andaman', 'South Andaman'],
  'Chandigarh': ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Dadra and Nagar Haveli', 'Daman', 'Diu'],
  'Delhi': ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi', 'North West Delhi', 'Shahdara', 'South Delhi', 'South East Delhi', 'South West Delhi', 'West Delhi'],
  'Jammu and Kashmir': ['Anantnag', 'Bandipora', 'Baramulla', 'Budgam', 'Doda', 'Ganderbal', 'Jammu', 'Kathua', 'Kishtwar', 'Kulgam', 'Kupwara', 'Pulwama', 'Poonch', 'Rajouri', 'Ramban', 'Reasi', 'Samba', 'Shopian', 'Srinagar', 'Udhampur', 'Kishtwar'],
  'Ladakh': ['Kargil', 'Leh'],
  'Lakshadweep': ['Agatti', 'Amini', 'Andrott', 'Kavaratti', 'Kiltan', 'Minicoy', 'Kadmat'],
  'Puducherry': ['Karaikal', 'Mahe', 'Pondicherry', 'Yanam']
}

const SellCrop = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [files, setFiles] = useState([])
  const [imageError, setImageError] = useState(null)
  const [uploadKey, setUploadKey] = useState(0)
  const [showVarieties, setShowVarieties] = useState(false)
  const [showCrops, setShowCrops] = useState(false)
  const [form, setForm] = useState({
    cropType: '', variety: '', quantity: '', unit: 'quintal', price: '',
    description: '', isOrganic: false, customCropName: '',
    location: { state: user?.location?.state || '', district: user?.location?.district || '', village: user?.location?.village || '' }
  })
  const [existingImages, setExistingImages] = useState([])

  useEffect(() => {
    if (isEdit) {
      const fetchCrop = async () => {
        try {
          const { data } = await api.get(`/farmer/crops/${id}`)
          const crop = data.data.crop
          setForm({
            cropType: ALL_CROPS.includes(crop.cropType) ? crop.cropType : 'Other',
            customCropName: ALL_CROPS.includes(crop.cropType) ? '' : crop.cropType,
            variety: crop.variety || '',
            quantity: crop.quantity,
            unit: crop.unit,
            price: crop.price,
            description: crop.description || '',
            isOrganic: crop.isOrganic || false,
            location: crop.location || { state: '', district: '', village: '' }
          })
          setExistingImages(crop.images || [])
        } catch (err) {
          toast.error('Failed to load crop details')
          navigate('/farmer/my-crops')
        } finally {
          setFetching(false)
        }
      }
      fetchCrop()
    }
  }, [id, isEdit, navigate])

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const mspSuggestion = MSP_PRICES[form.cropType] && form.cropType !== 'Other'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setImageError(null)
    const finalCropType = form.cropType === 'Other' ? form.customCropName : form.cropType
    if (!finalCropType || !form.quantity || !form.price) return toast.error('Fill all required fields')
    setLoading(true)
    try {
      const fd = new FormData()
      const formData = { ...form, cropType: finalCropType }
      delete formData.customCropName
      Object.entries(formData).forEach(([k, v]) => fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v))
      files.forEach(f => fd.append('images', f))
      
      if (isEdit) {
        await api.put(`/farmer/crops/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Crop updated successfully!')
      } else {
        await api.post('/farmer/crops', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Crop listed! Awaiting admin approval.')
      }
      navigate('/farmer/my-crops')
    } catch (err) {
      const data = err.response?.data
      if (data?.plantIdResult) {
        const detected = data.plantIdResult.identifiedPlant || 'Unknown'
        setImageError({
          message: data.message,
          selectedCrop: finalCropType,
          detected,
        })
        toast.error(`❌ Image does not match "${finalCropType}"!`, { duration: 6000 })
      } else {
        toast.error(data?.message || `Failed to ${isEdit ? 'update' : 'list'} crop`)
      }
    }
    finally { setLoading(false) }
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-3xl mx-auto animate-fade-in">
          <h1 className="page-title mb-2">{isEdit ? 'Edit Your Crop' : 'List Your Crop'} 🌾</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">{isEdit ? 'Update the details for your crop' : 'Fill the details to list your crop for buyers'}</p>

          {fetching ? (
            <div className="flex justify-center py-20"><LoadingSpinner /></div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="section-title">Crop Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="label">Crop Type *</label>
                  <div className="relative">
                    <input
                      value={form.cropType}
                      onChange={e => { update('cropType', e.target.value); update('variety', ''); }}
                      onFocus={() => setShowCrops(true)}
                      placeholder="Search or select crop..."
                      className="input-field pr-9"
                      autoComplete="off"
                    />
                    <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  </div>
                  {showCrops && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowCrops(false)} />
                      <div className="absolute z-20 left-0 right-0 mt-1 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg max-h-72 overflow-y-auto custom-scrollbar">
                        {CATEGORIES.map(category => {
                          const searchTerm = (form.cropType || "").toLowerCase();
                          const filteredCrops = Object.keys(CROP_DATA[category]).filter(c => 
                            c.toLowerCase().includes(searchTerm) || 
                            category.toLowerCase().includes(searchTerm)
                          );
                          if (filteredCrops.length === 0) return null;
                          return (
                            <div key={category} className="border-b last:border-0 border-gray-100 dark:border-slate-600">
                              <div className="bg-gray-50 dark:bg-slate-800 px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{category}</div>
                              {filteredCrops.map(c => (
                                <button
                                  type="button"
                                  key={c}
                                  onClick={() => { update('cropType', c); update('variety', ''); setShowCrops(false); }}
                                  className="w-full text-left px-5 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-400 transition-colors"
                                >
                                  {c}
                                </button>
                              ))}
                            </div>
                          )
                        })}
                        {ALL_CROPS.filter(c => c.toLowerCase().includes((form.cropType || "").toLowerCase())).length === 0 && (
                          <div className="p-4 text-center">
                            <p className="text-sm text-gray-400 italic">No crop found</p>
                            <button type="button" onClick={() => { update('cropType', 'Other'); setShowCrops(false); }} className="text-primary-600 text-xs font-bold mt-1 underline">Use "Other" instead</button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div className="relative">
                  <label className="label">Variety</label>
                  <div className="relative">
                    <input
                      value={form.variety}
                      onChange={e => update('variety', e.target.value)}
                      onFocus={() => form.cropType && form.cropType !== 'Other' && CROP_TO_VARIETIES[form.cropType] && setShowVarieties(true)}
                      placeholder={form.cropType && CROP_TO_VARIETIES[form.cropType] ? 'Search or type variety...' : 'e.g., Sonalika, Basmati'}
                      className="input-field pr-9"
                      autoComplete="off"
                    />
                    {form.cropType && CROP_TO_VARIETIES[form.cropType] && (
                      <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    )}
                  </div>
                  {showVarieties && form.cropType && CROP_TO_VARIETIES[form.cropType] && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowVarieties(false)} />
                      <div className="absolute z-20 left-0 right-0 mt-1 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg max-h-48 overflow-y-auto custom-scrollbar">
                        {CROP_TO_VARIETIES[form.cropType]
                          .filter(v => !form.variety || v.toLowerCase().includes((form.variety || "").toLowerCase()))
                          .map(v => (
                            <button
                              type="button"
                              key={v}
                              onClick={() => { update('variety', v); setShowVarieties(false); }}
                              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-400 transition-colors first:rounded-t-xl last:rounded-b-xl"
                            >
                              {v}
                            </button>
                          ))}
                        {CROP_TO_VARIETIES[form.cropType].filter(v => !form.variety || v.toLowerCase().includes((form.variety || "").toLowerCase())).length === 0 && (
                          <p className="px-4 py-3 text-sm text-gray-400 italic">No match — your custom variety will be used</p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {form.cropType === 'Other' && (
                <div>
                  <label className="label">Crop Name *</label>
                  <input 
                    value={form.customCropName} 
                    onChange={e => update('customCropName', e.target.value)} 
                    placeholder="Enter your crop name" 
                    className="input-field" 
                  />
                </div>
              )}

              {mspSuggestion && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-400">
                  <FiInfo /> MSP for {form.cropType}: <strong>₹{mspSuggestion}/quintal</strong> — consider pricing near this for better sales
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Quantity *</label>
                  <input value={form.quantity} onChange={e => update('quantity', e.target.value)} type="number" min="1" placeholder="Amount" className="input-field" />
                </div>
                <div>
                  <label className="label">Unit</label>
                  <select value={form.unit} onChange={e => update('unit', e.target.value)} className="input-field">
                    {['kg', 'quintal', 'ton', 'litre'].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Price (₹/{form.unit}) *</label>
                  <input value={form.price} onChange={e => update('price', e.target.value)} type="number" min="0" placeholder="Your price" className="input-field" />
                </div>
              </div>

              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={3} placeholder="Quality, grade, any special details..." className="input-field resize-none" />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isOrganic} onChange={e => update('isOrganic', e.target.checked)} className="w-5 h-5 rounded accent-primary-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">🌿 Organically grown crop</span>
              </label>
            </div>

            <div className="card">
              <ImageUpload key={uploadKey} onFilesChange={(f) => { setFiles(f); setImageError(null); }} maxFiles={5} label="Crop Photos (up to 5)" />
            </div>

            <div className="card space-y-4">
              <h2 className="section-title">Location</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">State *</label>
                  <select
                    className="input-field"
                    value={form.location.state}
                    onChange={e => setForm(p => ({
                      ...p,
                      location: {
                        ...p.location,
                        state: e.target.value,
                        district: ''
                      }
                    }))}
                  >
                    <option value="">Select State</option>
                    {Object.keys(STATE_DISTRICTS).map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">District *</label>
                  <select
                    className="input-field"
                    value={form.location.district}
                    onChange={e => setForm(p => ({ ...p, location: { ...p.location, district: e.target.value } }))}
                    disabled={!form.location.state}
                  >
                    <option value="">Select District</option>
                    {(STATE_DISTRICTS[form.location.state] || []).map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Village</label>
                  <input
                    value={form.location.village}
                    onChange={e => setForm(p => ({ ...p, location: { ...p.location, village: e.target.value } }))}
                    placeholder="Enter Village"
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-base">
              {loading ? (isEdit ? 'Updating...' : 'Listing Crop...') : (isEdit ? '✅ Update Changes' : '✅ Submit for Approval')}
            </button>
          </form>
          )}
        </div>
      </div>

      {/* Plant.id Verification Failed Modal */}
      {imageError && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md animate-fade-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center mb-4">
                <FiAlertTriangle className="text-red-500" size={32} />
              </div>
              <h2 className="text-xl font-heading font-bold text-gray-900 dark:text-white mb-3">Image Does Not Match!</h2>

              <div className="w-full grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">You Selected</p>
                  <p className="text-base font-bold text-blue-700 dark:text-blue-400">🌾 {imageError.selectedCrop}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Image Shows</p>
                  <p className="text-base font-bold text-red-600 dark:text-red-400">🔍 {imageError.detected}</p>
                </div>
              </div>

              <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">The uploaded image does not match the selected crop. Please upload a genuine photo of <strong>{imageError.selectedCrop}</strong>.</p>
              <button onClick={() => { setImageError(null); setFiles([]); setUploadKey(k => k + 1); }} className="btn-primary w-full justify-center py-3">
                OK, I'll Upload Correct Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SellCrop

