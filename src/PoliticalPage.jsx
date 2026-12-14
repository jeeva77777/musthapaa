import React, { useEffect, useState, useRef } from "react";
import ConstituencyMap from "./ConstituencyMap.jsx";
import MlaOfficeSection from "./MlaOfficeSection.jsx";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Inbox,
  Instagram,
  KeyRound,
  Landmark,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Pause,
  Phone,
  Play,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Square,
  Sun,
  Trash2,
  UploadCloud,
  User,
  Video,
  Volume2,
  X,
  Youtube
} from "lucide-react";
import "./political.css";

const PETITION_DEPARTMENTS = [
  { key: "General Administration", ta: "பொது நிர்வாகம் (General Administration)", en: "General Administration" },
  { key: "Revenue & Land Administration", ta: "வருவாய் & நில நிர்வாகம் (Revenue & Land)", en: "Revenue & Land Administration" },
  { key: "Highways & Public Works (PWD)", ta: "நெடுஞ்சாலை & பொதுப்பணி (Highways & PWD)", en: "Highways & Public Works (PWD)" },
  { key: "TANGEDCO / Electricity Board", ta: "மின்வாரியம் (TANGEDCO / Electricity Board)", en: "TANGEDCO / Electricity Board" },
  { key: "Municipal & Rural Sanitation", ta: "நகராட்சி & ஊரக சுகாதாரம் (Sanitation & Water)", en: "Municipal & Rural Sanitation" },
  { key: "Police & Law Enforcement", ta: "காவல்துறை & சட்டம் ஒழுங்கு (Police & Law)", en: "Police & Law Enforcement" },
  { key: "Social Welfare & Women Rights", ta: "சமூக நலம் & மகளிர் உரிமை (Social Welfare)", en: "Social Welfare & Women Rights" },
  { key: "Education & Youth Welfare", ta: "கல்வி & இளைஞர் நலம் (Education & Youth)", en: "Education & Youth Welfare" },
  { key: "Others", ta: "மற்றவை (Others)", en: "Others" }
];

const WAVE_BARS = [12, 18, 28, 14, 22, 32, 18, 24, 38, 20, 26, 16, 30, 22, 14, 28, 36, 18, 24, 30, 16, 22, 28, 14];

const rawStories = [
  {
    id: "dec-2026-kuwait-woman-rescue",
    date: "01 DEC 2026",
    dateTamil: "01 டிசம்பர் 2026",
    category: "HUMANITARIAN ACTION · KUWAIT RESCUE",
    categoryTamil: "மனிதாபிமான நடவடிக்கை · குவைத் மீட்பு",
    title: "Woman Stranded in Kuwait Safely Brought Back Home Following Urgent Intervention by Madurai Central MLA V.M.S. Mustafa",
    tamil: "குவைத்தில் சிக்கித் தவித்த பெண்ணை மீட்டுத் தாயகம் அழைத்து வர நடவடிக்கை – மதுரை மத்திய தொகுதி MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா முயற்சி வெற்றி!",
    summary: "Sakila Begum from Tirupattur, who had travelled to Kuwait for employment, found herself stranded under unexpected circumstances. Upon learning of her plight, Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa immediately contacted the Indian Embassy in Kuwait and urged swift diplomatic intervention. Following his sustained follow-up, safe travel arrangements were completed and Sakila Begum arrived safely at Chennai Airport at 1:55 AM on 01.12.2026.",
    summaryTamil: "திருப்பத்தூரைச் சேர்ந்த சகிலா பேகம் என்ற பெண்மணி வேலைக்காக குவைத் நாட்டிற்குச் சென்ற நிலையில், அங்கு எதிர்பாராத சூழ்நிலையில் சிக்கித் தவித்து வந்தார். இதனை அறிந்த மதுரை மத்திய சட்டமன்றத் தொகுதி உறுப்பினர் திரு. மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள், சகிலாவை மீட்டுத் தாயகம் அழைத்து வருவதற்காக குவைத்தில் உள்ள இந்தியத் தூதரகத்தைத் தொடர்புகொண்டு உரிய நடவடிக்கை எடுக்கக் கோரிக்கை விடுத்தார். இதன் தொடர்ச்சியாக, சகிலா அவர்கள் பத்திரமாக இந்தியா திரும்புவதற்கான ஏற்பாடுகள் செய்யப்பட்டு, 01.12.2026 நள்ளிரவு 1:55 AM மணியளவில் விமானம் மூலம் சென்னை வந்தடைந்தார்.",
    image: "/moment-01-kuwait.jpg",
    photos: ["/moment-01-kuwait.jpg"],
    alt: "Safe return of Tirupattur woman from Kuwait following Madurai Central MLA V.M.S. Mustafa's intervention",
    altTamil: "குவைத்தில் சிக்கித் தவித்த பெண்ணை மீட்ட MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "EMBASSY RESCUE · CHENNAI ARRIVAL",
    captionTamil: "மனிதாபிமான மீட்பு · சென்னை வருகை"
  },
  {
    id: "dec-2026-periyar-bus-stand-inspection",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    category: "FIELD INSPECTION · MADURAI CENTRAL",
    categoryTamil: "கள ஆய்வு · மதுரை மத்தியம்",
    title: "MLA V.M.S. Mustafa Inspects Periyar Bus Stand Facilities, Reviewing New Restroom & Purified Drinking Water Works",
    tamil: "மதுரை மத்திய தொகுதி பெரியார் பேருந்து நிலையத்தில் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா ஆய்வு: புதிய கழிப்பறை & சுத்திகரிக்கப்பட்ட குடிநீர் வசதிகள் பார்வை!",
    summary: "Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa conducted an on-site inspection at Periyar Bus Stand in Madurai Central constituency, reviewing the newly constructed public restroom facilities, purified drinking water units, and passenger amenities to ensure clean and timely public service.",
    summaryTamil: "மதுரை மத்திய தொகுதிக்குட்பட்ட பெரியார் பேருந்து நிலையத்தில் சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள் நேரில் ஆய்வு மேற்கொண்டு, புதிதாக கட்டப்பட்டு வரும் பொதுக் கழிப்பறை வசதி, சுத்திகரிக்கப்பட்ட குடிநீர் வசதி உள்ளிட்ட பயணிகள் அடிப்படை வசதிகளைப் பார்வையிட்டு தரமான முறையில் விரைந்து முடிக்க அறிவுறுத்தினார்.",
    image: "/moment-02-periyar.jpg",
    photos: ["/moment-02-periyar.jpg"],
    alt: "MLA V.M.S. Mustafa inspecting new restroom and purified drinking water facilities at Periyar Bus Stand, Madurai",
    altTamil: "பெரியார் பேருந்து நிலையத்தில் கழிப்பறை மற்றும் குடிநீர் வசதிகளை ஆய்வு செய்யும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "PERIYAR BUS STAND · FIELD INSPECTION",
    captionTamil: "பெரியார் பேருந்து நிலையம் · கள ஆய்வு"
  },
  {
    id: "dec-2026-temple-kudamuzhukku-inspection",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    category: "TEMPLE PRECINCTS & ROADS · MADURAI CENTRAL",
    categoryTamil: "திருக்கோயில் சுற்று வட்டார ஆய்வு · மதுரை மத்தியம்",
    title: "Ahead of Thai Kudamuzhukku, MLA V.M.S. Mustafa Inspects Immaiyilum Nanmai Tharuvar Temple Surroundings & Orders Immediate Road Repairs",
    tamil: "இம்மையிலும் நன்மை தருவார் திருக்கோயில் தை மாத குடமுழுக்கு: சுற்று வட்டாரப் பகுதிகளில் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா ஆய்வு — சாலைகளை உடனடியாகச் சீரமைக்க உத்தரவு!",
    summary: "With the Kudamuzhukku festival scheduled in the Tamil month of Thai at the historic Immaiyilum Nanmai Tharuvar Temple in Madurai Central constituency, MLA Madhar Badhurudeen alias V.M.S. Mustafa inspected the surrounding streets and temple precincts, instructing officials to carry out road repairs immediately for devotees and residents.",
    summaryTamil: "மதுரை மத்திய தொகுதிக்குட்பட்ட அருள்மிகு இம்மையிலும் நன்மை தருவார் திருக்கோயிலில் தை மாதம் குடமுழுக்கு நடைபெற உள்ள நிலையில், கோயிலின் சுற்று வட்டாரப் பகுதிகளில் சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள் நேரில் ஆய்வு மேற்கொண்டார். பக்தர்கள் மற்றும் பொதுமக்களின் நலன் கருதி கோயிலைச் சுற்றியுள்ள சாலைகளை உடனடியாகச் சீரமைக்க அதிகாரிகளுக்கு உத்தரவிட்டார்.",
    image: "/moment-03-temple.jpg",
    photos: ["/moment-03-temple.jpg"],
    alt: "MLA V.M.S. Mustafa inspecting roads around Immaiyilum Nanmai Tharuvar Temple ahead of Kudamuzhukku",
    altTamil: "இம்மையிலும் நன்மை தருவார் திருக்கோயில் சுற்று வட்டார சாலைகளை ஆய்வு செய்யும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "TEMPLE ROADS · IMMEDIATE ACTION",
    captionTamil: "திருக்கோயில் சாலைகள் · உடனடி நடவடிக்கை"
  },
  {
    id: "nov-2026-childrens-day-celebration",
    date: "14 NOV 2026",
    dateTamil: "14 நவம்பர் 2026",
    category: "CHILDREN’S DAY · MADURAI CENTRAL",
    categoryTamil: "குழந்தைகள் தினம் · மதுரை மத்தியம்",
    title: "Heartwarming Moments with Children: MLA V.M.S. Mustafa Extends Warm Children’s Day Wishes",
    tamil: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள்! — அனைத்து குழந்தைகளுக்கும் இனிய குழந்தைகள் தின நல்வாழ்த்துகள்!",
    summary: "Celebrating Children’s Day with young children and students in Madurai Central, MLA Madhar Badhurudeen alias V.M.S. Mustafa shared joyful moments, distributed smiles, and extended warm Children’s Day wishes to all children—our nation’s bright future.",
    summaryTamil: "மதுரை மத்திய தொகுதியில் மழலைச் செல்வங்களுடன் மகிழ்ச்சியான தருணங்களைப் பகிர்ந்துகொண்ட சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள், அனைத்து குழந்தைகளுக்கும் இனிய குழந்தைகள் தின நல்வாழ்த்துகளைத் தெரிவித்தார்.",
    image: "/moment-04-childrens-day.jpg",
    photos: ["/moment-04-childrens-day.jpg"],
    alt: "Heartwarming Children's Day celebration moments with MLA V.M.S. Mustafa in Madurai Central",
    altTamil: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள் — குழந்தைகள் தின வாழ்த்துகள்",
    caption: "CHILDREN’S DAY · JOYFUL MOMENTS",
    captionTamil: "குழந்தைகள் தினம் · மகிழ்ச்சித் தருணங்கள்"
  },
  {
    id: "dec-2026-samuthaya-valaikappu",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    category: "WOMEN & FAMILY WELFARE · MADURAI CENTRAL",
    categoryTamil: "மகளிர் & குடும்ப நலன் · மதுரை மத்தியம்",
    title: "Samuthaya Valaikappu Ceremony in Madurai Central: Hon’ble MLA V.M.S. Mustafa Honours Expectant Mothers & Families",
    tamil: "சமுதாய வளைகாப்பு நிகழ்ச்சி – மதுரை மத்திய தொகுதி: மாண்புமிகு MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா பங்கேற்பு!",
    summary: "With the gracious blessings of TVK President and Hon’ble Chief Minister Thiru. C. Joseph Vijay and the guidance of Party General Secretary and Hon’ble Minister Thiru. N. Anand, Madurai Central MLA and District Secretary Hon’ble Thiru. Madhar Badhurudeen alias V.M.S. Mustafa graced the Samuthaya Valaikappu (community baby shower) ceremony held in Madurai Central, celebrating motherhood and wishing expectant mothers and their newborns lifelong health and happiness.",
    summaryTamil: "கழகத் தலைவர், மாண்புமிகு முதல்வர் திரு. C. ஜோசப் விஜய் அவர்களின் நல்லாசியுடனும், கழகப் பொதுச் செயலாளர், மாண்புமிகு அமைச்சர் அண்ணன் திரு. N. ஆனந்த் அவர்களின் நல்வழிகாட்டுதலுடனும், மதுரை மத்திய தொகுதியில் நடைபெற்ற சமுதாய வளைகாப்பு நிகழ்ச்சியில், மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினரும் மாவட்டச் செயலாளருமான மாண்புமிகு திரு. மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள் கலந்துகொண்டு நிகழ்ச்சியைச் சிறப்பித்தார். தாய்மையின் மகத்துவத்தைப் போற்றி, தாய்மார்களின் மகிழ்ச்சியிலும் குடும்பங்களின் நலனிலும் பங்கேற்று, தாய்மார்களும் அவர்களின் குழந்தைகளும் நலமுடன் வாழ மனமார்ந்த வாழ்த்துகளைத் தெரிவித்தார்.",
    image: "/moment-05-valaikappu.jpg",
    photos: ["/moment-05-valaikappu.jpg"],
    alt: "MLA V.M.S. Mustafa gracing Samuthaya Valaikappu ceremony in Madurai Central",
    altTamil: "மதுரை மத்திய தொகுதி சமுதாய வளைகாப்பு நிகழ்ச்சியில் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "SAMUTHAYA VALAIKAPPU · MADURAI CENTRAL",
    captionTamil: "சமுதாய வளைகாப்பு · மதுரை மத்தியம்"
  },
  {
    id: "nov-2026-mecca-prayer-cm-vijay",
    date: "NOV 2026",
    dateTamil: "நவம்பர் 2026",
    category: "MECCA PILGRIMAGE · GOOD GOVERNANCE",
    categoryTamil: "புனித மெக்கா பயணம் · நல்லாட்சிப் பிரார்த்தனை",
    title: "During Holy Mecca Pilgrimage, Madurai Central MLA V.M.S. Mustafa Prays for Tamil Nadu CM’s Well-Being & Good Governance",
    tamil: "புனித நகரமான மெக்காவில் தமிழ்நாடு முதலமைச்சரின் நலனுக்காகவும், சிறப்பான ஆட்சிக்காகவும் பிரார்த்தனை செய்த மதுரை மத்திய தொகுதி MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா! 🤲✨",
    summary: "During his sacred pilgrimage to the holy city of Mecca, Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa offered special prayers for the health and well-being of the Hon’ble Chief Minister of Tamil Nadu and for continued people-centric, harmonious, and prosperous governance across the state.",
    summaryTamil: "புனித நகரமான மெக்காவில் புனிதப் பயணம் மேற்கொண்ட மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள், தமிழ்நாடு முதலமைச்சரின் நலனுக்காகவும் மக்களுக்கான சிறப்பான நல்லாட்சிக்காகவும் மனமுருகிப் பிரார்த்தனை செய்தார். 🤲✨",
    image: "/moment-06-mecca.jpg",
    photos: ["/moment-06-mecca.jpg"],
    alt: "Madurai Central MLA V.M.S. Mustafa offering prayers in Mecca for Tamil Nadu CM and good governance",
    altTamil: "புனித மெக்காவில் தமிழ்நாடு முதலமைச்சர் நலனுக்காகப் பிரார்த்தனை செய்யும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "MECCA PILGRIMAGE · PRAYER FOR TAMIL NADU",
    captionTamil: "புனித மெக்கா · நல்லாட்சிப் பிரார்த்தனை"
  },
  {
    id: "dec-2026-secretariat-anand-greeting",
    date: "MAY 2026",
    dateTamil: "மே 2026",
    category: "SECRETARIAT · CHENNAI",
    categoryTamil: "தலைமைச் செயலகம் · சென்னை",
    title: "Madurai Central MLA V.M.S. Mustafa Meets Hon’ble Minister N. Anand at the Secretariat & Extends Greetings",
    tamil: "தலைமைச் செயலகத்தில் மாண்புமிகு அமைச்சர் திரு. என். ஆனந்த் அவர்களை நேரில் சந்தித்து வாழ்த்துத் தெரிவித்த மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா!",
    summary: "At the Tamil Nadu Secretariat in Chennai, Madurai Central Member of the Legislative Assembly Madhar Badhurudeen alias V.M.S. Mustafa met Hon’ble Minister Thiru. N. Anand in person, presented a commemorative National Emblem memento, and extended warm greetings on behalf of the people of Madurai Central.",
    summaryTamil: "சென்னை தலைமைச் செயலகத்தில் மாண்புமிகு அமைச்சர் திரு. என். ஆனந்த் அவர்களை மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் திரு. மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள் நேரில் சந்தித்து நினைவுப் பரிசு வழங்கி வாழ்த்துத் தெரிவித்தார்.",
    image: "/moment-07-secretariat-anand.jpg",
    photos: ["/moment-07-secretariat-anand.jpg"],
    alt: "MLA V.M.S. Mustafa meeting Hon'ble Minister N. Anand at the Secretariat in Chennai",
    altTamil: "தலைமைச் செயலகத்தில் மாண்புமிகு அமைச்சர் என். ஆனந்த் அவர்களை நேரில் சந்திக்கும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "SECRETARIAT · COURTESY MEETING",
    captionTamil: "தலைமைச் செயலகம் · மரியாதை நிமித்த சந்திப்பு"
  },
  {
    id: "oct-2026-education-stipend-ellis-nagar",
    date: "11 OCT 2026",
    dateTamil: "11 அக்டோபர் 2026",
    category: "EDUCATION SUPPORT · ELLIS NAGAR",
    categoryTamil: "கல்வி ஊக்கத் தொகை · எல்லீஸ் நகர்",
    title: "Education Stipend Distributed to Class 10 & 12 Economically Underprivileged Students in Madurai Central",
    tamil: "மதுரை மத்திய தொகுதி 10, 12-ஆம் வகுப்பு மாணவர்களுக்குக் கல்வி ஊக்கத் தொகை வழங்கிய MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா!",
    summary: "Under the leadership of Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa, an education stipend distribution event was organized in Ellis Nagar by Area Head Aadhavan Raja and Ward Secretary Ellis Prabhu to support economically underprivileged Class 10 and Class 12 students across Madurai Central.",
    summaryTamil: "மதுரை மத்திய தொகுதியில் 10 மற்றும் 12-ஆம் வகுப்பு படிக்கும் பொருளாதார ரீதியாக நலிவடைந்த மாணவர்களுக்கு, MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா தலைமையில் எல்லீஸ் நகர் பகுதி தலைமை ஆதவன் ராஜா, வட்டச் செயலாளர் எல்லீஸ் பிரபு சார்பில் கல்வி ஊக்கத் தொகை வழங்கும் நிகழ்ச்சி நடைபெற்றது.",
    image: "/moment-08-education-stipend.jpg",
    photos: ["/moment-08-education-stipend.jpg"],
    alt: "MLA V.M.S. Mustafa distributing education stipend to Class 10 and 12 students in Ellis Nagar, Madurai Central",
    altTamil: "மதுரை மத்திய தொகுதியில் 10, 12-ஆம் வகுப்பு மாணவர்களுக்கு கல்வி ஊக்கத் தொகை வழங்கும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    caption: "EDUCATION STIPEND · ELLIS NAGAR",
    captionTamil: "கல்வி ஊக்கத் தொகை · எல்லீஸ் நகர்"
  }
];

// Preserve exact upload sequence (first uploaded -> next -> next)
const stories = rawStories;

const rawOfficialVideos = [
  {
    id: "vid-kuwait-rescue-dec-2026",
    title: "Kuwait Rescue Mission: Sakila Begum Returns Safely Home Through MLA V.M.S. Mustafa’s Swift Intervention",
    tamil: "குவைத்தில் சிக்கித் தவித்த பெண்ணை மீட்டுத் தாயகம் அழைத்து வந்த MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா முயற்சி வெற்றி!",
    category: "HUMANITARIAN RESCUE · INDIAN EMBASSY",
    categoryTamil: "மனிதாபிமான மீட்பு · இந்தியத் தூதரகம்",
    date: "01 DEC 2026",
    dateTamil: "01 டிசம்பர் 2026",
    videoUrl: "/kuwait-rescue-mustafa.mp4",
    description: "Sakila Begum of Tirupattur safely arrived at Chennai Airport at 1:55 AM on 01.12.2026 after Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa coordinated urgently with the Indian Embassy in Kuwait.",
    descriptionTamil: "திருப்பத்தூரைச் சேர்ந்த சகிலா பேகம் குவைத்தில் சிக்கித் தவித்த நிலையில், MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்கள் இந்தியத் தூதரகத்துடன் தொடர்புகொண்டு எடுத்த நடவடிக்கையால் 01.12.2026 நள்ளிரவு 1:55 AM-க்கு பத்திரமாகச் சென்னை வந்தடைந்தார்."
  },
  {
    id: "vid-periyar-bus-stand-dec-2026",
    title: "Periyar Bus Stand Field Inspection: Reviewing New Restroom & Purified Drinking Water Works",
    tamil: "பெரியார் பேருந்து நிலையம் கள ஆய்வு: புதிய கழிப்பறை & சுத்திகரிக்கப்பட்ட குடிநீர் வசதி பார்வை — MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா",
    category: "FIELD INSPECTION · PERIYAR BUS STAND",
    categoryTamil: "கள ஆய்வு · பெரியார் பேருந்து நிலையம்",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    videoUrl: "/periyar-bus-stand-inspection.mp4",
    description: "Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa inspected newly constructed public toilet facilities and purified drinking water infrastructure at Periyar Bus Stand, Madurai.",
    descriptionTamil: "மதுரை மத்திய தொகுதி பெரியார் பேருந்து நிலையத்தில் புதிதாக கட்டப்பட்டு வரும் கழிப்பறை வசதி, சுத்திகரிக்கப்பட்ட குடிநீர் வசதி உள்ளிட்டவைகளை MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா நேரில் பார்வையிட்டார்."
  },
  {
    id: "vid-temple-kudamuzhukku-dec-2026",
    title: "Immaiyilum Nanmai Tharuvar Temple Inspection: Road Repair Orders Ahead of Thai Kudamuzhukku",
    tamil: "இம்மையிலும் நன்மை தருவார் திருக்கோயில் குடமுழுக்கு முன்னேற்பாடு: சாலைகளை உடனடியாகச் சீரமைக்க MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா உத்தரவு",
    category: "TEMPLE SURROUNDINGS · ROAD WORKS",
    categoryTamil: "திருக்கோயில் ஆய்வு · சாலை சீரமைப்பு",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    videoUrl: "/temple-kudamuzhukku-inspection.mp4",
    description: "MLA Madhar Badhurudeen alias V.M.S. Mustafa inspected the surrounding roads of Immaiyilum Nanmai Tharuvar Temple in Madurai Central ahead of the Thai Kudamuzhukku festival and directed officials to repair roads immediately.",
    descriptionTamil: "இம்மையிலும் நன்மை தருவார் திருக்கோயிலில் தை மாதம் குடமுழுக்கு நடைபெற உள்ள நிலையில், கோயிலின் சுற்று வட்டாரப் பகுதிகளில் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா ஆய்வு செய்து சாலைகளை உடனடியாகச் சீரமைக்க அதிகாரிகளுக்கு உத்தரவிட்டார்."
  },
  {
    id: "vid-childrens-day-nov-2026",
    title: "Heartwarming Moments with Children: Happy Children’s Day Wishes from MLA V.M.S. Mustafa",
    tamil: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள்! — அனைத்து குழந்தைகளுக்கும் இனிய குழந்தைகள் தின நல்வாழ்த்துகள்!",
    category: "CHILDREN’S DAY · COMMUNITY",
    categoryTamil: "குழந்தைகள் தினம் · சமூக நிகழ்வு",
    date: "14 NOV 2026",
    dateTamil: "14 நவம்பர் 2026",
    videoUrl: "/childrens-day-moments.mp4",
    description: "Joyful Children’s Day celebration moments shared with children by Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa.",
    descriptionTamil: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள்! அனைத்து குழந்தைகளுக்கும் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்களின் இனிய குழந்தைகள் தின நல்வாழ்த்துகள்!"
  },
  {
    id: "vid-samuthaya-valaikappu-dec-2026",
    title: "Samuthaya Valaikappu Ceremony – Madurai Central: Celebrating Motherhood & Family Well-Being",
    tamil: "சமுதாய வளைகாப்பு நிகழ்ச்சி – மதுரை மத்திய தொகுதி: MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா சிறப்பு பங்கேற்பு",
    category: "WOMEN & FAMILY WELFARE · TVK",
    categoryTamil: "மகளிர் & குடும்ப நலன் · TVK",
    date: "14 DEC 2026",
    dateTamil: "14 டிசம்பர் 2026",
    videoUrl: "/samuthaya-valaikappu-madurai.mp4",
    description: "With the blessings of Hon’ble CM Thiru. C. Joseph Vijay and guidance of Hon’ble Minister Thiru. N. Anand, Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa graced the Samuthaya Valaikappu ceremony and wished expectant mothers and babies good health.",
    descriptionTamil: "மாண்புமிகு முதல்வர் திரு. C. ஜோசப் விஜய் அவர்களின் நல்லாசியுடனும் அமைச்சர் திரு. N. ஆனந்த் அவர்களின் வழிகாட்டுதலுடனும், மதுரை மத்திய தொகுதி சமுதாய வளைகாப்பு நிகழ்ச்சியில் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா பங்கேற்று தாய்மார்கள் மற்றும் குழந்தைகள் நலமுடன் வாழ வாழ்த்தினார்."
  },
  {
    id: "vid-mecca-prayer-nov-2026",
    title: "Holy Mecca Pilgrimage: Prayers for Tamil Nadu CM’s Well-Being & Prosperous Governance",
    tamil: "புனித நகரமான மெக்காவில் தமிழ்நாடு முதலமைச்சரின் நலனுக்காகவும் சிறப்பான ஆட்சிக்காகவும் பிரார்த்தனை — MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா 🤲✨",
    category: "MECCA PILGRIMAGE · PRAYER",
    categoryTamil: "புனித மெக்கா பயணம் · பிரார்த்தனை",
    date: "NOV 2026",
    dateTamil: "நவம்பர் 2026",
    videoUrl: "/mecca-prayer-mustafa.mp4",
    description: "In the holy city of Mecca, Madurai Central MLA Madhar Badhurudeen alias V.M.S. Mustafa prayed for the health of the Chief Minister of Tamil Nadu and for people-centric governance.",
    descriptionTamil: "புனித நகரமான மெக்காவில் தமிழ்நாடு முதலமைச்சரின் நலனுக்காகவும், சிறப்பான ஆட்சிக்காகவும் மதுரை மத்திய தொகுதி MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா பிரார்த்தனை செய்தார். 🤲✨"
  }
];

// Preserve exact upload sequence (first uploaded -> next -> next)
const officialVideos = rawOfficialVideos;

const gallery = [
  {
    id: "moment-01",
    date: "01 DEC 2026",
    dateTa: "01 டிசம்பர் 2026",
    tag: "HUMANITARIAN RESCUE",
    tagTa: "மனிதாபிமான மீட்பு",
    image: "/moment-01-kuwait.jpg",
    title: "Kuwait Rescue Success: Tirupattur Woman Safely Returns to Chennai at 1:55 AM via Embassy Coordination",
    titleTa: "குவைத்தில் சிக்கித் தவித்த திருப்பத்தூர் சகிலா பேகம் பத்திரமாக மீட்பு — 01.12.2026 சென்னை வருகை",
    description: "Sakila Begum of Tirupattur safely returned to Chennai Airport at 1:55 AM on 01.12.2026 after urgent Indian Embassy coordination by MLA V.M.S. Mustafa.",
    descriptionTamil: "குவைத்தில் சிக்கித் தவித்த திருப்பத்தூரைச் சேர்ந்த சகிலா பேகம் MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்களின் இந்தியத் தூதரக ஒருங்கிணைப்பால் 01.12.2026 நள்ளிரவு 1:55 AM-க்கு சென்னை வந்தடைந்தார்."
  },
  {
    id: "moment-02",
    date: "14 DEC 2026",
    dateTa: "14 டிசம்பர் 2026",
    tag: "FIELD INSPECTION",
    tagTa: "கள ஆய்வு",
    image: "/moment-02-periyar.jpg",
    title: "Periyar Bus Stand Inspection: New Restroom & Purified Drinking Water Facilities Reviewed",
    titleTa: "பெரியார் பேருந்து நிலையம் ஆய்வு — புதிய கழிப்பறை & சுத்திகரிக்கப்பட்ட குடிநீர் வசதிகள் பார்வை",
    description: "On-site review of newly built restroom facilities and purified drinking water units at Periyar Bus Stand in Madurai Central.",
    descriptionTamil: "மதுரை மத்திய தொகுதி பெரியார் பேருந்து நிலையத்தில் புதிதாக கட்டப்பட்டு வரும் கழிப்பறை & சுத்திகரிக்கப்பட்ட குடிநீர் வசதிகளை நேரில் ஆய்வு செய்த தருணம்."
  },
  {
    id: "moment-03",
    date: "14 DEC 2026",
    dateTa: "14 டிசம்பர் 2026",
    tag: "CIVIC & TEMPLE WORKS",
    tagTa: "கோயில் & சாலைப் பணி",
    image: "/moment-03-temple.jpg",
    title: "Immaiyilum Nanmai Tharuvar Temple Inspection: Immediate Road Repair Orders Ahead of Thai Kudamuzhukku",
    titleTa: "இம்மையிலும் நன்மை தருவார் திருக்கோயில் குடமுழுக்கு ஆய்வு — சாலைகளைச் சீரமைக்க உடனடி உத்தரவு",
    description: "Inspection of temple precinct roads and immediate repair directions ahead of the Thai Kudamuzhukku festival.",
    descriptionTamil: "தை மாதம் குடமுழுக்கு நடைபெற உள்ள இம்மையிலும் நன்மை தருவார் திருக்கோயில் சுற்று வட்டாரச் சாலைகளை உடனடியாகச் சீரமைக்க அதிகாரிகளுக்கு உத்தரவிட்ட தருணம்."
  },
  {
    id: "moment-04",
    date: "14 NOV 2026",
    dateTa: "14 நவம்பர் 2026",
    tag: "CHILDREN’S DAY",
    tagTa: "குழந்தைகள் தினம்",
    image: "/moment-04-childrens-day.jpg",
    title: "Heartwarming Moments with Children — Happy Children’s Day Wishes Across Madurai Central",
    titleTa: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள் — இனிய குழந்தைகள் தின நல்வாழ்த்துகள்!",
    description: "Joyful Children’s Day celebrations and heartfelt wishes shared with young students and families in Madurai Central.",
    descriptionTamil: "மழலைகளின் மகிழ்ச்சியில் மனம் நிறைந்த தருணங்கள் — அனைத்து குழந்தைகளுக்கும் இனிய குழந்தைகள் தின நல்வாழ்த்துகள்!"
  },
  {
    id: "moment-valaikappu",
    date: "14 DEC 2026",
    dateTa: "14 டிசம்பர் 2026",
    tag: "FAMILY WELFARE",
    tagTa: "மகளிர் & குடும்ப நலன்",
    image: "/moment-05-valaikappu.jpg",
    title: "Samuthaya Valaikappu Ceremony in Madurai Central — Honouring Motherhood & Wishing Families Well",
    titleTa: "மதுரை மத்திய தொகுதி சமுதாய வளைகாப்பு நிகழ்ச்சி — தாய்மார்கள் & குழந்தைகள் நலமுடன் வாழ வாழ்த்து!",
    description: "With blessings of Hon’ble CM Thiru. C. Joseph Vijay and guidance of Hon’ble Minister Thiru. N. Anand, celebrating motherhood in Madurai Central.",
    descriptionTamil: "மாண்புமிகு முதல்வர் திரு. C. ஜோசப் விஜய் அவர்களின் நல்லாசியுடன் அமைச்சர் திரு. N. ஆனந்த் வழிகாட்டுதலில் நடைபெற்ற சமுதாய வளைகாப்பு நிகழ்ச்சி."
  },
  {
    id: "moment-secretariat-anand",
    date: "MAY 2026",
    dateTa: "மே 2026",
    tag: "SECRETARIAT VISIT",
    tagTa: "தலைமைச் செயலகம்",
    image: "/moment-07-secretariat-anand.jpg",
    title: "Greeting Hon’ble Minister Thiru. N. Anand in Person at the Tamil Nadu Secretariat, Chennai",
    titleTa: "தலைமைச் செயலகத்தில் மாண்புமிகு அமைச்சர் என். ஆனந்த் அவர்களை நேரில் சந்தித்து வாழ்த்துத் தெரிவித்த தருணம்!",
    description: "MLA Madhar Badhurudeen alias V.M.S. Mustafa met Hon’ble Minister Thiru. N. Anand at the Secretariat and extended warm greetings.",
    descriptionTamil: "தலைமைச் செயலகத்தில் மாண்புமிகு அமைச்சர் என். ஆனந்த் அவர்களை நேரில் சந்தித்து வாழ்த்துத் தெரிவித்த மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா."
  },
  {
    id: "moment-education-stipend",
    date: "11 OCT 2026",
    dateTa: "11 அக்டோபர் 2026",
    tag: "EDUCATION STIPEND",
    tagTa: "கல்வி ஊக்கத் தொகை",
    image: "/moment-08-education-stipend.jpg",
    title: "Education Stipend Distributed to Class 10 & 12 Students in Ellis Nagar, Madurai Central",
    titleTa: "மதுரை மத்திய தொகுதி 10, 12-ஆம் வகுப்பு மாணவர்களுக்குக் கல்வி ஊக்கத் தொகை வழங்கும் நிகழ்ச்சி!",
    description: "Under MLA V.M.S. Mustafa’s leadership, education financial support was distributed to Class 10 & 12 students in Ellis Nagar.",
    descriptionTamil: "மதுரை மத்திய தொகுதியில் 10, 12-ஆம் வகுப்பு படிக்கும் நலிவடைந்த மாணவர்களுக்கு MLA மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா தலைமையில் ஊக்கத் தொகை வழங்கப்பட்டது."
  }
];

export default function PoliticalPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [language, setLanguage] = useState("EN");
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [portalIntent, setPortalIntent] = useState(null);
  const [portalStage, setPortalStage] = useState("petition");
  const [petitionerName, setPetitionerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [issue, setIssue] = useState("");
  const [department, setDepartment] = useState("General Administration");
  const [otherDepartmentText, setOtherDepartmentText] = useState("");
  const [details, setDetails] = useState("");
  const [constituency, setConstituency] = useState("Madurai Central");
  const [petitionRef, setPetitionRef] = useState("");
  const [petitionResult, setPetitionResult] = useState(null);
  const [verificationToken, setVerificationToken] = useState(null);
  const [userPetitions, setUserPetitions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);
  const [activeNews, setActiveNews] = useState(null);
  const [selectedNewsPhoto, setSelectedNewsPhoto] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const [voiceNote, setVoiceNote] = useState(null);

  // WhatsApp Voice Note Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingError, setRecordingError] = useState("");
  const [voiceIsPlaying, setVoiceIsPlaying] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(1);
  const [voiceCurrentTime, setVoiceCurrentTime] = useState(0);
  const [voiceTotalDuration, setVoiceTotalDuration] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const recordingSecondsRef = useRef(0);
  const mediaStreamRef = useRef(null);
  const voiceAudioRef = useRef(null);

  // MLA Constituency Office Admin State
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return sessionStorage.getItem("vms_admin_token") || "";
    } catch {
      return "";
    }
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    try {
      return !!sessionStorage.getItem("vms_admin_token");
    } catch {
      return false;
    }
  });
  const [adminUsernameInput, setAdminUsernameInput] = useState("admin");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminSuccess, setAdminSuccess] = useState("");
  const [adminPetitions, setAdminPetitions] = useState([]);
  const [adminStats, setAdminStats] = useState({ total: 0, received: 0, underReview: 0, inProgress: 0, resolved: 0, rejected: 0 });
  const [adminSearch, setAdminSearch] = useState("");
  const [adminStatusFilter, setAdminStatusFilter] = useState("ALL");
  const [adminSelectedPetition, setAdminSelectedPetition] = useState(null);
  const [adminNewStatus, setAdminNewStatus] = useState("Received");
  const [adminNotesInput, setAdminNotesInput] = useState("");
  const [adminUpdatingStatus, setAdminUpdatingStatus] = useState(false);
  const [adminAttachmentLoading, setAdminAttachmentLoading] = useState(false);
  const [adminAttachmentData, setAdminAttachmentData] = useState(null);
  const [adminHistoryLoading, setAdminHistoryLoading] = useState(false);
  const [adminPetitionHistory, setAdminPetitionHistory] = useState([]);
  const tamil = language === "தமிழ்";
  const credentials = tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா" : "V.M.S. Mustafa (Madhar Badhurudeen)";

  const copy = tamil ? {
    nav: ["முகப்பு", "அறிமுகம்", "தொகுதிப் பணிகள்", "செய்திகள்", "காணொளிகள்", "தருணங்கள்", "எனது மனுக்கள்", "தொடர்பு"],
    brandSubtitle: "பொதுச் சேவை · மதுரை மத்தியம்", homeLabel: "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா முகப்பு", navigationLabel: "முதன்மை வழிசெலுத்தல்", languageLabel: "மொழியைத் தேர்ந்தெடுக்கவும்", login: "உள்நுழைவு", getInTouch: "தொடர்புகொள்ள",
    government: "தமிழ்நாடு சட்டமன்றம்", heroTop: "மக்களின் குரல்.", heroBottom: "மக்களுக்கான சேவை.", ministerRole: "சட்டமன்ற உறுப்பினர் · மதுரை மத்திய தொகுதி", constituencyRole: "மாவட்டச் செயலாளர் · மதுரை மத்திய மாவட்டம் (TVK)", heroIntro: "மக்கள் நலன், வெளிப்படையான நிர்வாகம் மற்றும் மதுரை மத்திய தொகுதியின் அடிப்படை வளர்ச்சிக்கான அர்ப்பணிப்பு.", submit: "மனு அளிக்க", track: "மனுவின் நிலை", meet: "முஸ்தபாவை அறிய", values: "மக்களின் குரல் · மக்கள் சேவை · தமிழ்நாடு", scroll: "மேலும் காண கீழே செல்லவும்", scrollAbout: "அறிமுகப் பகுதிக்குச் செல்லவும்",
    roleGovernment: "தமிழ்நாடு சட்டமன்றம்", minister: "மதுரை மத்திய தொகுதி உறுப்பினர்", legislature: "சட்டமன்றத் தொகுதி", constituency: "17-வது சட்டமன்றம் · 63,414 வாக்குகள்", party: "தமிழக வெற்றிக் கழகம்", jointSecretary: "மதுரை மத்திய மாவட்டச் செயலாளர்",
    aboutIndex: "01 / அறிமுகம்", imageAlt: "பொதுமக்களைச் சந்திக்கும் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா", peopleFirst: "மக்கள்\nமுதலில்", imageNote: "கேட்டு, சேவை செய்து, ஒன்றாக முன்னேறுவதற்கான அர்ப்பணிப்பு.", aboutEyebrow: "பொதுச் சேவையில் ஒரு பயணம்", aboutTop: "மக்களை மையமாகக் கொண்ட", aboutBottom: "தலைமை.", aboutLead: "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா, மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினராகவும் தமிழக வெற்றிக் கழகத்தின் மதுரை மத்திய மாவட்டச் செயலாளராகவும் மக்களுக்கான பொதுச் சேவையில் ஈடுபட்டு வருகிறார்.", aboutBody: "தூய பொதுவாழ்க்கை மற்றும் மக்கள் நலன் சார்ந்த அணுகுமுறையுடன், தத்தனேரி, அசோக் நகர், ஆரப்பாளையம், சிம்மக்கல், எஸ்.எஸ். காலனி மற்றும் எல்லீஸ் நகர் உள்ளிட்ட அனைத்து வார்டுகளிலும் அடிப்படை வசதிகளை வலுப்படுத்தி, பொதுமக்களின் தேவைகளை உடனுக்குடன் நிறைவேற்றுவதில் கவனம் செலுத்துகிறார்.",
    workEyebrow: "தொகுதி வளர்ச்சிப் பணிகள்", workTop: "அடிப்படை வசதிகள்.", workBottom: "வளர்ச்சியை நோக்கி.", workIntro: "மதுரை மத்திய தொகுதியின் அனைத்து வார்டுகளிலும் குடிநீர், சாலை, சுகாதாரம் மற்றும் நலத்திட்டங்களை விரைந்து செயல்படுத்துதல்.", energy: "மக்கள் நலன் & அடிப்படை வசதிகள்", energyText: "பெரியார் பேருந்து நிலைய சுத்திகரிக்கப்பட்ட குடிநீர் & கழிப்பறை வசதிகள், தத்தனேரி, அசோக் நகர், ஆரப்பாளையம் பகுதிகளில் நலத்திட்டங்கள், சமுதாய வளைகாப்பு மற்றும் அவசர மனிதாபிமான உதவிகளை விரைந்து வழங்குதல்.", energyCaption: "மக்களைத் தேடி மக்கள் சேவை", law: "நகர்ப்புற உள்கட்டமைப்பு & வர்த்தகம்", lawText: "இம்மையிலும் நன்மை தருவார் திருக்கோயில் சுற்று வட்டாரச் சாலைகள், சிம்மக்கல், மாசி வீதிகள், எஸ்.எஸ். காலனி, எல்லீஸ் நகர் மற்றும் மெஹபூப்பாளையம் பகுதிகளில் சாலை, வடிகால் & குடிமக்கள் வசதிகளை வலுப்படுத்துதல்.", lawCaption: "தூய்மை · பாதுகாப்பு · வளர்ச்சி", quote: "ஒவ்வொரு குடும்பத்தின் தேவையையும் உடனுக்குடன் தீர்ப்பதே உண்மையான மக்கள் சேவை.", quoteCaption: "மக்களை மையமாகக் கொண்ட தொகுதி நிர்வாகம்",
    newsEyebrow: "தொகுதியிலிருந்து", newsTitle: "செய்திகள் மற்றும்", newsBottom: "புதுப்பிப்புகள்.", publicUpdate: "பொதுச் செய்தி",
    videosEyebrow: "அதிகாரப்பூர்வ காணொளிகள்", videosTitle: "காணொளி", videosBottom: "பதிவுகள்.", videosBadge: "Instagram Reels & உரைகள்", watchVideo: "Instagram-ல் காண்க", watchOnYoutube: "YouTube-ல் காண", directHd: "நேரடி HD", closeVideo: "வீடியோவை மூடவும்",
    galleryEyebrow: "சமூகத்துடன்", galleryTitle: "சேவையின்", galleryBottom: "தருணங்கள்.",
    connectEyebrow: "தொடர்பில் இருங்கள்", connectTop: "பொதுச் சேவை", connectBottom: "ஒரு உரையாடலில் தொடங்குகிறது.", connectText: "மதுரை மத்திய தொகுதி வளர்ச்சிப் பணிகள், நலத்திட்டங்கள் மற்றும் நிகழ்வுகள் குறித்த உடனடிப் புதுப்பிப்புகளைப் பெறுங்கள்.", socialNames: ["பேஸ்புக்", "இன்ஸ்டாகிராம்", "எக்ஸ் / ட்விட்டர்"], footerRole: "மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் · தமிழக வெற்றிக் கழகம்", backToTop: "மேலே செல்லவும்",
    closePortal: "குடிமக்கள் சேவைப் பலகையை மூடவும்", portalKicker: "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா தொகுதி அலுவலகம்",
    verifyTitle: "அடையாளத்தை உறுதிப்படுத்தவும்", verifyText: "குடிமக்கள் சேவையைப் பயன்படுத்த உங்கள் மின்னஞ்சலை உள்ளிடவும்.", mobileLabel: "கைபேசி எண்",
    emailLabel: "மின்னஞ்சல் முகவரி", emailPlaceholder: "பெயர்@gmail.com",
    sendOtp: "மின்னஞ்சல் OTP பெறுக", gmailSmtpNote: "உங்கள் மின்னஞ்சல் முகவரிக்கு 6 இலக்க சரிபார்ப்புக் குறியீடு (Gmail SMTP) அனுப்பப்படும்.",
    otpTitle: "சரிபார்ப்புக் குறியீட்டை உள்ளிடவும்", otpText: "இந்த மின்னஞ்சல் முகவரிக்கு அனுப்பிய 6 இலக்கக் குறியீட்டை உள்ளிடவும்: ", otpLabel: "ஒருமுறை குறியீடு (OTP)",
    verifyContinue: "உறுதிப்படுத்தி தொடரவும்",
    petitionTitle: "மனு அளிக்க", petitionText: "உங்கள் கோரிக்கையை மதுரை மத்திய தொகுதி அலுவலகத்திற்கு நேரடியாகச் சமர்ப்பிக்கவும்.",
    petitionerName: "மனுதாரர் பெயர்", namePlaceholder: "உங்கள் முழுப் பெயர்", departmentLabel: "தொடர்புடைய அரசுத் துறை",
    subject: "தலைப்பு", subjectPlaceholder: "எந்த உதவி தேவை?", details: "விவரங்கள்", detailsPlaceholder: "பிரச்சினையையும் இருப்பிடத்தையும் விரிவாக விவரிக்கவும்",
    submitPetition: "மனுவைச் சமர்ப்பிக்கவும்",
    trackTitle: "மனுவின் நிலையை அறியவும்", trackText: "சமர்ப்பித்த மனுவின் குறிப்பு எண்ணையும் பதிவுசெய்த மின்னஞ்சலையும் உள்ளிடவும்.",
    reference: "குறிப்பு எண்", checkStatus: "நிலையைச் சரிபார்க்கவும்", petitionReceived: "மனு பெறப்பட்டது",
    databaseRecorded: "மனு அதிகாரப்பூர்வமாகப் பதிவு செய்யப்பட்டது",
    thankYou: "தொடர்புகொண்டதற்கு நன்றி.", localReference: "உங்கள் மனு குறிப்பு எண்:", trackThis: "இந்த மனுவின் நிலையைக் காண்க",
    petitionStatus: "மனுவின் நிலை", requestReceived: "மனு விவரங்கள்", noRecord: "மனு பதிவு காணப்படவில்லை",
    noRecordText: "குறிப்பு எண்ணும் பதிவுசெய்த மின்னஞ்சல் முகவரியும் சரியாக உள்ளனவா எனச் சரிபார்க்கவும்.",
    tryAnother: "வேறு மனுவைச் சரிபார்க்கவும்", citizenPortal: "குடிமக்கள் சேவை மையம்", chooseAction: "தொடர விரும்பும் செயலைத் தேர்ந்தெடுக்கவும்.",
    sendingOtp: "OTP அனுப்பப்படுகிறது...", verifying: "சரிபார்க்கப்படுகிறது...", submitting: "சமர்ப்பிக்கப்படுகிறது...",
    resendIn: "மீண்டும் OTP பெற ", resendOtp: "மீண்டும் OTP பெறுக", changeEmail: "மின்னஞ்சலை மாற்ற", changeMobile: "எண்ணை மாற்ற",
    verifyAndSubmit: "OTP சரிபார்த்து மனுவைச் சமர்ப்பிக்கவும்",
    verifyAndTrack: "OTP சரிபார்த்து நிலையைக் காண்க",
    sendOtpToTrack: "பாதுகாப்பு OTP பெறுக",
    copyRef: "நகலெடு", copied: "நகலெடுக்கப்பட்டது!",
    petitionSaved: "உங்கள் மனு வெற்றிகரமாகப் பதிவு செய்யப்பட்டு தொகுதி அலுவலகத்திற்கு அனுப்பப்பட்டுள்ளது.",
    petitionTimeline: "மனு நடவடிக்கை வரலாறு", submittedOn: "சமர்ப்பிக்கப்பட்ட தேதி",
    securityVerificationNote: "பாதுகாப்புக் காரணங்களுக்காக பதிவுசெய்த மின்னஞ்சல் முகவரிக்கு OTP அனுப்பப்படும்.",
    loginTitle: "குடிமக்கள் உள்நுழைவு", loginText: "உங்கள் மின்னஞ்சலை உள்ளிட்டு சரிபார்ப்புக் குறியீடு பெற்று உள்நுழையவும்.",
    sendLoginOtp: "உள்நுழைவு OTP பெறுக", verifyAndLogin: "சரிபார்த்து உள்நுழையவும்",
    myPetitionsTitle: "பதிவுசெய்யப்பட்ட மனுக்கள்", noPetitionsYet: "இந்த மின்னஞ்சலில் இதுவரை மனுக்கள் பதிவு செய்யப்படவில்லை.",
    newPetition: "புதிய மனு அளிக்க", signOut: "வெளியேறு", verifiedCitizen: "சரிபார்க்கப்பட்ட பயனர்",
    attachDocument: "ஆவணங்கள் / புகைப்படங்கள் / வீடியோக்களை இணைக்கவும் (விருப்பத்தேர்வு)",
    uploadClickText: "கோப்பு, புகைப்படம் அல்லது வீடியோவைத் தேர்ந்தெடுக்க கிளிக் செய்யவும்",
    uploadFormats: "PDF, JPG, PNG, DOCX, MP4, MOV, WEBM (அதிகபட்சம் 25MB)",
    attachedBadge: "இணைக்கப்பட்ட கோப்பு:",
    removeAttachment: "நீக்கு",
    viewAttachment: "இணைப்பைப் பதிவிறக்கவும்",
    playVideo: "வீடியோவை இயக்கவும்",
    hasAttachmentTag: "ஆவணம் / வீடியோ இணைக்கப்பட்டுள்ளது",
    fileTooLarge: "கோப்பின் அளவு 25MB-க்கு குறைவாக இருக்க வேண்டும்.",
    invalidFileType: "PDF, படங்கள் (JPG, PNG), ஆடியோ அல்லது வீடியோ (MP4, MOV, WEBM) கோப்புகளை மட்டுமே பதிவேற்ற முடியும்.",
    voiceRecordLabel: "வாட்ஸ்அப் பாணியில் குரல் மனு பதிவு (Voice Note)",
    voiceRecordHint: "எழுத சிரமமாக உள்ளதா? மைக்ரோஃபோன் மூலம் உங்கள் கோரிக்கையை நேரடியாகப் பேசி மனுவாக அனுப்பலாம்.",
    voiceStartRecord: "குரல் பதிவு செய்ய கிளிக் செய்யவும் (Tap to Record)",
    voiceRecording: "குரல் பதிவாகிறது...",
    voiceCancel: "ரத்து செய்",
    voiceDone: "முடிக்க & சேமிக்க",
    voicePlaybackSpeed: "வேகம்",
    voiceReRecord: "அழித்து மீண்டும் பதிவு செய்க",
    voiceNoteAttached: "குரல் மனு இணைக்கப்பட்டது (WhatsApp Audio)",
    voicePlayNote: "குரல் மனுவை இயக்கவும்",
    voiceMaxLimit: "அதிகபட்ச பதிவு நேரம்: 5 நிமிடங்கள்"
  } : {
    nav: ["Home", "About", "Constituency Works", "News", "Videos", "Moments", "My Petitions", "Connect"],
    brandSubtitle: "PUBLIC SERVICE · MADURAI CENTRAL", homeLabel: "V.M.S. Mustafa home", navigationLabel: "Main navigation", languageLabel: "Choose language", login: "Login", getInTouch: "Get in touch",
    government: "TAMIL NADU LEGISLATIVE ASSEMBLY", heroTop: "People’s Voice.", heroBottom: "People’s Service.", ministerRole: "Member of the Legislative Assembly · Madurai Central", constituencyRole: "District Secretary · Madurai Central District TVK", heroIntro: "Committed to grassroots welfare, transparent governance, and civic progress across Madurai Central.", submit: "Submit Petition", track: "Track Petition", meet: "Meet V.M.S. Mustafa", values: "PEOPLE’S VOICE · PEOPLE’S SERVICE · TAMIL NADU", scroll: "SCROLL TO DISCOVER", scrollAbout: "Scroll to about",
    roleGovernment: "TAMIL NADU LEGISLATIVE ASSEMBLY", minister: "Member for Madurai Central", legislature: "LEGISLATIVE ASSEMBLY", constituency: "17th Assembly · 63,414 Votes", party: "TAMILAGA VETTRI KAZHAGAM", jointSecretary: "District Secretary, Madurai Central",
    aboutIndex: "01 / ABOUT", imageAlt: "V.M.S. Mustafa meeting with residents of Madurai Central", peopleFirst: "PEOPLE\nFIRST", imageNote: "A commitment to listen, serve and move forward together.", aboutEyebrow: "A life in public service", aboutTop: "Leadership that", aboutBottom: "keeps people at the centre.", aboutLead: "V.M.S. Mustafa (Madhar Badhurudeen), Member of the Legislative Assembly for Madurai Central and District Secretary for Madurai Central District TVK, is dedicated to accessible, people-first public service.", aboutBody: "Through his public responsibilities and spotless public record, he focuses on strengthening civic infrastructure, delivering welfare support, and resolving everyday grievances across Thathaneri, Ashok Nagar, Arappalayam, Simmakkal, SS Colony, and Ellis Nagar—keeping the voice and well-being of every resident at the centre of governance.",
    workEyebrow: "Constituency focus", workTop: "Serving people.", workBottom: "Strengthening wards.", workIntro: "Building cleaner neighborhoods, reliable civic amenities, and responsive constituent services across all wards of Madurai Central.", energy: "Welfare & Civic Amenities", energyText: "Delivering purified drinking water and restroom upgrades at Periyar Bus Stand, community family welfare initiatives, urgent overseas humanitarian rescues, and civic support across Thathaneri, Ashok Nagar, and Arappalayam.", energyCaption: "REACHABLE · RESPONSIVE · FAIR", law: "Urban Renewal & Commerce", lawText: "Upgrading temple precinct roads, stormwater drainage, and public infrastructure across Immaiyilum Nanmai Tharuvar Temple surroundings, Simmakkal, Masi Streets, SS Colony, Ellis Nagar, and Mehaboopalayam.", lawCaption: "INFRASTRUCTURE · SAFETY · GROWTH", quote: "Public service is measured by how swiftly we reach every doorstep in need.", quoteCaption: "A PEOPLE-FIRST APPROACH TO GOVERNANCE",
    newsEyebrow: "From the constituency", newsTitle: "News &", newsBottom: "updates.", publicUpdate: "PUBLIC UPDATE",
    videosEyebrow: "Official Media", videosTitle: "Video", videosBottom: "dispatches.", videosBadge: "Official Reels & Addresses", watchVideo: "Watch on Instagram", watchOnYoutube: "Watch on YouTube", directHd: "Direct HD", closeVideo: "Close Video",
    galleryEyebrow: "In the community", galleryTitle: "Moments of", galleryBottom: "service.",
    connectEyebrow: "Stay connected", connectTop: "Public service", connectBottom: "starts with a conversation.", connectText: "Follow V.M.S. Mustafa for updates on constituency works, welfare drives, and Assembly initiatives in Madurai Central.", socialNames: ["Facebook", "Instagram", "X / Twitter"], footerRole: "MLA, MADURAI CENTRAL · TAMILAGA VETTRI KAZHAGAM", backToTop: "BACK TO TOP",
    closePortal: "Close citizen portal", portalKicker: "OFFICE OF V.M.S. MUSTAFA, MLA",
    verifyTitle: "Verify identity", verifyText: "Enter your email address to access the citizen portal.", mobileLabel: "Mobile number",
    emailLabel: "Email address", emailPlaceholder: "yourname@gmail.com",
    sendOtp: "Send Email OTP", gmailSmtpNote: "A 6-digit verification code will be sent to your email address via Gmail SMTP.",
    otpTitle: "Enter verification code", otpText: "Enter the 6-digit code sent to ", otpLabel: "One-time code (OTP)",
    verifyContinue: "Verify and continue",
    petitionTitle: "Submit a petition", petitionText: "Share an issue directly with the Madurai Central constituency office.",
    petitionerName: "Petitioner name", namePlaceholder: "Enter your full name", departmentLabel: "Relevant Government Department",
    subject: "Subject", subjectPlaceholder: "What do you need help with?", details: "Details", detailsPlaceholder: "Describe the issue and location in detail",
    submitPetition: "Submit petition",
    trackTitle: "Track a petition", trackText: "Enter your petition reference number and registered email address.",
    reference: "Reference number", checkStatus: "Check status", petitionReceived: "PETITION RECEIVED",
    databaseRecorded: "PETITION RECORDED IN DATABASE",
    thankYou: "Thank you for reaching out.", localReference: "Your petition reference is", trackThis: "Track this petition",
    petitionStatus: "PETITION STATUS", requestReceived: "Petition Details", noRecord: "No petition found",
    noRecordText: "Check the reference number and registered email address, or verify if the petition was submitted.",
    tryAnother: "Try another reference", citizenPortal: "Citizen Portal", chooseAction: "Choose what you would like to do.",
    sendingOtp: "Sending OTP...", verifying: "Verifying...", submitting: "Submitting...",
    resendIn: "Resend OTP in ", resendOtp: "Resend OTP", changeEmail: "Change email", changeMobile: "Change email",
    verifyAndSubmit: "Verify & Submit Petition",
    verifyAndTrack: "Verify & View Status",
    sendOtpToTrack: "Send OTP to Track",
    copyRef: "Copy", copied: "Copied!",
    petitionSaved: "Your petition has been recorded in Supabase (mustafa_database) and forwarded to the constituency office.",
    petitionTimeline: "Status Update Timeline", submittedOn: "Submitted on",
    securityVerificationNote: "For security, a 6-digit OTP will be sent to the registered email address via Gmail SMTP before tracking details are displayed.",
    loginTitle: "Citizen Portal Login", loginText: "Enter your email address to sign in with a secure Gmail SMTP one-time verification code.",
    sendLoginOtp: "Send Login OTP", verifyAndLogin: "Verify & Enter Portal",
    myPetitionsTitle: "My Registered Petitions", noPetitionsYet: "No petitions recorded under this email address yet.",
    newPetition: "Submit New Petition", signOut: "Sign out", verifiedCitizen: "Verified Citizen",
    attachDocument: "Attach Document / Photo / Video (Optional)",
    uploadClickText: "Click or drag & drop to upload supporting document, photo, or video",
    uploadFormats: "PDF, JPG, PNG, DOCX, MP4, MOV, WEBM (Max 25MB)",
    attachedBadge: "Attached file:",
    removeAttachment: "Remove",
    viewAttachment: "Download Attachment",
    playVideo: "Play Video",
    hasAttachmentTag: "Document / Video Attached",
    fileTooLarge: "File size exceeds 25MB limit. Please choose a smaller file.",
    invalidFileType: "Only PDF, images (JPG, PNG, WEBP), audio or videos (MP4, MOV, WEBM) are allowed.",
    voiceRecordLabel: "WhatsApp Voice Grievance (Voice Note)",
    voiceRecordHint: "Difficulty typing? Speak your grievance directly using your microphone.",
    voiceStartRecord: "Tap to Record Voice Note",
    voiceRecording: "Recording in progress...",
    voiceCancel: "Cancel",
    voiceDone: "Stop & Save",
    voicePlaybackSpeed: "Speed",
    voiceReRecord: "Delete & Re-record",
    voiceNoteAttached: "Voice Note Attached (WhatsApp Audio)",
    voicePlayNote: "Play Voice Note",
    voiceMaxLimit: "Maximum recording duration: 5 minutes"
  };

  const nav = copy.nav
    .map((label, index) => [label, ["#home", "#about", "#portfolio", "#news", officialVideos.length > 0 ? "#videos" : null, gallery.length > 0 ? "#gallery" : null, null, "#connect"][index]])
    .filter(([, href]) => href);

  const mainSocialCards = [
    {
      platform: "Facebook",
      handle: "V.M.S. Mustafa MLA",
      url: "https://www.facebook.com/p/Vms-Mustafa-Mla-61574903256002/",
      icon: (
        <svg viewBox="0 0 48 48" width="46" height="46" fill="none">
          <circle cx="24" cy="24" r="24" fill="#1877F2" />
          <path d="M28.5 24.5H24.5V36H19.5V24.5H16.5V20.5H19.5V17.8C19.5 14.8 21.3 13 24.2 13H28.5V17H26C24.7 17 24.5 17.6 24.5 18.5V20.5H28.5L28.5 24.5Z" fill="white" />
        </svg>
      )
    },
    {
      platform: "Instagram",
      handle: "vms_mustafa_mla",
      url: "https://www.instagram.com/vms_mustafa_mla/",
      icon: (
        <svg viewBox="0 0 48 48" width="46" height="46" fill="none">
          <defs>
            <linearGradient id="igCardGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFDC80" />
              <stop offset="25%" stopColor="#F77737" />
              <stop offset="50%" stopColor="#F56040" />
              <stop offset="75%" stopColor="#FD1D1D" />
              <stop offset="100%" stopColor="#833AB4" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="14" fill="url(#igCardGrad)" />
          <rect x="11" y="11" width="26" height="26" rx="7" stroke="white" strokeWidth="2.8" />
          <circle cx="24" cy="24" r="6.5" stroke="white" strokeWidth="2.8" />
          <circle cx="31" cy="17" r="2.2" fill="white" />
        </svg>
      )
    },
    {
      platform: tamil ? "அதிகாரப்பூர்வ மின்னஞ்சல்" : "Official Email",
      handle: "mlamaduraicentral@tn.gov.in",
      url: "mailto:mlamaduraicentral@tn.gov.in",
      icon: (
        <svg viewBox="0 0 48 48" width="46" height="46" fill="none">
          <rect width="48" height="48" rx="14" fill="#631618" />
          <rect x="10" y="14" width="28" height="20" rx="3" stroke="#eec84b" strokeWidth="2.5" />
          <path d="M11 16L24 26L37 16" stroke="#eec84b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    }
  ];

  useEffect(() => {
    document.documentElement.lang = tamil ? "ta" : "en";
    document.title = tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா | மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர்" : "V.M.S. Mustafa | MLA, Madurai Central";
    document.querySelector('meta[name="description"]')?.setAttribute("content", tamil
      ? "மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்களின் அதிகாரப்பூர்வ இணையதளம்."
      : "Official website of V.M.S. Mustafa (Madhar Badhurudeen), Member of the Legislative Assembly (MLA) for Madurai Central, Tamilaga Vettri Kazhagam (TVK).");
  }, [tamil]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const openPortal = (intent) => {
    setPortalIntent(intent);
    if (intent === "submit") {
      setPortalStage("petition");
    } else if (intent === "track") {
      setPortalStage("track");
    } else {
      setPortalStage(verificationToken ? "dashboard" : "login");
    }
    setOtp("");
    setPetitionResult(null);
    setAttachedFile(null);
    setVoiceNote(null);
    setLoading(false);
    setErrorMessage("");
    setSuccessMessage("");
    setCooldown(0);
    setCopied(false);
    setMenuOpen(false);
    setIsRecording(false);
    setRecordingSeconds(0);
    setRecordingError("");
    setVoiceIsPlaying(false);
    setVoiceCurrentTime(0);
    setVoiceTotalDuration(0);
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const closePortal = () => {
    setPortalIntent(null);
    if (isRecording) {
      cancelVoiceRecording();
    }
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }
    setVoiceIsPlaying(false);
  };

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const isScrolledPast = currentY > 36;
          setScrolled((prev) => (prev !== isScrolledPast ? isScrolledPast : prev));
          setShowBackToTop(currentY > 380);

          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          if (maxScroll > 0) {
            const pct = Math.min(100, Math.max(0, (currentY / maxScroll) * 100));
            setScrollProgress(pct);
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // High-Performance Hardware-Accelerated Scroll-Trigger Reveal (Aadhav Flow)
    const headings = Array.from(document.querySelectorAll(
      ".about-copy, .section-heading, .videos-heading, .gallery-heading, .connect-header, .mla-office-details, .constituency-map-header"
    ));
    const cardGrids = Array.from(document.querySelectorAll(
      ".mandate-strip, .portfolio-grid, .news-grid, .videos-grid, .gallery-grid, .social-cards-grid, .education-items, .map-toolbar, .map-workspace-grid, .ward-stats-strip"
    ));

    headings.forEach((hdg) => hdg.classList.add("aadhav-heading-reveal"));

    const itemElements = [];
    cardGrids.forEach((grid) => {
      Array.from(grid.children).forEach((child, idx) => {
        child.classList.add("aadhav-item-reveal");
        child.style.setProperty("--aadhav-stagger", (idx % 4).toString());
        itemElements.push(child);
      });
    });

    const aboutImg = document.querySelector(".about-image-column");
    if (aboutImg) {
      aboutImg.classList.add("aadhav-item-reveal");
      aboutImg.style.setProperty("--aadhav-stagger", "0");
      itemElements.push(aboutImg);
    }

    const watermarks = Array.from(document.querySelectorAll(".section-watermark-bg"));
    watermarks.forEach((wm) => wm.classList.add("aadhav-watermark-reveal"));

    const allTargets = [...headings, ...itemElements, ...watermarks];

    const revealVisibleTargets = () => {
      const windowH = window.innerHeight || document.documentElement.clientHeight;
      allTargets.forEach((target) => {
        if (target.classList.contains("is-inview")) return;
        const rect = target.getBoundingClientRect();
        if (rect.top < windowH * 1.15 && rect.bottom > -120) {
          target.classList.add("is-inview");
        }
      });
    };

    // Immediately activate elements near or in viewport
    revealVisibleTargets();
    const safetyTimer = setTimeout(() => {
      allTargets.forEach((el) => el.classList.add("is-inview"));
    }, 900);

    window.addEventListener("scroll", revealVisibleTargets, { passive: true });
    window.addEventListener("resize", revealVisibleTargets, { passive: true });

    if (!("IntersectionObserver" in window)) {
      allTargets.forEach((el) => el.classList.add("is-inview"));
      return () => {
        clearTimeout(safetyTimer);
        window.removeEventListener("scroll", revealVisibleTargets);
        window.removeEventListener("resize", revealVisibleTargets);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: "150px 0px 150px 0px"
      }
    );

    allTargets.forEach((target) => {
      if (!target.classList.contains("is-inview")) {
        observer.observe(target);
      }
    });

    return () => {
      clearTimeout(safetyTimer);
      window.removeEventListener("scroll", revealVisibleTargets);
      window.removeEventListener("resize", revealVisibleTargets);
      observer.disconnect();
    };
  }, [language]);

  useEffect(() => {
    if (!portalIntent && !activePhoto && !activeNews && !activeVideo) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (activeVideo) setActiveVideo(null);
        else if (activeNews) setActiveNews(null);
        else if (activePhoto) setActivePhoto(null);
        else closePortal();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [portalIntent, activePhoto, activeNews, activeVideo]);

  // Auto-fetch petitions when admin is in dashboard
  useEffect(() => {
    if (portalStage === "admin-dashboard" && isAdminLoggedIn && adminToken && adminPetitions.length === 0) {
      fetchAdminPetitions(adminToken);
    }
  }, [portalStage, isAdminLoggedIn, adminToken]);

  const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((e || "").trim());
  const isValidIndianMobile = (p) => /^[6-9]\d{9}$/.test((p || "").replace(/\D/g, ""));
  const sanitizeRefNo = (raw) => {
    if (!raw) return "";
    const upper = raw.trim().toUpperCase();
    const match = upper.match(/(?:VMS|CTR)-\d{4}-\d{6}/);
    return match ? match[0] : upper;
  };
  const isAudioAttachment = (filename, mimeType) => {
    if (mimeType && mimeType.startsWith("audio/")) return true;
    if (filename && (filename.toLowerCase().includes("voice_petition") || filename.toLowerCase().includes("voice_note"))) return true;
    if (!filename) return false;
    return /\.(ogg|mp3|wav|m4a|aac|opus|flac)$/i.test(filename) || (/\.webm$/i.test(filename) && mimeType && mimeType.startsWith("audio/"));
  };

  const isVideoAttachment = (filename, mimeType) => {
    if (mimeType && mimeType.startsWith("video/")) return true;
    if (mimeType && mimeType.startsWith("audio/")) return false;
    if (filename && (filename.toLowerCase().includes("voice_petition") || filename.toLowerCase().includes("voice_note"))) return false;
    if (!filename) return false;
    return /\.(mp4|mov|3gp|avi|mkv|m4v)$/i.test(filename) || (/\.webm$/i.test(filename) && (!mimeType || mimeType.startsWith("video/")));
  };

  const formatAudioTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startVoiceRecording = async () => {
    setRecordingError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordingError(
        tamil
          ? "உங்கள் உலாவியில் ஆடியோ பதிவு வசதி ஆதரிக்கப்படவில்லை."
          : "Audio recording is not supported in this browser."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      mediaStreamRef.current = stream;

      const mimeCandidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
        "audio/ogg"
      ];
      let selectedMime = "";
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported) {
        selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      }

      const recorder = selectedMime
        ? new MediaRecorder(stream, { mimeType: selectedMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || selectedMime || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: finalMime });

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }

        if (blob.size === 0) return;

        const ext = finalMime.includes("mp4") ? "m4a" : finalMime.includes("ogg") ? "ogg" : "webm";
        const timestamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const fileName = `Voice_Petition_${timestamp}.${ext}`;

        const reader = new FileReader();
        reader.onload = () => {
          setVoiceNote({
            name: fileName,
            type: finalMime,
            size: blob.size,
            data: reader.result,
            duration: recordingSecondsRef.current || 0
          });

          // Auto-fill subject & details if empty for smooth voice-only petition submission
          setIssue((prev) => (!prev || prev.trim().length < 3 ? (tamil ? "குடிமக்கள் குரல் மனு (Voice Note)" : "Citizen Voice Grievance") : prev));
          setDetails((prev) => (!prev || prev.trim().length < 10 ? (tamil ? "குரல் பதிவில் முழு கோரிக்கையும் பதிவு செய்யப்பட்டுள்ளது (WhatsApp Voice Note Attached)." : "Citizen grievance is recorded in the attached voice note.") : prev));
        };
        reader.readAsDataURL(blob);
      };

      recorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingSecondsRef.current = 0;

      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          const next = prev + 1;
          recordingSecondsRef.current = next;
          // 5 minute max safeguard (300 seconds)
          if (next >= 300) {
            stopVoiceRecording();
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      console.error("Mic access error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setRecordingError(
          tamil
            ? "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. பிரவுசர் அமைப்பில் மைக்கை அனுமதிக்கவும்."
            : "Microphone access denied. Please allow microphone permission in your browser."
        );
      } else {
        setRecordingError(
          tamil ? `மைக்ரோஃபோன் பிழை: ${err.message}` : `Microphone error: ${err.message}`
        );
      }
    }
  };

  const stopVoiceRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const cancelVoiceRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingSeconds(0);
    recordingSecondsRef.current = 0;
  };

  const toggleVoicePlayback = () => {
    if (!voiceAudioRef.current) return;
    if (voiceIsPlaying) {
      voiceAudioRef.current.pause();
      setVoiceIsPlaying(false);
    } else {
      voiceAudioRef.current
        .play()
        .then(() => setVoiceIsPlaying(true))
        .catch((err) => console.error("Playback error:", err));
    }
  };

  const handleVoiceSpeedToggle = () => {
    const speeds = [1, 1.5, 2];
    const nextIndex = (speeds.indexOf(voiceSpeed) + 1) % speeds.length;
    const nextSpeed = speeds[nextIndex];
    setVoiceSpeed(nextSpeed);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.playbackRate = nextSpeed;
    }
  };

  const handleRemoveVoiceNote = () => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }
    setVoiceIsPlaying(false);
    setVoiceCurrentTime(0);
    setVoiceTotalDuration(0);
    setVoiceNote(null);
  };

  // Helper for resilient JSON API requests with clear bilingual error messages
  const safeApiRequest = async (url, body) => {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch {
      throw new Error(
        tamil
          ? "சேவையகத்தை தொடர்பு கொள்ள முடியவில்லை. தயவுசெய்து சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."
          : "Unable to connect to the server. Please check that the server is running."
      );
    }

    let data = null;
    try {
      const text = await res.text();
      if (text && text.trim().length > 0) {
        data = JSON.parse(text);
      }
    } catch {
      data = null;
    }

    if (!res.ok) {
      const msg = data?.message || (res.status === 502 || res.status === 504 || res.status === 503
        ? (tamil ? "சர்வர் தற்காலிகமாக பதிலளிக்கவில்லை. மீண்டும் முயற்சிக்கவும்." : "Server is temporarily unavailable. Please try again.")
        : (tamil ? `சர்வர் பிழை (${res.status})` : `Server error (${res.status})`));
      throw new Error(msg);
    }

    if (!data) {
      throw new Error(
        tamil
          ? "சேவையகத்திலிருந்து செல்லுபடியான பதில் கிடைக்கவில்லை."
          : "Invalid or empty response received from server."
      );
    }

    if (!data.success) {
      throw new Error(data.message || (tamil ? "கோரிக்கை தோல்வியடைந்தது." : "Request failed."));
    }

    return data;
  };

  // ==========================================
  // MLA CONSTITUENCY OFFICE ADMIN HANDLERS
  // ==========================================
  const handleAdminLogin = async (event) => {
    if (event) event.preventDefault();
    setAdminError("");
    setAdminSuccess("");
    setErrorMessage("");
    setSuccessMessage("");
    setAdminLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminUsernameInput.trim(),
          password: adminPasswordInput.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || (tamil ? "தவறான பயனர் பெயர் அல்லது கடவுச்சொல்." : "Invalid admin username or password."));
      }

      try {
        sessionStorage.setItem("vms_admin_token", data.token);
      } catch {
        // ignore
      }
      setAdminToken(data.token);
      setIsAdminLoggedIn(true);
      setAdminPasswordInput("");
      setSuccessMessage(data.message || (tamil ? "நிர்வாக உள்நுழைவு வெற்றிகரமானது!" : "Admin logged in successfully!"));
      setPortalStage("admin-dashboard");
      fetchAdminPetitions(data.token);
    } catch (err) {
      setErrorMessage(err.message || (tamil ? "உள்நுழைவு தோல்வியடைந்தது." : "Admin login failed."));
      setAdminError(err.message || (tamil ? "உள்நுழைவு தோல்வியடைந்தது." : "Admin login failed."));
    } finally {
      setAdminLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      if (adminToken) {
        await fetch("/api/admin/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${adminToken}` }
        });
      }
    } catch {
      // ignore
    }
    try {
      sessionStorage.removeItem("vms_admin_token");
    } catch {
      // ignore
    }
    setAdminToken("");
    setIsAdminLoggedIn(false);
    setAdminPetitions([]);
    setAdminSelectedPetition(null);
    setAdminAttachmentData(null);
    setAdminPetitionHistory([]);
    setAdminSuccess("");
    setAdminError("");
    setSuccessMessage("");
    setErrorMessage("");
    setPortalStage("login");
  };

  const fetchAdminPetitions = async (token = adminToken) => {
    if (!token) return;
    setAdminLoading(true);
    setAdminError("");
    try {
      const res = await fetch("/api/admin/petitions", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (res.status === 401) {
          handleAdminLogout();
          throw new Error(tamil ? "நிர்வாக அமர்வு காலாவதியானது. மீண்டும் உள்நுழையவும்." : "Admin session expired. Please log in again.");
        }
        throw new Error(data.message || (tamil ? "மனுக்களை ஏற்றுவதில் பிழை." : "Failed to load petitions."));
      }
      setAdminPetitions(data.petitions || []);
      if (data.stats) setAdminStats(data.stats);
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminLoading(false);
    }
  };

  const handleSelectPetitionForDetail = async (petition) => {
    setAdminSelectedPetition(petition);
    setAdminNewStatus(petition.status || "Received");
    setAdminNotesInput(petition.adminNotes || "");
    setAdminAttachmentData(null);
    setAdminPetitionHistory([]);
    setAdminError("");
    setAdminSuccess("");

    // Fetch timeline history
    try {
      setAdminHistoryLoading(true);
      const res = await fetch(`/api/admin/petitions/${petition.id}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (data.success && data.history) {
        setAdminPetitionHistory(data.history);
      }
    } catch {
      // ignore
    } finally {
      setAdminHistoryLoading(false);
    }

    // If petition has attachment, fetch heavy data
    if (petition.hasAttachment) {
      try {
        setAdminAttachmentLoading(true);
        const resAtt = await fetch(`/api/admin/petitions/${petition.id}/attachment`, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        const dataAtt = await resAtt.json();
        if (dataAtt.success && dataAtt.attachmentData) {
          setAdminAttachmentData({
            name: dataAtt.attachmentName,
            type: dataAtt.attachmentType,
            data: dataAtt.attachmentData
          });
        }
      } catch {
        // ignore
      } finally {
        setAdminAttachmentLoading(false);
      }
    }
  };

  const handleAdminUpdateStatus = async (event) => {
    if (event) event.preventDefault();
    if (!adminSelectedPetition) return;

    setAdminUpdatingStatus(true);
    setAdminError("");
    setAdminSuccess("");

    try {
      const res = await fetch(`/api/admin/petitions/${adminSelectedPetition.id}/update-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          status: adminNewStatus,
          adminNotes: adminNotesInput.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || (tamil ? "மனுவின் நிலையை மாற்ற முடியவில்லை." : "Failed to update petition status."));
      }

      setAdminSuccess(data.message || (tamil ? "மனுவின் நிலை வெற்றிகரமாக மாற்றப்பட்டது!" : "Petition status updated successfully!"));

      // Update in local state
      setAdminPetitions((prev) =>
        prev.map((p) =>
          p.id === adminSelectedPetition.id
            ? { ...p, status: adminNewStatus, adminNotes: adminNotesInput.trim(), updatedAt: new Date().toISOString() }
            : p
        )
      );

      setAdminSelectedPetition((prev) =>
        prev
          ? { ...prev, status: adminNewStatus, adminNotes: adminNotesInput.trim(), updatedAt: new Date().toISOString() }
          : null
      );

      // Refresh list to update counts
      fetchAdminPetitions(adminToken);
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminUpdatingStatus(false);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(tamil ? "ta-IN" : "en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return String(dateStr);
    }
  };

  const filteredAdminPetitions = adminPetitions.filter((p) => {
    if (adminStatusFilter !== "ALL") {
      const matchSt = (p.status || "").toLowerCase().replace(/\s+/g, "");
      const targetSt = adminStatusFilter.toLowerCase().replace(/\s+/g, "");
      if (matchSt !== targetSt) return false;
    }
    if (adminSearch.trim()) {
      const q = adminSearch.toLowerCase().trim();
      const ref = (p.referenceNo || "").toLowerCase();
      const name = (p.petitionerName || "").toLowerCase();
      const phone = (p.phone || "").toLowerCase();
      const email = (p.email || "").toLowerCase();
      const sub = (p.subject || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      return (
        ref.includes(q) ||
        name.includes(q) ||
        phone.includes(q) ||
        email.includes(q) ||
        sub.includes(q) ||
        desc.includes(q) ||
        cat.includes(q)
      );
    }
    return true;
  });

  // 1. Send OTP for Citizen Login
  const handleSendLoginOtp = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!isValidEmail(email)) {
      setErrorMessage(tamil ? "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்." : "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const data = await safeApiRequest("/api/otp/send", { email: email.trim(), purpose: "login" });
      setPortalStage("login-otp");
      setCooldown(data.cooldownSeconds || 60);
      setSuccessMessage(data.message);
      setOtp("");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify OTP for Citizen Login and Fetch Petitions
  const handleVerifyLogin = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (otp.length !== 6) {
      setErrorMessage(tamil ? "சரியான 6 இலக்கக் குறியீட்டை உள்ளிடவும்." : "Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const verifyData = await safeApiRequest("/api/otp/verify", { email: email.trim(), otp: otp.trim(), purpose: "login" });
      const token = verifyData.verificationToken;
      setVerificationToken(token);

      // Fetch user's submitted petitions
      try {
        const petData = await safeApiRequest("/api/citizen/my-petitions", { verificationToken: token, email: email.trim() });
        if (petData.success && Array.isArray(petData.petitions)) {
          setUserPetitions(petData.petitions);
        }
      } catch (errPet) {
        console.warn("Could not retrieve user petitions:", errPet.message);
      }

      setPortalStage("dashboard");
      setSuccessMessage(tamil ? "வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்." : "Logged in successfully.");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "video/mp4",
      "video/webm",
      "video/ogg",
      "video/quicktime",
      "video/3gpp",
      "video/x-msvideo",
      "video/x-matroska",
      "audio/webm",
      "audio/ogg",
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/x-m4a",
      "audio/aac"
    ];
    const allowedExts = [
      ".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx",
      ".mp4", ".mov", ".webm", ".3gp", ".avi", ".mkv", ".m4v",
      ".mp3", ".wav", ".m4a", ".aac", ".ogg"
    ];
    const ext = file.name ? file.name.substring(file.name.lastIndexOf(".")).toLowerCase() : "";

    const isAllowed =
      allowedTypes.includes(file.type) ||
      allowedExts.includes(ext) ||
      (file.type && (file.type.startsWith("video/") || file.type.startsWith("image/") || file.type.startsWith("audio/")));
    if (!isAllowed) {
      setErrorMessage(copy.invalidFileType);
      return;
    }

    // Limit to 25MB for videos / images / documents / audio
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage(copy.fileTooLarge);
      return;
    }

    setErrorMessage("");
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        data: reader.result
      });
    };
    reader.onerror = () => {
      setErrorMessage(tamil ? "கோப்பைப் படிக்க முடியவில்லை." : "Failed to read the selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
  };

  // 3. Send OTP for Petition Submission
  const handleSendSubmitOtp = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!petitionerName.trim() || petitionerName.trim().length < 2) {
      setErrorMessage(tamil ? "மனுதாரர் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துக்கள்)." : "Please enter petitioner name (min 2 characters).");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage(tamil ? "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்." : "Please enter a valid email address.");
      return;
    }
    if (!phone.trim() || !isValidIndianMobile(phone)) {
      setErrorMessage(tamil ? "சரியான 10 இலக்க இந்திய கைபேசி எண்ணை உள்ளிடவும்." : "Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    let currentIssue = issue.trim();
    let currentDetails = details.trim();

    // If citizen recorded a voice note or attached a file, allow empty text by auto-filling friendly defaults
    if (voiceNote || attachedFile) {
      if (!currentIssue || currentIssue.length < 3) {
        currentIssue = voiceNote
          ? (tamil ? "குடிமக்கள் குரல் மனு (Voice Note)" : "Citizen Voice Grievance")
          : (tamil ? "இணைக்கப்பட்ட மனு (Attached Grievance)" : "Attached Citizen Grievance");
        setIssue(currentIssue);
      }
      if (!currentDetails || currentDetails.length < 10) {
        currentDetails = voiceNote
          ? (tamil
            ? "குரல் பதிவில் முழு கோரிக்கையும் பதிவு செய்யப்பட்டுள்ளது (WhatsApp Voice Note Attached)."
            : "Citizen grievance is recorded in the attached voice note.")
          : (tamil
            ? "மனு விவரங்கள் இணைக்கப்பட்ட ஆவணத்தில் உள்ளன (Attached Document)."
            : "Grievance details are in the attached document.");
        setDetails(currentDetails);
      }
    }

    if (!currentIssue || currentIssue.length < 3) {
      setErrorMessage(tamil ? "மனு தலைப்பை உள்ளிடவும்." : "Please enter petition subject (min 3 characters).");
      return;
    }
    if (!currentDetails || currentDetails.length < 10) {
      setErrorMessage(tamil ? "பிரச்சினை குறித்த விவரங்களை விரிவாக உள்ளிடவும் (குறைந்தது 10 எழுத்துக்கள்)." : "Please describe details of the petition (min 10 characters).");
      return;
    }

    setLoading(true);
    try {
      const data = await safeApiRequest("/api/otp/send", { email: email.trim(), phone: phone.trim() || undefined, purpose: "submit_petition" });
      setPortalStage("otp");
      setCooldown(data.cooldownSeconds || 60);
      setSuccessMessage(data.message);
      setOtp("");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 4. Verify OTP and Submit Petition
  const handleVerifyAndSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (otp.length !== 6) {
      setErrorMessage(tamil ? "சரியான 6 இலக்கக் குறியீட்டை உள்ளிடவும்." : "Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      // 1. Verify OTP securely on the backend
      const verifyData = await safeApiRequest("/api/otp/verify", {
        email: email.trim(),
        phone: phone.trim() || undefined,
        otp: otp.trim(),
        purpose: "submit_petition"
      });

      const token = verifyData.verificationToken;
      setVerificationToken(token);

      // 2. Submit petition with security verification token
      const finalDepartment = department === "Others" && otherDepartmentText.trim()
        ? `Others (${otherDepartmentText.trim()})`
        : department;

      const submitData = await safeApiRequest("/api/petitions/submit", {
        verificationToken: token,
        email: email.trim(),
        phone: phone.trim() || undefined,
        name: petitionerName,
        subject: issue,
        department: finalDepartment,
        category: finalDepartment,
        details,
        constituency,
        attachment: attachedFile ? {
          name: attachedFile.name,
          type: attachedFile.type,
          data: attachedFile.data
        } : null,
        voiceAttachment: voiceNote ? {
          name: voiceNote.name,
          type: voiceNote.type,
          data: voiceNote.data
        } : null
      });

      setPetitionRef(submitData.referenceNo);
      setAttachedFile(null);
      setVoiceNote(null);
      setPortalStage("submitted");
      setSuccessMessage(copy.petitionSaved);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 5. Send OTP for Tracking
  const handleSendTrackOtp = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const cleanRef = sanitizeRefNo(petitionRef);
    if (!cleanRef) {
      setErrorMessage(tamil ? "மனுவின் குறிப்பு எண்ணை உள்ளிடவும்." : "Please enter the petition reference number.");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage(tamil ? "பதிவுசெய்த மின்னஞ்சல் முகவரியை உள்ளிடவும்." : "Please enter the registered email address.");
      return;
    }

    setPetitionRef(cleanRef);
    setLoading(true);
    try {
      const data = await safeApiRequest("/api/otp/send", {
        email: email.trim(),
        purpose: "track_petition",
        referenceNo: cleanRef
      });

      setPortalStage("track-otp");
      setCooldown(data.cooldownSeconds || 60);
      setSuccessMessage(data.message);
      setOtp("");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 6. Verify OTP and View Track Result
  const handleVerifyAndTrack = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (otp.length !== 6) {
      setErrorMessage(tamil ? "சரியான 6 இலக்கக் குறியீட்டை உள்ளிடவும்." : "Please enter a valid 6-digit OTP.");
      return;
    }

    const cleanRef = sanitizeRefNo(petitionRef);
    setPetitionRef(cleanRef);
    setLoading(true);
    try {
      // 1. Verify OTP on the backend
      const verifyData = await safeApiRequest("/api/otp/verify", {
        email: email.trim(),
        otp: otp.trim(),
        purpose: "track_petition",
        referenceNo: cleanRef
      });

      const token = verifyData.verificationToken;
      setVerificationToken(token);

      // 2. Fetch verified petition status and status timeline history
      const trackData = await safeApiRequest("/api/petitions/track", {
        verificationToken: token,
        referenceNo: cleanRef,
        email: email.trim()
      });

      setPetitionResult(trackData.petition);
      setPortalStage("track-result");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 7. Resend OTP with cooldown timer
  const handleResendOtp = async (purpose) => {
    if (cooldown > 0 || loading) return;
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);
    try {
      const cleanRef = sanitizeRefNo(petitionRef);
      const data = await safeApiRequest("/api/otp/send", {
        email: email.trim(),
        phone: phone.trim() || undefined,
        purpose,
        referenceNo: purpose === "track_petition" ? cleanRef : undefined
      });
      setCooldown(data.cooldownSeconds || 60);
      setSuccessMessage(data.message || (tamil ? "புதிய சரிபார்ப்புக் குறியீடு அனுப்பப்பட்டது." : "New verification code sent."));
      setOtp("");
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReference = (refText) => {
    if (!refText) return;
    navigator.clipboard?.writeText(refText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return <main lang={tamil ? "ta" : "en"}>
    {/* Dynamic Glowing Gold/Maroon Reading Progress Bar */}
    <div className="scroll-progress-bar" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />

    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <a className="brand" href="#home" aria-label={copy.homeLabel}><img className="brand-symbol" src="/hero-thalaivar.png" alt={tamil ? "கழகத் தலைவர் சின்னம்" : "Party Leader Emblem"} /><span className="brand-name">{tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா" : "V.M.S. MUSTAFA"}<small>{copy.brandSubtitle}</small></span></a>
      <nav className={menuOpen ? "navigation is-open" : "navigation"} aria-label={copy.navigationLabel}>
        <div className="nav-links">
          {nav.map(([label, href]) => href ? (
            <a
              href={href}
              key={href}
              onClick={(e) => {
                setMenuOpen(false);
                const target = document.querySelector(href);
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({ behavior: "smooth" });
                }
              }}
            >
              {label}
            </a>
          ) : (
            <button
              className="navigation-action"
              key={label}
              onClick={() => {
                setMenuOpen(false);
                openPortal("login");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="nav-actions">
          <button
            className="header-portal"
            onClick={() => {
              setMenuOpen(false);
              openPortal("login");
            }}
          >
            {copy.login} <ArrowUpRight size={15} />
          </button>
          <a
            className="header-cta"
            href="#connect"
            onClick={(e) => {
              setMenuOpen(false);
              const target = document.querySelector("#connect");
              if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            {copy.getInTouch} <ArrowUpRight size={15} />
          </a>
        </div>
      </nav>
      <div className="header-actions">
        <div className="language-switch" aria-label={copy.languageLabel}>
          <button className={!tamil ? "selected" : ""} onClick={() => setLanguage("EN")}>EN</button>
          <span />
          <button className={tamil ? "selected" : ""} onClick={() => setLanguage("தமிழ்")}>தமிழ்</button>
        </div>
        <button
          className="menu-button"
          aria-label={menuOpen ? (tamil ? "வழிசெலுத்தலை மூடவும்" : "Close navigation") : (tamil ? "வழிசெலுத்தலைத் திறக்கவும்" : "Open navigation")}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>

    <section className="hero" id="home">
      <div className="hero-texture" />
      <div className="hero-copy"><div className="overline"><span /> {copy.government} <span /></div>
        <h1>{copy.heroTop}<br /><i>{copy.heroBottom}</i></h1>
        <p className="hero-role">{copy.ministerRole}<br /><strong>{credentials}</strong><br />{copy.constituencyRole}</p>
        <p className="hero-intro">{copy.heroIntro}</p>
        <div className="hero-actions">
          <button className="button button-gold" onClick={() => openPortal("submit")}>{copy.submit} <ArrowRight size={16} /></button>
          <button className="button button-ghost" onClick={() => openPortal("track")}>{copy.track} <ArrowUpRight size={16} /></button>
          <a
            className="hero-about-link"
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            {copy.meet} <ArrowDown size={14} />
          </a>
        </div>
        <div className="hero-caption"><span className="caption-rule" /> {copy.values}</div>
      </div>
      <div className="hero-portrait-wrap"><div className="portrait-halo" /><img src="/mustafa-hero.png" className="hero-portrait" alt={tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா - மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர்" : "V.M.S. Mustafa - MLA, Madurai Central"} /><div className="portrait-label"><span>{tamil ? "சட்டமன்ற உறுப்பினர்" : "HON’BLE MLA"}</span><strong>{tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா" : "V.M.S. MUSTAFA"}</strong><small>{tamil ? <>மதுரை மத்திய தொகுதி<br />தமிழக வெற்றிக் கழகம்</> : <>MADURAI CENTRAL<br />TAMILAGA VETTRI KAZHAGAM</>}</small></div></div>
    </section>

    <section className="mandate-strip" aria-label={tamil ? "பொது பொறுப்புகள்" : "Public roles"}>
      <div><span className="strip-icon"><Landmark size={18} /></span><p><small>{copy.roleGovernment}</small><strong>{copy.minister}</strong></p></div><span className="strip-separator" />
      <div><span className="strip-icon"><BriefcaseBusiness size={18} /></span><p><small>{copy.legislature}</small><strong>{copy.constituency}</strong></p></div><span className="strip-separator" />
      <div><span className="strip-icon"><Sun size={18} /></span><p><small>{copy.party}</small><strong>{copy.jointSecretary}</strong></p></div>
    </section>

    <section className="about-section section-pad" id="about">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "அறிமுகம்" : "ABOUT MLA"}</div>
      <div className="about-image-column"><span className="section-index">{copy.aboutIndex}</span><div className="about-image-frame"><img src="/mustafa-about.jpg" alt={copy.imageAlt} loading="lazy" /><span className="image-stamp">{copy.peopleFirst}</span></div><span className="image-note">{copy.imageNote}</span></div>
      <div className="about-copy"><span className="eyebrow">{copy.aboutEyebrow}</span><h2>{copy.aboutTop}<br /><em>{copy.aboutBottom}</em></h2><p className="lead">{copy.aboutLead}</p><p>{copy.aboutBody}</p>
      </div>
    </section>

    <section className="portfolio-section section-pad" id="portfolio">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "முக்கிய பணிகள்" : "WORK"}</div>
      <div className="section-heading"><div><span className="eyebrow">{tamil ? "முக்கிய செயல்பாடுகள்" : "Key Initiatives"}</span><h2>{copy.workTop}<br /><em>{copy.workBottom}</em></h2></div><p>{tamil ? "மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினராக, தத்தனேரி, அசோக் நகர், ஆரப்பாளையம், சிம்மக்கல், எஸ்.எஸ். காலனி மற்றும் எல்லீஸ் நகர் உள்ளிட்ட அனைத்துப் பகுதிகளிலும் அடிப்படை வசதிகளை மேம்படுத்துவதிலும் நலத்திட்டங்களை விரைந்து செயல்படுத்துவதிலும் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா உறுதியுடன் செயல்படுகிறார்." : "As MLA for Madurai Central, V.M.S. Mustafa (Madhar Badhurudeen) is committed to delivering welfare assistance, resolving basic civic issues, and upgrading urban infrastructure across every ward."}</p></div>
      <div className="portfolio-grid"><article className="portfolio-card energy-card"><span className="card-number">01</span><Sun size={28} strokeWidth={1.5} /><h3>{copy.energy}</h3><p>{copy.energyText}</p><span className="card-bottom">{copy.energyCaption}</span></article>
        <article className="portfolio-card law-card"><span className="card-number">02</span><Scale size={28} strokeWidth={1.5} /><h3>{copy.law}</h3><p>{copy.lawText}</p><span className="card-bottom">{copy.lawCaption}</span></article>
        <div className="quote-card"><span className="quote-mark">“</span><blockquote>{copy.quote}</blockquote><span className="quote-credit">{copy.quoteCaption}</span></div>
      </div><p className="portfolio-closing">{tamil ? "வளமான, சுத்தமான மற்றும் மக்கள் நேயமிக்க மதுரை மத்திய தொகுதியை உருவாக்குதல்." : "Building a cleaner, stronger and people-first Madurai Central."}</p>
    </section>

    {/* Dedicated MLA Office Showcase Section */}
    <MlaOfficeSection tamil={tamil} />

    {/* Full Madurai Central Constituency Ward Boundary & Infrastructure Map */}
    <ConstituencyMap tamil={tamil} />

    <section className="news-section section-pad" id="news">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "செய்திகள்" : "DISPATCHES"}</div>
      <div className="section-heading news-heading"><div><span className="eyebrow">{copy.newsEyebrow}</span><h2>{copy.newsTitle} <em>{copy.newsBottom}</em></h2></div><span className="section-badge-pill">{tamil ? "செய்திப் பதிவுகள்" : "Official Updates"}</span></div>
      <div className="news-grid">{stories.map((item, index) => {
        return (
          <article
            className="news-card news-card-featured"
            key={item.title}
            onClick={() => {
              setActiveNews(item);
              setSelectedNewsPhoto(item.image);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveNews(item);
                setSelectedNewsPhoto(item.image);
              }
            }}
            aria-label={tamil ? `${item.tamil} - முழு விவரம் வாசிக்க கிளிக் செய்க` : `${item.title} - Click to read full article`}
          >
            {item.image && (
            <div className={`news-image${item.portrait ? " news-image-portrait" : ""}`}>
              <img src={item.image} alt={tamil ? item.altTamil : item.alt} loading="lazy" decoding="async" />
              <span className="news-number">{index < 9 ? `0${index + 1}` : index + 1}</span>
              <div className="news-image-overlay-pill">
                <span>
                  {tamil ? "முழு செய்தி வாசிக்க" : "Read Article"} <ArrowUpRight size={13} />
                </span>
              </div>
            </div>
            )}
            <div className="news-meta">
              <span>{tamil ? item.dateTamil : item.date}</span>
              <span>{tamil ? item.categoryTamil ?? copy.publicUpdate : item.category ?? copy.publicUpdate}</span>
            </div>
            <h3 className="news-card-title">{tamil ? item.tamil : item.title}</h3>
            {(item.summaryTamil || item.summary) && (
              <p className="news-card-excerpt">{tamil ? item.summaryTamil : item.summary}</p>
            )}
            <div className="news-card-footer">
              <span className="news-read-action">
                <span>{tamil ? "முழு விவரம்" : "Read Full Story"}</span>
                <ArrowUpRight size={14} />
              </span>
              {item.caption && (
                <span className="news-card-caption-tag">{tamil ? item.captionTamil : item.caption}</span>
              )}
            </div>
          </article>
        );
      })}</div>
    </section>

    {officialVideos.length > 0 && (
    <section className="videos-section section-pad" id="videos">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "காணொளிகள்" : "VIDEOS"}</div>
      <div className="section-heading videos-heading">
        <div>
          <span className="eyebrow">{copy.videosEyebrow}</span>
          <h2>{copy.videosTitle} <em>{copy.videosBottom}</em></h2>
        </div>
        <span className="section-badge-pill videos-badge-pill">{copy.videosBadge}</span>
      </div>
      <div className="videos-grid">
        {officialVideos.map((vid, idx) => {
          const hasMedia = !!(vid.thumbnail || vid.videoUrl);
          const handleOpenVideo = () => {
            if (vid.videoUrl) {
              setActiveVideo(vid);
            } else if (vid.instagramUrl) {
              window.open(vid.instagramUrl, "_blank", "noopener,noreferrer");
            }
          };
          return (
          <article
            key={vid.id}
            className={`video-card${hasMedia ? "" : " video-card-text-only"}`}
            onClick={handleOpenVideo}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleOpenVideo(); } }}
            aria-label={tamil ? `${vid.tamil} - காணொளியைக் காண கிளிக் செய்க` : `${vid.title} - Click to view`}
          >
            {hasMedia && (
            <div className="video-card-thumb-wrap">
              {vid.thumbnail ? (
                <img src={vid.thumbnail} alt={tamil ? vid.tamil : vid.title} loading="lazy" decoding="async" />
              ) : (
                <video
                  src={`${vid.videoUrl}#t=0.5`}
                  muted
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                />
              )}
              <div className="video-card-overlay">
                <div className="video-card-play-btn" aria-label={copy.playVideo}>
                  <Play size={26} fill="currentColor" strokeWidth={0} />
                </div>
              </div>
              {vid.duration && <span className="video-card-duration">{vid.duration}</span>}
              <span className="video-card-index">0{idx + 1}</span>
            </div>
            )}
            <div className="video-card-content">
              <div className="video-card-meta">
                <span className="video-card-date">0{idx + 1} · {tamil ? vid.dateTamil : vid.date}</span>
                <span className="video-card-category">{tamil ? vid.categoryTamil : vid.category}</span>
              </div>
              <h3 className="video-card-title">{tamil ? vid.tamil : vid.title}</h3>
              <p className="video-card-desc">{tamil ? vid.descriptionTamil : vid.description}</p>
              <div className="video-card-footer">
                <span className="video-card-play-action">
                  <Play size={14} fill="currentColor" strokeWidth={0} />
                  <span>{vid.videoUrl ? (tamil ? "காணொளியைக் காண்க" : "Watch Video") : copy.watchVideo}</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </section>
    )}

    {gallery.length > 0 && (
    <section className="gallery-section" id="gallery">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "தருணங்கள்" : "MOMENTS"}</div>
      <div className="gallery-heading section-pad"><div><span className="eyebrow">{copy.galleryEyebrow}</span><h2>{copy.galleryTitle} <em>{copy.galleryBottom}</em></h2></div><span className="gallery-badge-pill">{tamil ? "புகைப்படத் தொகுப்பு" : "Photo Gallery"}</span></div>
      <div className="gallery-grid">
        {gallery.map((moment, index) => {
          const num = index < 9 ? `0${index + 1}` : `${index + 1}`;
          return (
            <button
              type="button"
              className="gallery-tile"
              key={moment.id}
              onClick={() => setActivePhoto({ src: moment.image, index: index + 1 })}
              aria-label={tamil ? `புகைப்படம் ${num} - பெரிதாக்கிப் பார்க்க` : `View photograph ${num}`}
            >
              <img
                src={moment.image}
                alt={tamil ? moment.titleTa : moment.title}
                loading="lazy"
                decoding="async"
              />
              <span>{num}</span>
            </button>
          );
        })}
      </div>
    </section>
    )}

    <section className="connect-section section-pad" id="connect">
      <div className="section-watermark-bg" aria-hidden="true">{tamil ? "தொடர்பு" : "CONNECT"}</div>
      <div className="connect-header">
        <span className="eyebrow">{copy.connectEyebrow}</span>
        <h2>{copy.connectTop} <em>{copy.connectBottom}</em></h2>
        <p>{copy.connectText}</p>
      </div>

      <div className="social-cards-container">
        {/* Official Profiles */}
        <div className="social-cards-grid">
          {mainSocialCards.map((card, idx) => (
            <div className="social-media-card" key={idx}>
              <div className="social-card-icon-wrap">
                {card.icon}
              </div>
              <h3 className="social-card-platform">{card.platform}</h3>
              <p className="social-card-handle">{card.handle}</p>
              <a
                href={card.url}
                target="_blank"
                rel="noreferrer"
                className="social-card-btn"
              >
                <span>{tamil ? "பின்தொடர" : "Follow"}</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          ))}
        </div>

        {/* MLA Office Direct Contact & Public Notice */}
        <div className="connect-office-card">
          <div className="connect-office-header">
            <span className="connect-office-kicker">
              {tamil ? "அலுவலகம் · தொடர்புக்கு" : "OFFICE CONTACT"}
            </span>
            <div className="connect-office-links">
              <a href="tel:+914522340193" className="connect-office-pill">
                <Phone size={15} />
                <span>Office: Madurai Central</span>
              </a>
              <a href="mailto:mlamaduraicentral@tn.gov.in" className="connect-office-pill">
                <Mail size={15} />
                <span>Mail: mlamaduraicentral@tn.gov.in</span>
              </a>
            </div>
          </div>

          <div className="connect-public-notice" role="note">
            <strong>
              {tamil ? "📢 பொது மக்கள் கவனத்திற்கு:" : "📢 Attention Public:"}
            </strong>
            <span>
              {tamil
                ? " தாங்கள் அளிக்கும் மனுவில் தங்களின் பெயர், தொலைபேசி எண் மற்றும் முகவரியை குறிப்பிடவும்."
                : " Please mention your Name, Phone Number, and Address in the petition you submit."}
            </span>
          </div>
        </div>
      </div>
    </section>
    <footer className="site-footer">
      <a className="footer-brand" href="#home">
        <img className="brand-symbol footer-symbol" src="/hero-thalaivar.png" alt="" />
        <span className="footer-identity">
          <strong>{tamil ? "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா" : "V.M.S. MUSTAFA"}</strong>
          <small>{tamil ? "மதுரை மத்தியம் · தமிழ்நாடு" : "MADHAR BADHURUDEEN · TAMIL NADU"}</small>
          <small>{tamil ? "மதுரை மத்திய தொகுதி சட்டமன்ற உறுப்பினர்" : "MLA · MADURAI CENTRAL"}</small>
        </span>
      </a>
      <span>{copy.footerRole}</span>
      <a href="#home" aria-label={copy.backToTop} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
        {copy.backToTop} <ChevronDown size={14} />
      </a>
    </footer>

    {portalIntent && <div className="portal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closePortal(); }}>
      <section className="portal-dialog" role="dialog" aria-modal="true" aria-labelledby="portal-title">
        <button className="portal-close" onClick={closePortal} aria-label={copy.closePortal}><X size={19} /></button>
        <div className="portal-header-brand">
          <img className="portal-mark-image" src="/hero-thalaivar.png" alt="" />
          <span className="portal-party-name">தமிழக வெற்றிக் கழகம்</span>
        </div>
        <span className="portal-kicker">{copy.portalKicker}</span>

        {errorMessage && <div className="portal-alert-error" role="alert"><AlertCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />{errorMessage}</div>}
        {successMessage && <div className="portal-alert-success" role="status"><Check size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />{successMessage}</div>}

        {/* 0. CITIZEN LOGIN (EMAIL OTP) */}
        {portalStage === "login" && <form className="portal-form" onSubmit={handleSendLoginOtp}>
          <h2 id="portal-title">{copy.loginTitle}</h2>
          <p>{copy.loginText}</p>

          <label htmlFor="portal-login-email">{copy.emailLabel} *</label>
          <input
            id="portal-login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={copy.emailPlaceholder}
          />

          <button className="portal-submit" type="submit" disabled={loading || !email.trim()}>
            {loading ? <><span className="portal-spinner" /> {copy.sendingOtp}</> : <><Mail size={16} /> {copy.sendLoginOtp}</>}
          </button>
          <small className="portal-preview-note">{copy.gmailSmtpNote}</small>
        </form>}

        {/* 0B. LOGIN OTP VERIFICATION */}
        {portalStage === "login-otp" && <form className="portal-form" onSubmit={handleVerifyLogin}>
          <h2 id="portal-title">{copy.otpTitle}</h2>
          <p>{copy.otpText}<strong>{email}</strong>.</p>

          <label htmlFor="portal-otp-login">{copy.otpLabel} *</label>
          <input
            className="otp-input"
            id="portal-otp-login"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength="6"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
            pattern="[0-9]{6}"
          />

          <button className="portal-submit" type="submit" disabled={loading || otp.length !== 6}>
            {loading ? <><span className="portal-spinner" /> {copy.verifying}</> : <><KeyRound size={16} /> {copy.verifyAndLogin}</>}
          </button>

          <div className="portal-resend-row">
            <button
              type="button"
              className="portal-text-button"
              disabled={cooldown > 0 || loading}
              onClick={() => handleResendOtp("login")}
            >
              {cooldown > 0 ? `${copy.resendIn}${cooldown}s` : copy.resendOtp}
            </button>
            <button
              type="button"
              className="portal-text-button"
              onClick={() => { setPortalStage("login"); setErrorMessage(""); setSuccessMessage(""); }}
            >
              {copy.changeEmail}
            </button>
          </div>
        </form>}

        {/* 1. SUBMIT PETITION FORM (WITH EMAIL OTP INPUT) */}
        {portalStage === "petition" && <form className="portal-form" onSubmit={handleSendSubmitOtp}>
          <h2 id="portal-title">{copy.petitionTitle}</h2>
          <p>{copy.petitionText}</p>

          <label htmlFor="petitioner-name">{copy.petitionerName} *</label>
          <input
            id="petitioner-name"
            value={petitionerName}
            onChange={(e) => setPetitionerName(e.target.value)}
            required
            maxLength="100"
            placeholder={copy.namePlaceholder}
          />

          <label htmlFor="portal-email">{copy.emailLabel} *</label>
          <input
            id="portal-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={copy.emailPlaceholder}
          />

          <label htmlFor="portal-phone">{copy.mobileLabel} *</label>
          <div className="phone-input">
            <span className="portal-phone-prefix">+91</span>
            <input
              id="portal-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength="10"
              required
              pattern="[6-9][0-9]{9}"
              placeholder="9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <label htmlFor="petition-department">{copy.departmentLabel} *</label>
          <select
            id="petition-department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          >
            {PETITION_DEPARTMENTS.map((dept) => (
              <option key={dept.key} value={dept.key}>
                {tamil ? dept.ta : dept.en}
              </option>
            ))}
          </select>

          {department === "Others" && (
            <input
              type="text"
              value={otherDepartmentText}
              onChange={(e) => setOtherDepartmentText(e.target.value)}
              placeholder={tamil ? "துறையின் பெயரை உள்ளிடவும் (எ.கா: விவசாயம், மீன்வளம்...)" : "Specify department (e.g. Agriculture, Fisheries...)"}
              maxLength="80"
              style={{ marginTop: "-8px", marginBottom: "18px" }}
              autoFocus
            />
          )}

          <label htmlFor="petition-issue">{copy.subject} *</label>
          <input
            id="petition-issue"
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            required
            maxLength="100"
            placeholder={copy.subjectPlaceholder}
          />

          <label htmlFor="petition-details">{copy.details} *</label>
          <textarea
            id="petition-details"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            required
            rows="4"
            maxLength="1000"
            placeholder={copy.detailsPlaceholder}
          />

          {/* WhatsApp Voice Grievance & File Attachment Section */}
          <div className="portal-voice-attachment-container">
            {/* 1. WHATSAPP VOICE RECORDING SECTION */}
            {!voiceNote && !isRecording && (
              <div className="portal-voice-record-card">
                <div className="portal-voice-record-header">
                  <div className="portal-voice-record-title">
                    <Mic size={18} className="portal-wa-mic-icon" />
                    <span>{copy.voiceRecordLabel}</span>
                  </div>
                  <span className="portal-voice-badge">{tamil ? "குரல் பதிவு" : "Voice Note"}</span>
                </div>
                <p className="portal-voice-record-hint">{copy.voiceRecordHint}</p>

                {recordingError && (
                  <div className="portal-voice-error-msg">
                    <AlertTriangle size={14} style={{ marginRight: 6, flexShrink: 0 }} />
                    <span>{recordingError}</span>
                  </div>
                )}

                <button
                  type="button"
                  className="portal-voice-start-btn"
                  onClick={startVoiceRecording}
                >
                  <span className="portal-voice-mic-circle">
                    <Mic size={18} />
                  </span>
                  <span className="portal-voice-btn-text">{copy.voiceStartRecord}</span>
                </button>
              </div>
            )}

            {/* Active WhatsApp Recording Bar */}
            {isRecording && (
              <div className="portal-voice-recording-active">
                <div className="portal-wa-rec-left">
                  <span className="portal-wa-rec-pulse-dot" />
                  <span className="portal-wa-rec-timer">{formatAudioTime(recordingSeconds)}</span>
                </div>

                <div className="portal-wa-live-soundwave">
                  <span className="wa-bar" style={{ animationDelay: "0ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "150ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "300ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "450ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "200ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "350ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "100ms" }} />
                  <span className="wa-bar" style={{ animationDelay: "250ms" }} />
                </div>

                <div className="portal-wa-rec-actions">
                  <button
                    type="button"
                    className="portal-wa-cancel-btn"
                    onClick={cancelVoiceRecording}
                    title={copy.voiceCancel}
                  >
                    <Trash2 size={15} />
                    <span>{copy.voiceCancel}</span>
                  </button>
                  <button
                    type="button"
                    className="portal-wa-stop-btn"
                    onClick={stopVoiceRecording}
                    title={copy.voiceDone}
                  >
                    <Square size={13} style={{ fill: "currentColor" }} />
                    <span>{copy.voiceDone}</span>
                  </button>
                </div>
              </div>
            )}

            {/* If WhatsApp Voice Note Recorded: Voice Note Player Card */}
            {voiceNote && (
              <div className="portal-voice-player-card">
                <audio
                  ref={voiceAudioRef}
                  src={voiceNote.data}
                  preload="metadata"
                  onTimeUpdate={() => {
                    if (voiceAudioRef.current) {
                      setVoiceCurrentTime(voiceAudioRef.current.currentTime);
                    }
                  }}
                  onLoadedMetadata={() => {
                    if (voiceAudioRef.current && voiceAudioRef.current.duration && !isNaN(voiceAudioRef.current.duration)) {
                      setVoiceTotalDuration(voiceAudioRef.current.duration);
                    } else if (voiceNote.duration) {
                      setVoiceTotalDuration(voiceNote.duration);
                    }
                  }}
                  onEnded={() => {
                    setVoiceIsPlaying(false);
                    setVoiceCurrentTime(0);
                  }}
                />
                <div className="portal-voice-card-top">
                  <div className="portal-voice-tag-group">
                    <span className="portal-voice-wa-tag">
                      <Mic size={13} style={{ marginRight: 4 }} />
                      {copy.voiceNoteAttached}
                    </span>
                    <span className="portal-voice-filename">{voiceNote.name}</span>
                  </div>
                  <button
                    type="button"
                    className="portal-voice-discard-btn"
                    onClick={handleRemoveVoiceNote}
                    title={copy.voiceReRecord}
                  >
                    <Trash2 size={13} />
                    <span>{copy.voiceReRecord}</span>
                  </button>
                </div>

                <div className="portal-voice-player-body">
                  <button
                    type="button"
                    className="portal-voice-play-pause-btn"
                    onClick={toggleVoicePlayback}
                    aria-label={voiceIsPlaying ? "Pause" : "Play"}
                  >
                    {voiceIsPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
                  </button>

                  <div className="portal-voice-waveform-area">
                    <div className="portal-wa-waveform">
                      {WAVE_BARS.map((height, idx) => {
                        const totalBars = WAVE_BARS.length;
                        const barThreshold = (idx / totalBars) * 100;
                        const currentPercent = (voiceTotalDuration > 0 ? (voiceCurrentTime / voiceTotalDuration) : 0) * 100;
                        const isPlayed = currentPercent >= barThreshold;
                        return (
                          <span
                            key={idx}
                            className={`portal-wa-bar ${isPlayed ? "is-played" : ""}`}
                            style={{ height: `${height}px` }}
                          />
                        );
                      })}
                    </div>
                    <div className="portal-voice-time-row">
                      <span>{formatAudioTime(voiceCurrentTime)}</span>
                      <span>{formatAudioTime(voiceTotalDuration || voiceNote.duration || 0)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="portal-voice-speed-pill"
                    onClick={handleVoiceSpeedToggle}
                    title={copy.voicePlaybackSpeed}
                  >
                    {voiceSpeed}x
                  </button>
                </div>
              </div>
            )}

            {/* 2. SUPPORTING DOCUMENT / PHOTO / VIDEO UPLOAD SECTION (ALWAYS AVAILABLE!) */}
            <div className="portal-upload-container" style={{ marginTop: 14 }}>
              <span className="portal-upload-label">
                <Paperclip size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                {copy.attachDocument}
              </span>

              {!attachedFile ? (
                <label className="portal-upload-box" htmlFor="portal-file-input">
                  <input
                    id="portal-file-input"
                    type="file"
                    className="portal-file-hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.mp4,.mov,.webm,.3gp,.avi,.mkv,video/*,image/*"
                  />
                  <UploadCloud size={22} className="portal-upload-icon" />
                  <span className="portal-upload-main-text">{copy.uploadClickText}</span>
                  <span className="portal-upload-sub-text">{copy.uploadFormats}</span>
                </label>
              ) : (
                <div className="portal-upload-preview-wrapper">
                  <div className="portal-upload-preview">
                    <div className="portal-preview-info">
                      {isVideoAttachment(attachedFile.name, attachedFile.type) ? (
                        <Video size={18} className="portal-preview-icon portal-icon-video" />
                      ) : (
                        <FileText size={18} className="portal-preview-icon" />
                      )}
                      <div className="portal-preview-meta">
                        <span className="portal-preview-filename" title={attachedFile.name}>{attachedFile.name}</span>
                        <span className="portal-preview-size">
                          {attachedFile.size > 1024 * 1024
                            ? `${(attachedFile.size / (1024 * 1024)).toFixed(2)} MB`
                            : `${(attachedFile.size / 1024).toFixed(1)} KB`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="portal-upload-remove-btn"
                      onClick={handleRemoveFile}
                      title={copy.removeAttachment}
                    >
                      <X size={14} />
                      <span>{copy.removeAttachment}</span>
                    </button>
                  </div>
                  {isVideoAttachment(attachedFile.name, attachedFile.type) && attachedFile.data && (
                    <div className="portal-video-container">
                      <video
                        controls
                        src={attachedFile.data}
                        className="portal-video-player"
                        preload="metadata"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            className="portal-submit"
            type="submit"
            disabled={loading || !email.trim() || phone.trim().length !== 10 || (!voiceNote && !attachedFile && (!issue.trim() || !details.trim()))}
          >
            {loading ? <><span className="portal-spinner" /> {copy.sendingOtp}</> : <><Mail size={16} /> {copy.sendOtp} <ArrowRight size={16} /></>}
          </button>
          <small className="portal-preview-note">{copy.gmailSmtpNote}</small>
        </form>}

        {/* 2. OTP VERIFICATION FOR SUBMISSION */}
        {portalStage === "otp" && <form className="portal-form" onSubmit={handleVerifyAndSubmit}>
          <h2 id="portal-title">{copy.otpTitle}</h2>
          <p>{copy.otpText}<strong>{email}</strong>.</p>

          {voiceNote && (
            <div className="portal-attached-tag portal-attached-voice-tag" style={{ background: "#f0fdf4", borderColor: "#86efac", color: "#166534" }}>
              <Mic size={13} style={{ color: "#00a884", flexShrink: 0 }} />
              <span>
                {copy.voiceNoteAttached}: <strong>{voiceNote.name}</strong>
              </span>
            </div>
          )}

          {attachedFile && (
            <div className="portal-attached-tag">
              {isVideoAttachment(attachedFile.name, attachedFile.type) ? (
                <Video size={13} style={{ color: "#78221e", flexShrink: 0 }} />
              ) : (
                <Paperclip size={13} style={{ flexShrink: 0 }} />
              )}
              <span>
                {copy.attachedBadge} <strong>{attachedFile.name}</strong> (
                {attachedFile.size > 1024 * 1024
                  ? `${(attachedFile.size / (1024 * 1024)).toFixed(2)} MB`
                  : `${(attachedFile.size / 1024).toFixed(1)} KB`})
              </span>
            </div>
          )}

          <label htmlFor="portal-otp">{copy.otpLabel} *</label>
          <input
            className="otp-input"
            id="portal-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength="6"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
            pattern="[0-9]{6}"
          />

          <button className="portal-submit" type="submit" disabled={loading || otp.length !== 6}>
            {loading ? <><span className="portal-spinner" /> {copy.submitting}</> : <>{copy.verifyAndSubmit} <ArrowRight size={16} /></>}
          </button>

          <div className="portal-resend-row">
            <button
              type="button"
              className="portal-text-button"
              disabled={cooldown > 0 || loading}
              onClick={() => handleResendOtp("submit_petition")}
            >
              {cooldown > 0 ? `${copy.resendIn}${cooldown}s` : copy.resendOtp}
            </button>
            <button
              type="button"
              className="portal-text-button"
              onClick={() => { setPortalStage("petition"); setErrorMessage(""); setSuccessMessage(""); }}
            >
              {copy.changeEmail}
            </button>
          </div>
        </form>}

        {/* 3. PETITION SUBMITTED SUCCESS */}
        {portalStage === "submitted" && <div className="portal-form portal-result">
          <span className="portal-status">{copy.databaseRecorded}</span>
          <h2 id="portal-title">{copy.thankYou}</h2>
          <p>{copy.petitionSaved}</p>

          <div className="portal-ref-box">
            <div>
              <small style={{ color: "#796e63", display: "block", fontSize: 10, fontWeight: 700 }}>{copy.reference}</small>
              <span className="portal-ref-number">{petitionRef}</span>
            </div>
            <button
              type="button"
              className="portal-copy-btn"
              onClick={() => handleCopyReference(petitionRef)}
            >
              {copied ? <><Check size={12} color="#1e7e34" /> {copy.copied}</> : <><Copy size={12} /> {copy.copyRef}</>}
            </button>
          </div>

          <button className="portal-submit" onClick={() => {
            setPortalIntent("track");
            setPortalStage("track");
            setErrorMessage("");
            setSuccessMessage("");
          }}>
            {copy.trackThis} <ArrowRight size={16} />
          </button>
          <button className="portal-secondary" onClick={closePortal}>
            {copy.closePortal}
          </button>
        </div>}

        {/* 4. TRACK PETITION FORM (WITH EMAIL VERIFICATION) */}
        {portalStage === "track" && <form className="portal-form" onSubmit={handleSendTrackOtp}>
          <h2 id="portal-title">{copy.trackTitle}</h2>
          <p>{copy.trackText}</p>

          <label htmlFor="petition-reference">{copy.reference} *</label>
          <input
            id="petition-reference"
            value={petitionRef}
            onChange={(e) => {
              const val = e.target.value.toUpperCase();
              const match = val.match(/(?:VMS|CTR)-\d{4}-\d{6}/);
              if (val.length > 15 && match) {
                setPetitionRef(match[0]);
              } else {
                setPetitionRef(val);
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData ? e.clipboardData.getData("text") : "";
              const match = pasted.match(/(?:VMS|CTR)-\d{4}-\d{6}/i);
              if (match) {
                e.preventDefault();
                setPetitionRef(match[0].toUpperCase());
              }
            }}
            required
            placeholder="VMS-2612-123456"
          />

          <label htmlFor="portal-track-email">{copy.emailLabel} *</label>
          <input
            id="portal-track-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={copy.emailPlaceholder}
          />

          <button className="portal-submit" type="submit" disabled={loading || !petitionRef.trim() || !email.trim()}>
            {loading ? <><span className="portal-spinner" /> {copy.sendingOtp}</> : <><Mail size={16} /> {copy.sendOtpToTrack} <ArrowRight size={16} /></>}
          </button>
          <small className="portal-preview-note">{copy.securityVerificationNote}</small>
        </form>}

        {/* 5. TRACK OTP VERIFICATION */}
        {portalStage === "track-otp" && <form className="portal-form" onSubmit={handleVerifyAndTrack}>
          <h2 id="portal-title">{copy.otpTitle}</h2>
          <p>{copy.otpText}<strong>{email}</strong>.</p>

          <label htmlFor="portal-otp-track">{copy.otpLabel} *</label>
          <input
            className="otp-input"
            id="portal-otp-track"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength="6"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
            pattern="[0-9]{6}"
          />

          <button className="portal-submit" type="submit" disabled={loading || otp.length !== 6}>
            {loading ? <><span className="portal-spinner" /> {copy.verifying}</> : <>{copy.verifyAndTrack} <ArrowRight size={16} /></>}
          </button>

          <div className="portal-resend-row">
            <button
              type="button"
              className="portal-text-button"
              disabled={cooldown > 0 || loading}
              onClick={() => handleResendOtp("track_petition")}
            >
              {cooldown > 0 ? `${copy.resendIn}${cooldown}s` : copy.resendOtp}
            </button>
            <button
              type="button"
              className="portal-text-button"
              onClick={() => { setPortalStage("track"); setErrorMessage(""); setSuccessMessage(""); }}
            >
              {copy.changeEmail}
            </button>
          </div>
        </form>}

        {/* 6. VERIFIED TRACK RESULT WITH TIMELINE */}
        {portalStage === "track-result" && <div className="portal-form portal-result">
          <span className="portal-status">{copy.petitionStatus}</span>
          <h2 id="portal-title">{petitionResult ? copy.requestReceived : copy.noRecord}</h2>

          {petitionResult ? (
            <>
              <div className="portal-petition-card">
                <div className="portal-card-header">
                  <div>
                    <span style={{ fontSize: 9, color: "#796e63", fontWeight: 700, letterSpacing: ".06em" }}>{copy.reference}</span>
                    <h3 style={{ margin: "2px 0 0", fontSize: 17, color: "#78221e", fontFamily: "var(--serif)" }}>{petitionResult.referenceNo}</h3>
                  </div>
                  <span className={`portal-status-badge status-${petitionResult.status ? petitionResult.status.toLowerCase().replace(/\s+/g, '') : 'received'}`}>
                    {tamil
                      ? (petitionResult.status === "Received" ? "பெறப்பட்டது" : petitionResult.status === "Under Review" ? "பரிசீலனையில் உள்ளது" : petitionResult.status === "In Progress" ? "நடவடிக்கை" : petitionResult.status === "Resolved" ? "தீர்வு" : petitionResult.status)
                      : petitionResult.status}
                  </span>
                </div>

                <div className="portal-field-row">
                  <label>{copy.petitionerName}</label>
                  <span>{petitionResult.petitionerName} {petitionResult.maskedEmail ? `(${petitionResult.maskedEmail})` : ''}</span>
                </div>

                <div className="portal-field-row">
                  <label>{copy.subject}</label>
                  <span>{petitionResult.subject}</span>
                </div>

                {petitionResult.department && (
                  <div className="portal-field-row">
                    <label>{copy.departmentLabel}</label>
                    <span style={{ fontWeight: 600, color: "#8c2024" }}>🏛️ {petitionResult.department}</span>
                  </div>
                )}

                <div className="portal-field-row">
                  <label>{copy.details}</label>
                  <span style={{ color: "#54493e", whiteSpace: "normal", fontSize: 11 }}>{petitionResult.description}</span>
                </div>

                <div className="portal-field-row">
                  <label>{copy.submittedOn}</label>
                  <span style={{ color: "#796e63", fontSize: 11 }}>{new Date(petitionResult.createdAt).toLocaleDateString(tamil ? "ta-IN" : "en-IN", { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* 1. Recorded WhatsApp Voice Note (if present) */}
                {(petitionResult.voiceAttachmentName || (isAudioAttachment(petitionResult.attachmentName) && petitionResult.attachmentData)) && (
                  <div className="portal-field-row portal-attachment-field-row">
                    <label>{copy.voiceRecordLabel}</label>
                    <div className="portal-voice-tracking-card" style={{ marginTop: 4 }}>
                      <div className="portal-voice-tracking-header">
                        <Mic size={15} style={{ marginRight: 6, color: "#00a884" }} />
                        <span>{tamil ? "வாட்ஸ்அப் குரல் மனு (WhatsApp Voice Note)" : "Citizen WhatsApp Voice Note"}</span>
                      </div>
                      <audio
                        controls
                        src={petitionResult.voiceAttachmentData || petitionResult.attachmentData}
                        className="portal-voice-tracking-player"
                        preload="metadata"
                        style={{ width: "100%", marginTop: 8 }}
                      />
                      <div style={{ marginTop: 8, textAlign: "right" }}>
                        <a
                          href={petitionResult.voiceAttachmentData || petitionResult.attachmentData}
                          download={petitionResult.voiceAttachmentName || (isAudioAttachment(petitionResult.attachmentName) ? petitionResult.attachmentName : `Voice_${petitionResult.referenceNo}.webm`)}
                          className="portal-download-btn portal-download-voice-btn"
                          style={{ display: "inline-flex" }}
                        >
                          <Download size={13} style={{ marginRight: 4 }} />
                          <span>{tamil ? "குரல் பதிவு பதிவிறக்கம்" : "Download Voice Note"}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Uploaded Document / Photo / Video (if present) */}
                {petitionResult.attachmentName && (!isAudioAttachment(petitionResult.attachmentName) || petitionResult.voiceAttachmentName) && (
                  <div className="portal-field-row portal-attachment-field-row">
                    <label>{copy.attachDocument}</label>
                    <div className="portal-attached-download-card">
                      <div className="portal-attached-info">
                        {isVideoAttachment(petitionResult.attachmentName, petitionResult.attachmentType) ? (
                          <Video size={16} className="portal-attached-icon portal-icon-video" />
                        ) : (
                          <FileText size={15} className="portal-attached-icon" />
                        )}
                        <span className="portal-attached-filename" title={petitionResult.attachmentName}>
                          {petitionResult.attachmentName}
                        </span>
                      </div>
                      {petitionResult.attachmentData && (
                        <a
                          href={petitionResult.attachmentData}
                          download={petitionResult.attachmentName}
                          className="portal-download-btn"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Download size={13} />
                          <span>{copy.viewAttachment}</span>
                        </a>
                      )}
                    </div>

                    {isVideoAttachment(petitionResult.attachmentName, petitionResult.attachmentType) && petitionResult.attachmentData && (
                      <div className="portal-video-container" style={{ marginTop: 8 }}>
                        <video
                          controls
                          src={petitionResult.attachmentData}
                          className="portal-video-player"
                          preload="metadata"
                        />
                      </div>
                    )}
                  </div>
                )}

                {petitionResult.history && petitionResult.history.length > 0 && (
                  <div className="portal-history-section">
                    <span className="portal-history-title">{copy.petitionTimeline}</span>
                    {petitionResult.history.map((hist, idx) => (
                      <div className="portal-timeline-item" key={idx}>
                        <div className="portal-timeline-dot" />
                        <div className="portal-timeline-header">
                          <span>{hist.status}</span>
                          <span className="portal-timeline-date">{new Date(hist.date).toLocaleDateString(tamil ? "ta-IN" : "en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="portal-timeline-comment">{hist.comments}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="portal-submit" onClick={() => { setPortalStage("track"); setPetitionResult(null); setErrorMessage(""); setSuccessMessage(""); }}>
                {copy.tryAnother} <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <p>{copy.noRecordText}</p>
              <button className="portal-submit" onClick={() => { setPortalStage("track"); setErrorMessage(""); setSuccessMessage(""); }}>
                {copy.tryAnother} <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>}

        {/* 7. DASHBOARD SELECTION & CITIZEN PORTAL */}
        {portalStage === "dashboard" && <div className="portal-form portal-result">
          {email && (
            <div className="portal-user-tag">
              <ShieldCheck size={14} color="#1e7e34" />
              <span>{copy.verifiedCitizen}: <strong>{email}</strong></span>
            </div>
          )}

          <h2 id="portal-title">{copy.citizenPortal}</h2>
          <p>{copy.chooseAction}</p>

          {/* User's registered petitions list if logged in */}
          {userPetitions && userPetitions.length > 0 && (
            <div style={{ textAlign: "left", marginBottom: 18 }}>
              <div className="portal-history-title"><Inbox size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />{copy.myPetitionsTitle}</div>
              <div className="portal-mini-list">
                {userPetitions.map((p) => (
                  <div
                    key={p.referenceNo}
                    className="portal-mini-item"
                    onClick={() => {
                      setPetitionRef(p.referenceNo);
                      setPortalStage("track");
                    }}
                  >
                    <div>
                      <div className="portal-mini-ref">
                        {p.referenceNo}
                        {p.hasAttachment && (
                          <span className="portal-mini-attachment-badge" title={copy.hasAttachmentTag}>
                            <Paperclip size={10} style={{ marginLeft: 5, verticalAlign: "-1px", color: "#8b1e22" }} />
                          </span>
                        )}
                      </div>
                      <div className="portal-mini-subject">{p.subject}</div>
                      {p.department && (
                        <div style={{ fontSize: 9, color: "#8c2024", fontWeight: 600, marginTop: 2 }}>🏛️ {p.department}</div>
                      )}
                    </div>
                    <span className={`portal-status-badge status-${p.status ? p.status.toLowerCase().replace(/\s+/g, '') : 'received'}`} style={{ fontSize: 9, padding: "2px 7px" }}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button className="portal-submit" onClick={() => { setPortalIntent("submit"); setPortalStage("petition"); setErrorMessage(""); setSuccessMessage(""); }}>
            {copy.submitPetition} <ArrowRight size={16} />
          </button>
          <button className="portal-secondary" onClick={() => { setPortalIntent("track"); setPortalStage("track"); setErrorMessage(""); setSuccessMessage(""); }}>
            {copy.trackTitle} <ArrowRight size={16} />
          </button>

          {verificationToken && (
            <button
              className="portal-secondary"
              style={{ marginTop: 8, borderColor: "transparent", color: "#8b3027", fontSize: 10 }}
              onClick={() => {
                setVerificationToken(null);
                setUserPetitions([]);
                setPortalStage("login");
              }}
            >
              <LogOut size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} />
              {copy.signOut}
            </button>
          )}
        </div>}
      </section>
    </div>}

    {activePhoto && (
      <div className="photo-lightbox-backdrop" onClick={() => setActivePhoto(null)} role="dialog" aria-modal="true">
        <div className="photo-lightbox-content" onClick={(e) => e.stopPropagation()}>
          <button className="photo-lightbox-close" onClick={() => setActivePhoto(null)} aria-label={tamil ? "மூடவும்" : "Close"}>
            <X size={20} />
          </button>
          <img src={activePhoto.src} alt="" className="photo-lightbox-img" />
          <div className="photo-lightbox-caption">
            <span>{tamil ? `புகைப்படம் ${activePhoto.index < 10 ? `0${activePhoto.index}` : activePhoto.index} / ${gallery.length} · மக்கள் சேவைத் தருணங்கள்` : `Photograph ${activePhoto.index < 10 ? `0${activePhoto.index}` : activePhoto.index} / ${gallery.length} · Moments of Public Service`}</span>
          </div>
        </div>
      </div>
    )}
    {activeNews && (
      <div
        className="news-modal-backdrop"
        onClick={() => setActiveNews(null)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-modal-title"
      >
        <div className="news-modal-dialog" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="news-modal-close"
            onClick={() => setActiveNews(null)}
            aria-label={tamil ? "மூடவும்" : "Close"}
          >
            <X size={20} />
          </button>

          {(selectedNewsPhoto || activeNews.image) && (
          <div className="news-modal-image-wrapper">
            <img
              src={selectedNewsPhoto || activeNews.image}
              alt=""
              aria-hidden="true"
              className="news-modal-image-bg"
            />
            <img
              src={selectedNewsPhoto || activeNews.image}
              alt={tamil ? activeNews.altTamil : activeNews.alt}
              className="news-modal-image"
            />
            {activeNews.caption && (
              <span className="news-modal-image-caption">
                {tamil ? activeNews.captionTamil : activeNews.caption}
              </span>
            )}
          </div>
          )}

          <div className="news-modal-body">
            <div className="news-modal-meta-row">
              <span className="news-modal-category-badge">
                {tamil ? activeNews.categoryTamil ?? copy.publicUpdate : activeNews.category ?? copy.publicUpdate}
              </span>
              <span className="news-modal-date-tag">
                {tamil ? activeNews.dateTamil : activeNews.date}
              </span>
            </div>

            <h2 id="news-modal-title" className="news-modal-title">
              {tamil ? activeNews.tamil : activeNews.title}
            </h2>

            <div className="news-modal-content">
              <p>{tamil ? activeNews.summaryTamil : activeNews.summary}</p>
            </div>

            {/* If the news article has multiple photos (Photo Album) */}
            {activeNews.photos && activeNews.photos.length > 1 && (
              <div className="news-modal-gallery-album">
                <div className="news-modal-album-heading">
                  <span>📸 {tamil ? `நிகழ்வின் புகைப்பட ஆவணம் (${activeNews.photos.length} படங்கள்)` : `Event Photo Album (${activeNews.photos.length} Photos)`}</span>
                </div>
                <div className="news-modal-thumbnails">
                  {activeNews.photos.map((photo, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      className={`news-thumb-btn${(selectedNewsPhoto || activeNews.image) === photo ? " is-active" : ""}`}
                      onClick={() => setSelectedNewsPhoto(photo)}
                      title={tamil ? `புகைப்படம் ${pIdx + 1}` : `Photo ${pIdx + 1}`}
                    >
                      <img src={photo} alt="" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="news-modal-footer">
              <button
                type="button"
                className="news-modal-close-btn"
                onClick={() => setActiveNews(null)}
              >
                <span>{tamil ? "மூடவும்" : "Close Article"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Direct Cinema Video Lightbox Modal */}
    {activeVideo && (() => {
      const isPortrait = activeVideo.orientation === "portrait";
      return (
        <div
          className={`video-modal-backdrop${isPortrait ? " is-portrait-modal" : ""}`}
          onClick={() => setActiveVideo(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
        >
          <div
            className={`video-modal-dialog${isPortrait ? " is-portrait-dialog" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="video-modal-close"
              onClick={() => setActiveVideo(null)}
              aria-label={copy.closeVideo}
            >
              <X size={22} />
            </button>

            <div className={`video-modal-player-wrap${isPortrait ? " is-portrait-player" : ""}`}>
              <video
                key={activeVideo.id || activeVideo.videoUrl}
                src={activeVideo.videoUrl}
                controls
                autoPlay
                playsInline
                preload="metadata"
                poster={activeVideo.thumbnail}
                className="video-modal-player"
              >
                Your browser does not support HTML5 direct video playback.
              </video>
            </div>

            <div className="video-modal-body">
              <div className="video-modal-meta-row">
                <span className="video-modal-category-badge">
                  {tamil ? activeVideo.categoryTamil : activeVideo.category}
                </span>
                <span className="video-modal-date-tag">
                  {tamil ? activeVideo.dateTamil : activeVideo.date}
                </span>
                <span className="video-modal-duration-tag">
                  {activeVideo.duration}
                </span>
                {isPortrait && (
                  <span className="video-modal-reel-badge">9:16 Reel</span>
                )}
              </div>

              <h2 id="video-modal-title" className="video-modal-title">
                {tamil ? activeVideo.tamil : activeVideo.title}
              </h2>

              <p className="video-modal-desc">
                {tamil ? activeVideo.descriptionTamil : activeVideo.description}
              </p>

              <div className="video-modal-footer">
                <button
                  type="button"
                  className="video-modal-close-btn"
                  onClick={() => setActiveVideo(null)}
                >
                  <span>{copy.closeVideo}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    })()}

    {/* Floating Back-To-Top Luxury Pill */}
    <button
      type="button"
      className={`floating-back-to-top${showBackToTop ? " is-visible" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={tamil ? "மேலே செல்லவும்" : "Back to top"}
      title={tamil ? "மேலே செல்லவும்" : "Back to top"}
    >
      <ArrowUp size={16} strokeWidth={2.6} />
      <span>{tamil ? "மேலே" : "Top"}</span>
    </button>
  </main>;
}
