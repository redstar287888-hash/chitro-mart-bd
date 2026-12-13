/* =========================================================
   CHITRO MART BD — Config, 64 Districts & Helpers (js/config.js)
   ========================================================= */

const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";
const DEFAULT_GOOGLE_CLIENT_ID = "94745734-142bfp0bkicegmpu8q1imr7qfvho3bma.apps.googleusercontent.com";
const $ = id => document.getElementById(id);

const DEFAULT_SLIDES = [
    { badge: "Welcome to CHITRO MART BD", title: "Your One Stop Online [Fashion & Tech] Mart", sub: "প্রিমিয়াম কোয়ালিটি পণ্য এখন আরও সহজে, আপনার হাতের নাগালে!", btn: "Shop Now", img: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=600&q=80" },
    { badge: "Trending Lifestyle & Tech", title: "Better Products [Better] You ♡", sub: "স্মার্টফোন, ইয়ারবাডস, হেডফোন ও আধুনিক ফ্যাশন পণ্যে আকর্ষণীয় ডিসকাউন্ট।", btn: "Explore Store", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80" },
    { badge: "Luxury Streetwear 2026", title: "Signature [Streetwear] & Jackets", sub: "১০০% এক্সপোর্ট কোয়ালিটি হুডি, জ্যাকেট ও প্রিমিয়াম মেনস কালেকশন।", btn: "Shop Fashion", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80" },
    { badge: "Smart Gadgets Hub", title: "Next-Gen [Smart Watches] & Audio", sub: "অফিশিয়াল ওয়ারেন্টিসহ স্মার্ট ওয়াচ, ইয়ারবাডস এবং টেক অ্যাক্সেসরিজ।", btn: "View Gadgets", img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=500&q=80" },
    { badge: "Express Delivery Bangladesh", title: "Fast Delivery All Over [64 Districts]", sub: "পণ্য হাতে পেয়ে চেক করে পেমেন্ট করার সুবিধা, অথবা বিকাশ/নগদে সহজ পেমেন্ট।", btn: "Order Now", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80" }
];

const DEFAULT_STORE = {
    updatedAt: 0,
    settings: {
        brand: "CHITRO MART BD", tagline: "Shop Smart • Live Better", pageTitle: "CHITRO MART BD - Shop Smart • Live Better",
        themeColor: "#0ea646", navyColor: "#07131f", brightColor: "#1fd161",
        whatsapp: "01767068529", bkash: "01999928788", nagad: "01999928788", enableCOD: "1", enableBkash: "1", enableNagad: "1",
        facebook: "https://www.facebook.com/profile.php?id=61596351826814", instagram: "#", youtube: "#", tiktok: "#",
        topOn: "1", topMsg: "আপনার বিশ্বাস, আমাদের প্রতিশ্রুতি", topBadges: "Premium Quality, Safe Shopping, Fast Delivery (64 Districts)",
        dhakaCharge: 70, outsideCharge: 130, flashOn: "1", flashText: "Flash Sale চলছে! সীমিত সময়ের জন্য বিশেষ ছাড়", flashEnd: "",
        loginGate: "0", maintOn: "0", maintMsg: "সাইট আপগ্রেডের কাজ চলছে। খুব শীঘ্রই আবার চালু হবে।",
        promo1Title: "50% OFF", promo1Img: "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=400&q=80",
        promo2Title: "Trendy Fashion For Every You", promo2Img: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80",
        promo3Title: "Premium Quality Accessories", promo3Img: "https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&w=400&q=80",
        aboutText: "CHITRO MART BD বাংলাদেশের বিশ্বস্ত অনলাইন শপিং মার্কেট। সারাদেশের ৬৪ জেলায় প্রিমিয়াম মানের পণ্য দ্রুত পৌঁছে দেওয়াই আমাদের লক্ষ্য।",
        policyText: "পণ্য হাতে পেয়ে ৩ দিনের মধ্যে কোনো ত্রুটি দেখলে সরাসরি WhatsApp বা Live Chat-এ জানালে সহজ এক্সচেঞ্জ সুবিধা পাবেন।",
        showSlider: "1", showCats: "1", showPromo: "1", showNewsletter: "1", noticeOn: "0", noticeText: "", customCss: "",
        popupOn: "0", popupTitle: "", popupSub: "", popupImg: "", popupCoupon: "",
        emailjsPublicKey: "", emailjsServiceId: "", emailjsTemplateId: "", googleClientId: ""
    },
    slides: structuredClone(DEFAULT_SLIDES),
    categories: [
        { id: 'c1', name: 'Smartphone', image: 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=400&q=80', bg: '#eff6ff' },
        { id: 'c2', name: 'Laptop', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80', bg: '#f8fafc' },
        { id: 'c3', name: 'Headphone', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80', bg: '#f1f5f9' },
        { id: 'c4', name: 'Smart Watch', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80', bg: '#f8fafc' },
        { id: 'c5', name: 'Fashion', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=400&q=80', bg: '#f1f5f9' },
        { id: 'c6', name: 'Beauty', image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=400&q=80', bg: '#fdf2f8' },
        { id: 'c7', name: 'Home & Living', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80', bg: '#f0fdf4' },
        { id: 'c8', name: 'Accessories', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80', bg: '#f8fafc' }
    ],
    products: [],
    coupons: []
};

/* বাংলাদেশের ৬৪ জেলা ও থানা/উপজেলা */
const INSIDE_DHAKA_DISTS = ["Dhaka", "Gazipur", "Narayanganj"];
const BD_GEO = {
    "Dhaka": { bn: "ঢাকা", div: "Dhaka", thanas: ["Mirpur","Pallabi","Kafrul","Cantonment","Gulshan","Banani","Badda","Bhatara","Rampura","Hatirjheel","Khilgaon","Sabujbagh","Mugda","Motijheel","Paltan","Shahjahanpur","Ramna","Shahbagh","Dhanmondi","Kalabagan","New Market","Hazaribagh","Mohammadpur","Adabor","Sher-e-Bangla Nagar","Tejgaon","Uttara East","Uttara West","Dakshinkhan","Uttarkhan","Turag","Airport","Khilkhet","Lalbagh","Chawkbazar","Kotwali","Bangshal","Wari","Sutrapur","Gendaria","Shyampur","Kadamtali","Jatrabari","Demra","Kamrangirchar","Savar (সাভার)","Ashulia (আশুলিয়া)","Keraniganj (কেরানীগঞ্জ)","Dhamrai (ধামরাই)","Dohar (দোহার)","Nawabganj (নবাবগঞ্জ)"] },
    "Gazipur": { bn: "গাজীপুর", div: "Dhaka", thanas: ["Gazipur Sadar","Tongi East","Tongi West","Joydebpur","Konabari","Kashimpur","Kaliakoir","Kaliganj","Kapasia","Sreepur"] },
    "Narayanganj": { bn: "নারায়ণগঞ্জ", div: "Dhaka", thanas: ["Narayanganj Sadar","Fatullah","Siddhirganj","Bandar","Rupganj","Sonargaon","Araihazar"] },
    "Chattogram": { bn: "চট্টগ্রাম", div: "Chattogram", thanas: ["Kotwali","Panchlaish","Double Mooring (Agrabad)","Halishahar","Khulshi","Pahartali","Bayazid","Chandgaon","Bakalia","Patenga","Bandar","Akbar Shah","Sadarghat","Chawk Bazar","EPZ","Hathazari","Sitakunda","Mirsharai","Raozan","Rangunia","Patiya","Anwara","Boalkhali","Chandanaish","Satkania","Lohagara","Banshkhali","Fatikchhari","Sandwip","Karnaphuli"] },
    "Cumilla": { bn: "কুমিল্লা", div: "Chattogram", thanas: ["Cumilla Sadar","Sadar Dakshin","Kotwali","Daudkandi","Chandina","Debidwar","Muradnagar","Burichang","Brahmanpara","Laksam","Chauddagram","Barura","Nangalkot","Homna","Meghna","Titas","Manoharganj","Lalmai"] },
    "Sylhet": { bn: "সিলেট", div: "Sylhet", thanas: ["Sylhet Sadar","Kotwali","Jalalabad","Shahporan","Dakshin Surma","Moglabazar","Osmani Nagar","Beanibazar","Bishwanath","Companiganj","Fenchuganj","Golapganj","Gowainghat","Jaintiapur","Kanaighat","Zakiganj","Balaganj"] },
    "Rajshahi": { bn: "রাজশাহী", div: "Rajshahi", thanas: ["Boalia","Rajpara","Motihar","Shah Makhdum","Chandrima","Kashiadanga","Paba","Godagari","Tanore","Mohanpur","Bagmara","Durgapur","Puthia","Charghat","Bagha"] },
    "Khulna": { bn: "খুলনা", div: "Khulna", thanas: ["Khulna Sadar","Sonadanga","Khalishpur","Daulatpur","Khan Jahan Ali","Labanchora","Harintana","Batiaghata","Dacope","Dumuria","Dighalia","Koyra","Paikgachha","Phultala","Rupsha","Terokhada"] },
    "Barishal": { bn: "বরিশাল", div: "Barishal", thanas: ["Barishal Sadar (Kotwali)","Airport","Kawnia","Bandar","Agailjhara","Babuganj","Bakerganj","Banaripara","Gaurnadi","Hizla","Mehendiganj","Muladi","Wazirpur"] },
    "Rangpur": { bn: "রংপুর", div: "Rangpur", thanas: ["Rangpur Sadar","Kotwali","Tajhat","Mahiganj","Badarganj","Gangachhara","Kaunia","Mithapukur","Pirgachha","Pirganj","Taraganj"] },
    "Mymensingh": { bn: "ময়মনসিংহ", div: "Mymensingh", thanas: ["Mymensingh Sadar","Kotwali","Bhaluka","Trishal","Muktagachha","Fulbaria","Gaffargaon","Gauripur","Haluaghat","Ishwarganj","Nandail","Phulpur","Tarakanda","Dhobaura"] },
    "Cox's Bazar": { bn: "কক্সবাজার", div: "Chattogram", thanas: ["Cox's Bazar Sadar","Chakaria","Teknaf","Ukhia","Ramu","Maheshkhali","Pekua","Kutubdia","Eidgaon"] },
    "Bogura": { bn: "বগুড়া", div: "Rajshahi", thanas: ["Bogura Sadar","Sherpur","Shajahanpur","Shibganj","Sonatola","Sariakandi","Nandigram","Kahaloo","Gabtali","Dhupchanchia","Dhunat","Adamdighi"] },
    "Tangail": { bn: "টাঙ্গাইল", div: "Dhaka", thanas: ["Tangail Sadar","Basail","Bhuapur","Delduar","Dhanbari","Ghatail","Gopalpur","Kalihati","Madhupur","Mirzapur","Nagarpur","Sakhipur"] },
    "Narsingdi": { bn: "নরসিংদী", div: "Dhaka", thanas: ["Narsingdi Sadar","Belabo","Monohardi","Palash","Raipura","Shibpur"] },
    "Munshiganj": { bn: "মুন্সীগঞ্জ", div: "Dhaka", thanas: ["Munshiganj Sadar","Gazaria","Lohajang","Sirajdikhan","Sreenagar","Tongibari"] },
    "Manikganj": { bn: "মানিকগঞ্জ", div: "Dhaka", thanas: ["Manikganj Sadar","Daulatpur","Ghior","Harirampur","Saturia","Shivalaya","Singair"] },
    "Kishoreganj": { bn: "কিশোরগঞ্জ", div: "Dhaka", thanas: ["Kishoreganj Sadar","Austagram","Bajitpur","Bhairab","Hossainpur","Itna","Karimganj","Katiadi","Kuliarchar","Mithamain","Nikli","Pakundia","Tarail"] },
    "Faridpur": { bn: "ফরিদপুর", div: "Dhaka", thanas: ["Faridpur Sadar","Alfadanga","Bhanga","Boalmari","Charbhadrasan","Madhukhali","Nagarkanda","Sadarpur","Saltha"] },
    "Gopalganj": { bn: "গোপালগঞ্জ", div: "Dhaka", thanas: ["Gopalganj Sadar","Kashiani","Kotalipara","Muksudpur","Tungipara"] },
    "Madaripur": { bn: "মাদারীপুর", div: "Dhaka", thanas: ["Madaripur Sadar","Kalkini","Rajoir","Shibchar","Dasar"] },
    "Rajbari": { bn: "রাজবাড়ী", div: "Dhaka", thanas: ["Rajbari Sadar","Baliakandi","Goalandaghat","Kalukhali","Pangsha"] },
    "Shariatpur": { bn: "শরীয়তপুর", div: "Dhaka", thanas: ["Shariatpur Sadar","Bhedarganj","Damudya","Gosairhat","Naria","Zajira"] },
    "Brahmanbaria": { bn: "ব্রাহ্মণবাড়িয়া", div: "Chattogram", thanas: ["Brahmanbaria Sadar","Akhaura","Ashuganj","Bancharampur","Bijoynagar","Kasba","Nabinagar","Nasirnagar","Sarail"] },
    "Chandpur": { bn: "চাঁদপুর", div: "Chattogram", thanas: ["Chandpur Sadar","Faridganj","Haimchar","Haziganj","Kachua","Matlab Dakshin","Matlab Uttar","Shahrasti"] },
    "Feni": { bn: "ফেনী", div: "Chattogram", thanas: ["Feni Sadar","Chhagalnaiya","Daganbhuiyan","Fulgazi","Parshuram","Sonagazi"] },
    "Lakshmipur": { bn: "লক্ষ্মীপুর", div: "Chattogram", thanas: ["Lakshmipur Sadar","Kamalnagar","Raipur","Ramganj","Ramgati"] },
    "Noakhali": { bn: "নোয়াখালী", div: "Chattogram", thanas: ["Noakhali Sadar (Sudharam)","Begumganj","Chatkhil","Companiganj","Hatiya","Kabirhat","Senbagh","Sonaimuri","Subarnachar"] },
    "Rangamati": { bn: "রাঙ্গামাটি", div: "Chattogram", thanas: ["Rangamati Sadar","Baghaichhari","Barkal","Belaichhari","Juraichhari","Kaptai","Kaukhali","Langadu","Naniarchar","Rajasthali"] },
    "Khagrachhari": { bn: "খাগড়াছড়ি", div: "Chattogram", thanas: ["Khagrachhari Sadar","Dighinala","Guimara","Lakshmichhari","Mahalchhari","Manikchhari","Matiranga","Panchhari","Ramgarh"] },
    "Bandarban": { bn: "বান্দরবান", div: "Chattogram", thanas: ["Bandarban Sadar","Alikadam","Lama","Naikhongchhari","Rowangchhari","Ruma","Thanchi"] },
    "Chapainawabganj": { bn: "চাঁপাইনবাবগঞ্জ", div: "Rajshahi", thanas: ["Chapainawabganj Sadar","Bholahat","Gomastapur","Nachole","Shibganj"] },
    "Joypurhat": { bn: "জয়পুরহাট", div: "Rajshahi", thanas: ["Joypurhat Sadar","Akkelpur","Kalai","Khetlal","Panchbibi"] },
    "Naogaon": { bn: "নওগাঁ", div: "Rajshahi", thanas: ["Naogaon Sadar","Atrai","Badalgachhi","Dhamoirhat","Manda","Mahadevpur","Niamatpur","Patnitala","Porsha","Raninagar","Sapahar"] },
    "Natore": { bn: "নাটোর", div: "Rajshahi", thanas: ["Natore Sadar","Bagatipara","Baraigram","Gurudaspur","Lalpur","Naldanga","Singra"] },
    "Pabna": { bn: "পাবনা", div: "Rajshahi", thanas: ["Pabna Sadar","Atgharia","Bera","Bhangura","Chatmohar","Faridpur","Ishwardi","Santhia","Sujanagar"] },
    "Sirajganj": { bn: "সিরাজগঞ্জ", div: "Rajshahi", thanas: ["Sirajganj Sadar","Belkuchi","Chauhali","Kamarkhanda","Kazipur","Raiganj","Shahjadpur","Tarash","Ullahpara"] },
    "Bagerhat": { bn: "বাগেরহাট", div: "Khulna", thanas: ["Bagerhat Sadar","Chitalmari","Fakirhat","Kachua","Mollahat","Mongla","Morrelganj","Rampal","Sarankhola"] },
    "Chuadanga": { bn: "চুয়াডাঙ্গা", div: "Khulna", thanas: ["Chuadanga Sadar","Alamdanga","Damurhuda","Jibannagar"] },
    "Jashore": { bn: "যশোর", div: "Khulna", thanas: ["Jashore Sadar","Abhaynagar","Bagherpara","Chaugachha","Jhikargachha","Keshabpur","Manirampur","Sharsha","Benapole"] },
    "Jhenaidah": { bn: "ঝিনাইদহ", div: "Khulna", thanas: ["Jhenaidah Sadar","Harinakunda","Kaliganj","Kotchandpur","Maheshpur","Shailkupa"] },
    "Kushtia": { bn: "কুষ্টিয়া", div: "Khulna", thanas: ["Kushtia Sadar","Bheramara","Daulatpur","Khoksa","Kumarkhali","Mirpur"] },
    "Magura": { bn: "মাগুরা", div: "Khulna", thanas: ["Magura Sadar","Mohammadpur","Shalikha","Sreepur"] },
    "Meherpur": { bn: "মেহেরপুর", div: "Khulna", thanas: ["Meherpur Sadar","Gangni","Mujibnagar"] },
    "Narail": { bn: "নড়াইল", div: "Khulna", thanas: ["Narail Sadar","Kalia","Lohagara"] },
    "Satkhira": { bn: "সাতক্ষীরা", div: "Khulna", thanas: ["Satkhira Sadar","Assasuni","Debhata","Kalaroa","Kaliganj","Shyamnagar","Tala"] },
    "Habiganj": { bn: "হবিগঞ্জ", div: "Sylhet", thanas: ["Habiganj Sadar","Ajmiriganj","Bahubal","Baniyachong","Chunarughat","Lakhai","Madhabpur","Nabiganj","Shaistaganj"] },
    "Moulvibazar": { bn: "মৌলভীবাজার", div: "Sylhet", thanas: ["Moulvibazar Sadar","Barlekha","Juri","Kamalganj","Kulaura","Rajnagar","Sreemangal"] },
    "Sunamganj": { bn: "সুনামগঞ্জ", div: "Sylhet", thanas: ["Sunamganj Sadar","Bishwamvarpur","Chhatak","Derai","Dharamapasha","Dowarabazar","Jagannathpur","Jamalganj","Shalla","Sullah","Tahirpur","Madhyanagar"] },
    "Barguna": { bn: "বরগুনা", div: "Barishal", thanas: ["Barguna Sadar","Amtali","Bamna","Betagi","Patharghata","Taltali"] },
    "Bhola": { bn: "ভোলা", div: "Barishal", thanas: ["Bhola Sadar","Burhanuddin","Char Fasson","Daulatkhan","Lalmohan","Manpura","Tazumuddin"] },
    "Jhalokati": { bn: "ঝালকাঠি", div: "Barishal", thanas: ["Jhalokati Sadar","Kathalia","Nalchity","Rajapur"] },
    "Patuakhali": { bn: "পটুয়াখালী", div: "Barishal", thanas: ["Patuakhali Sadar","Bauphal","Dashmina","Dumki","Galachipa","Kalapara","Mirzaganj","Rangabali"] },
    "Pirojpur": { bn: "পিরোজপুর", div: "Barishal", thanas: ["Pirojpur Sadar","Bhandaria","Indurkani","Kawkhali","Mathbaria","Nazirpur","Nesarabad"] },
    "Dinajpur": { bn: "দিনাজপুর", div: "Rangpur", thanas: ["Dinajpur Sadar","Birampur","Birganj","Biral","Bochaganj","Chirirbandar","Fulbari","Ghoraghat","Hakimpur","Kaharole","Khansama","Nawabganj","Parbatipur"] },
    "Gaibandha": { bn: "গাইবান্ধা", div: "Rangpur", thanas: ["Gaibandha Sadar","Fulchhari","Gobindaganj","Palashbari","Sadullapur","Saghata","Sundarganj"] },
    "Kurigram": { bn: "কুড়িগ্রাম", div: "Rangpur", thanas: ["Kurigram Sadar","Bhurungamari","Char Rajibpur","Chilmari","Nageshwari","Phulbari","Rajarhat","Raomari","Ulipur"] },
    "Lalmonirhat": { bn: "লালমনিরহাট", div: "Rangpur", thanas: ["Lalmonirhat Sadar","Aditmari","Hatibandha","Kaliganj","Patgram"] },
    "Nilphamari": { bn: "নীলফামারী", div: "Rangpur", thanas: ["Nilphamari Sadar","Dimla","Domar","Jaldhaka","Kishoreganj","Saidpur"] },
    "Panchagarh": { bn: "পঞ্চগড়", div: "Rangpur", thanas: ["Panchagarh Sadar","Atwari","Boda","Debiganj","Tetulia"] },
    "Thakurgaon": { bn: "ঠাকুরগাঁও", div: "Rangpur", thanas: ["Thakurgaon Sadar","Baliadangi","Haripur","Pirganj","Ranisankail"] },
    "Jamalpur": { bn: "জামালপুর", div: "Mymensingh", thanas: ["Jamalpur Sadar","Baksiganj","Dewanganj","Islampur","Madarganj","Melandaha","Sarishabari"] },
    "Netrokona": { bn: "নেত্রকোণা", div: "Mymensingh", thanas: ["Netrokona Sadar","Atpara","Barhatta","Durgapur","Kalmakanda","Kendua","Khaliajuri","Madan","Mohanganj","Purbadhala"] },
    "Sherpur": { bn: "শেরপুর", div: "Mymensingh", thanas: ["Sherpur Sadar","Jhenaigati","Nakla","Nalitabari","Sreebardi"] }
};

const OUTSIDE_KEYWORDS = [
    { reg: /\b(chittagong|chattogram|ctg)\b|চট্টগ্রাম/i, dist: "Chattogram" },
    { reg: /\b(cumilla|comilla)\b|কুমিল্লা/i, dist: "Cumilla" },
    { reg: /\b(sylhet)\b|সিলেট/i, dist: "Sylhet" },
    { reg: /\b(rajshahi)\b|রাজশাহী/i, dist: "Rajshahi" },
    { reg: /\b(khulna)\b|খুলনা/i, dist: "Khulna" },
    { reg: /\b(barishal|barisal)\b|বরিশাল/i, dist: "Barishal" },
    { reg: /\b(rangpur)\b|রংপুর/i, dist: "Rangpur" },
    { reg: /\b(mymensingh)\b|ময়মনসিংহ|ময়মনসিংহ/i, dist: "Mymensingh" },
    { reg: /\b(cox'?s?\s*bazar)\b|কক্সবাজার/i, dist: "Cox's Bazar" },
    { reg: /\b(bogura|bogra)\b|বগুড়া|বগুড়া/i, dist: "Bogura" },
    { reg: /\b(tangail)\b|টাঙ্গাইল/i, dist: "Tangail" },
    { reg: /\b(narsingdi)\b|নরসিংদী/i, dist: "Narsingdi" },
    { reg: /\b(munshiganj)\b|মুন্সীগঞ্জ/i, dist: "Munshiganj" },
    { reg: /\b(manikganj)\b|মানিকগঞ্জ/i, dist: "Manikganj" },
    { reg: /\b(kishoreganj)\b|কিশোরগঞ্জ/i, dist: "Kishoreganj" },
    { reg: /\b(faridpur)\b|ফরিদপুর/i, dist: "Faridpur" },
    { reg: /\b(gopalganj)\b|গোপালগঞ্জ/i, dist: "Gopalganj" },
    { reg: /\b(madaripur)\b|মাদারীপুর/i, dist: "Madaripur" },
    { reg: /\b(rajbari)\b|রাজবাড়ী|রাজবাড়ী/i, dist: "Rajbari" },
    { reg: /\b(shariatpur)\b|শরীয়তপুর|শরীয়তপুর/i, dist: "Shariatpur" },
    { reg: /\b(brahmanbaria|b\.?baria)\b|ব্রাহ্মণবাড়িয়া|ব্রাহ্মণবাড়িয়া/i, dist: "Brahmanbaria" },
    { reg: /\b(chandpur)\b|চাঁদপুর/i, dist: "Chandpur" },
    { reg: /\b(feni)\b|ফেনী/i, dist: "Feni" },
    { reg: /\b(lakshmipur|laxmipur)\b|লক্ষ্মীপুর/i, dist: "Lakshmipur" },
    { reg: /\b(noakhali)\b|নোয়াখালী|নোয়াখালী/i, dist: "Noakhali" },
    { reg: /\b(rangamati)\b|রাঙ্গামাটি/i, dist: "Rangamati" },
    { reg: /\b(khagrachhari|khagrachari)\b|খাগড়াছড়ি|খাগড়াছড়ি/i, dist: "Khagrachhari" },
    { reg: /\b(bandarban)\b|বান্দরবান/i, dist: "Bandarban" },
    { reg: /\b(chapainawabganj)\b|চাঁপাইনবাবগঞ্জ/i, dist: "Chapainawabganj" },
    { reg: /\b(joypurhat|jaipurhat)\b|জয়পুরহাট|জয়পুরহাট/i, dist: "Joypurhat" },
    { reg: /\b(naogaon)\b|নওগাঁ/i, dist: "Naogaon" },
    { reg: /\b(natore)\b|নাটোর/i, dist: "Natore" },
    { reg: /\b(pabna)\b|পাবনা/i, dist: "Pabna" },
    { reg: /\b(sirajganj)\b|সিরাজগঞ্জ/i, dist: "Sirajganj" },
    { reg: /\b(bagerhat)\b|বাগেরহাট/i, dist: "Bagerhat" },
    { reg: /\b(chuadanga)\b|চুয়াডাঙ্গা|চুয়াডাঙ্গা/i, dist: "Chuadanga" },
    { reg: /\b(jashore|jessore)\b|যশোর/i, dist: "Jashore" },
    { reg: /\b(jhenaidah|jhenidah)\b|ঝিনাইদহ/i, dist: "Jhenaidah" },
    { reg: /\b(kushtia)\b|কুষ্টিয়া|কুষ্টিয়া/i, dist: "Kushtia" },
    { reg: /\b(magura)\b|মাগুরা/i, dist: "Magura" },
    { reg: /\b(meherpur)\b|মেহেরপুর/i, dist: "Meherpur" },
    { reg: /\b(narail)\b|নড়াইল|নড়াইল/i, dist: "Narail" },
    { reg: /\b(satkhira)\b|সাতক্ষীরা/i, dist: "Satkhira" },
    { reg: /\b(habiganj)\b|হবিগঞ্জ/i, dist: "Habiganj" },
    { reg: /\b(moulvibazar|maulvibazar)\b|মৌলভীবাজার/i, dist: "Moulvibazar" },
    { reg: /\b(sunamganj)\b|সুনামগঞ্জ/i, dist: "Sunamganj" },
    { reg: /\b(barguna)\b|বরগুনা/i, dist: "Barguna" },
    { reg: /\b(bhola)\b|ভোলা/i, dist: "Bhola" },
    { reg: /\b(jhalokati|jhalakathi)\b|ঝালকাঠি/i, dist: "Jhalokati" },
    { reg: /\b(patuakhali)\b|পটুয়াখালী|পটুয়াখালী/i, dist: "Patuakhali" },
    { reg: /\b(pirojpur)\b|পিরোজপুর/i, dist: "Pirojpur" },
    { reg: /\b(dinajpur)\b|দিনাজপুর/i, dist: "Dinajpur" },
    { reg: /\b(gaibandha)\b|গাইবান্ধা/i, dist: "Gaibandha" },
    { reg: /\b(kurigram)\b|কুড়িগ্রাম|কুড়িগ্রাম/i, dist: "Kurigram" },
    { reg: /\b(lalmonirhat)\b|লালমনিরহাট/i, dist: "Lalmonirhat" },
    { reg: /\b(nilphamari)\b|নীলফামারী/i, dist: "Nilphamari" },
    { reg: /\b(panchagarh)\b|পঞ্চগড়|পঞ্চগড়/i, dist: "Panchagarh" },
    { reg: /\b(thakurgaon)\b|ঠাকুরগাঁও/i, dist: "Thakurgaon" },
    { reg: /\b(jamalpur)\b|জামালপুর/i, dist: "Jamalpur" },
    { reg: /\b(netrokona|netrakona)\b|নেত্রকোণা|নেত্রকোনা/i, dist: "Netrokona" },
    { reg: /\b(sherpur)\b|শেরপুর/i, dist: "Sherpur" }
];

const INSIDE_HINTS = [
    { reg: /\b(savar)\b|সাভার/i, dist: "Dhaka", thana: "Savar (সাভার)" },
    { reg: /\b(ashulia)\b|আশুলিয়া|আশুলিয়া/i, dist: "Dhaka", thana: "Ashulia (আশুলিয়া)" },
    { reg: /\b(keraniganj|keranigonj)\b|কেরানীগঞ্জ/i, dist: "Dhaka", thana: "Keraniganj (কেরানীগঞ্জ)" },
    { reg: /\b(dhamrai)\b|ধামরাই/i, dist: "Dhaka", thana: "Dhamrai (ধামরাই)" },
    { reg: /\b(dohar)\b|দোহার/i, dist: "Dhaka", thana: "Dohar (দোহার)" },
    { reg: /\b(gazipur)\b|গাজীপুর/i, dist: "Gazipur", thana: "" },
    { reg: /\b(tongi)\b|টঙ্গী/i, dist: "Gazipur", thana: "Tongi East" },
    { reg: /\b(narayanganj|narayangonj)\b|নারায়ণগঞ্জ|নারায়ণগঞ্জ/i, dist: "Narayanganj", thana: "" },
    { reg: /\b(fatullah)\b|ফতুল্লা/i, dist: "Narayanganj", thana: "Fatullah" },
    { reg: /\b(uttara|dhanmondi|gulshan|banani|mohammadpur|motijheel|jatrabari|badda|khilgaon)\b|উত্তরা|ধানমন্ডি|গুলশান|বনানী|মোহাম্মদপুর|মতিঝিল|যাত্রাবাড়ী/i, dist: "Dhaka", thana: "" }
];

/* Shared Store State */
let storeData = structuredClone(DEFAULT_STORE);
let hasCachedStore = !!window.__CM_HAS_CACHE__;
let hasCloudLoaded = false;
let _lastManifestKey = '';
let cart = JSON.parse(localStorage.getItem('chitro_cart_v8') || '[]');
let wishlist = JSON.parse(localStorage.getItem('chitro_wish_v8') || '[]');
let currentUser = loadPersistentUser();
let myOrders = [], myOrderFilter = 'ALL', activeCategory = 'ALL';
let activeOrderProd = null, activeOrderSize = '', activeOrderQty = 1, directDeliveryArea = '', cartDeliveryArea = '';
let directPayMethod = 'COD', cartPayMethod = 'COD', activeDetailsSize = '', directCoupon = null, cartCoupon = null;
let currentSlide = 0, slideTimer = null, chatPollTimer = null, pendingResetPhone = '', otpLockTimer = null;
let pendingAfterAuth = null, pendingGoogleUser = null, authShowcaseIdx = 0, authShowcaseTimer = null;
let cmLivePollTimer = null;

/* Common Utilities */
function toArr(v, fallback = []) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') return Object.values(v);
    return fallback;
}
function esc(s) { return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function formatPrice(n) { return Number(n || 0).toLocaleString('en-IN'); }
function getSettings() { return Object.assign({}, DEFAULT_STORE.settings, storeData.settings || {}); }
function getWaLink() { const s = getSettings(), wc = (s.whatsapp || "01767068529").replace(/[^0-9]/g, ''); return `https://wa.me/${wc.startsWith('88') ? wc : '88' + wc}`; }
function getProductImages(p) { return (Array.isArray(p.images) && p.images.length) ? p.images : (p.image ? [p.image] : []); }
function extractSizes(p) {
    if (p.sizes && p.sizes.trim()) return [...new Set(p.sizes.split(',').map(s => s.trim()).filter(Boolean))];
    const m = (p.spec || '').match(/Size\s*[:\-]\s*([SMLX0-9,\s]+?)(?=\s+[SMLX]{1,3}\s*[:\-]|\n|$)/i);
    return (m && m[1]) ? [...new Set(m[1].split(',').map(s => s.trim()).filter(s => s && s.length <= 6))] : [];
}
function getShortHighlight(p) { if (p.shortSpec && p.shortSpec.trim()) return p.shortSpec.trim(); const t = (p.spec || '').trim(); if (!t) return p.category || 'Premium'; return t.length <= 35 ? t : t.slice(0, 33) + '...'; }
function formatDetailsHtml(raw) {
    if (!raw || !raw.trim()) return 'প্রিমিয়াম কোয়ালিটি পণ্য।';
    const safe = esc(raw.trim());
    if (safe.includes('\n')) return safe.split('\n').map(l => l.trim()).filter(Boolean).map(l => `<div>• ${l}</div>`).join('');
    return safe.replace(/\s+(Gsm\s*[-:])/gi, '<br>• <strong>$1</strong>').replace(/\s+([A-Za-z]+\s+Size\s*[:\-])/gi, '<br><br>📌 <strong>$1</strong>').replace(/\s+(Size\s*[:\-])/gi, '<br>📌 <strong>$1</strong>').replace(/\s+((?:XXS|XS|S|M|L|XL|XXL|3XL)\s*[:\-])/g, '<br>&nbsp;&nbsp;▸ <strong>$1</strong>').replace(/^(<br>)+/, '');
}
function calcCouponDiscount(sub, cp) { return !cp ? 0 : (cp.type === 'pct' ? Math.round((sub * Number(cp.value)) / 100) : Math.min(sub, Number(cp.value))); }
function findCoupon(code) { return (storeData.coupons || []).find(c => c.code.toUpperCase() === code.trim().toUpperCase()); }

/* Dynamic App Logo & Manifest */
function buildLogoPngDataUrl(brandName, themeColor, size = 192) {
    const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d'), r = size * 0.22;
    const gr = ctx.createLinearGradient(0, 0, size, size);
    gr.addColorStop(0, '#1fd161'); gr.addColorStop(1, themeColor || '#065f46');
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(size - r, 0); ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r); ctx.quadraticCurveTo(size, size, size - r, size); ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r); ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.closePath();
    ctx.fillStyle = gr; ctx.fill();
    ctx.beginPath(); ctx.arc(size * 0.5, size * 0.33, size * 0.16, Math.PI, 0);
    ctx.lineWidth = size * 0.075; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.24, size * 0.36); ctx.lineTo(size * 0.76, size * 0.36);
    ctx.lineTo(size * 0.82, size * 0.82); ctx.quadraticCurveTo(size * 0.83, size * 0.87, size * 0.76, size * 0.87);
    ctx.lineTo(size * 0.24, size * 0.87); ctx.quadraticCurveTo(size * 0.17, size * 0.87, size * 0.18, size * 0.82);
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = themeColor || '#087a31'; ctx.font = `900 ${Math.round(size * 0.22)}px Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CM', size * 0.5, size * 0.64);
    ctx.beginPath(); ctx.arc(size * 0.77, size * 0.23, size * 0.085, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.lineWidth = size * 0.024; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    return cv.toDataURL('image/png');
}
function generateShortcutManifest(brandName, themeColor) {
    const key = `${brandName || 'CHITRO MART BD'}|${themeColor || '#0ea646'}`;
    if (_lastManifestKey === key) return;
    _lastManifestKey = key;
    try {
        const png192 = buildLogoPngDataUrl(brandName, themeColor, 192);
        const png512 = buildLogoPngDataUrl(brandName, themeColor, 512);
        const manifest = {
            name: brandName || 'CHITRO MART BD', short_name: (brandName || 'CHITRO MART').slice(0, 14),
            start_url: './', scope: './', display: 'standalone', background_color: '#ffffff', theme_color: themeColor || '#0ea646',
            icons: [{ src: png192, sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: png512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }]
        };
        if ($('pwaManifest')) $('pwaManifest').href = URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' }));
    } catch (e) {}
}
function downloadFaviconPng() {
    try {
        const url = buildLogoPngDataUrl(getSettings().brand, getSettings().themeColor, 192);
        const a = document.createElement('a'); a.href = url; a.download = 'favicon.png';
        document.body.appendChild(a); a.click(); a.remove();
        showToast('favicon.png ডাউনলোড হয়েছে! এটি GitHub-এর মেইন ফোল্ডারে আপলোড করুন।');
    } catch (e) {}
}

/* Persistent User Cookie + LocalStorage */
function setUserCookie(u) { try { document.cookie = "cm_user_v8=" + encodeURIComponent(JSON.stringify(u)) + "; max-age=2592000; path=/; SameSite=Lax"; } catch (e) {} }
function clearUserCookie() { try { document.cookie = "cm_user_v8=; max-age=0; path=/"; } catch (e) {} }
function loadPersistentUser() {
    try {
        const ls = localStorage.getItem('chitro_user_v8');
        if (ls) { const u = JSON.parse(ls); if (u && u.phone) { setUserCookie(u); return u; } }
        const m = document.cookie.match(/(?:^|;\s*)cm_user_v8=([^;]+)/);
        if (m) { const u = JSON.parse(decodeURIComponent(m[1])); if (u && u.phone) { localStorage.setItem('chitro_user_v8', JSON.stringify(u)); return u; } }
    } catch (e) {}
    return null;
}
function savePersistentUser(u, remember = true) {
    currentUser = u;
    localStorage.setItem('chitro_user_v8', JSON.stringify(u));
    if (remember) setUserCookie(u); else clearUserCookie();
    if (u && u.phone && typeof scheduleCloudSync === 'function') scheduleCloudSync();
}

/* Modals, Drawers & Toast */
function openModal(id) { closeAllOverlays(); $('overlay').classList.add('active'); $(id).classList.add('active'); }
function openDrawer(id) { closeAllOverlays(); $('overlay').classList.add('active'); $(id).classList.add('active'); }
function closeAllOverlays() {
    clearInterval(chatPollTimer);
    clearInterval(cmLivePollTimer);
    $('overlay').classList.remove('active');
    document.querySelectorAll('.modal,.drawer').forEach(e => e.classList.remove('active'));
}
function showToast(m) { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
