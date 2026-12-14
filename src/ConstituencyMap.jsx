import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  ExternalLink,
  Layers,
  RotateCcw,
  Navigation
} from "lucide-react";

// ============================================================
// MADURAI CENTRAL CONSTITUENCY & WARD BOUNDARY COORDINATES
// Assembly Constituency No. 193 - Madurai District, Tamil Nadu
// ============================================================
const CONSTITUENCY_CENTER = [9.9235, 78.1115];

// Perimeter polygon covering Madurai Central (Thathaneri, Arappalayam, Simmakkal, SS Colony,Ellis Nagar, Masi Streets)
const WARD_BOUNDARY_POLYGON = [
  [9.9465, 78.1045], // North: Vilangudi / Thathaneri North
  [9.9410, 78.1225], // North-East: Vaigai North Bank / Simmakkal
  [9.9305, 78.1305], // East: Pechiamman Padithurai / East Masi border
  [9.9145, 78.1285], // South-East: South Chithirai / South Veli St
  [9.9045, 78.1165], // South: Subramaniyapuram / Andalpuram
  [9.9035, 78.0975], // South-West: Sundararajapuram / Ellis Nagar
  [9.9135, 78.0865], // West: Ponmeni / SS Colony
  [9.9265, 78.0855], // West-North: Kochadai / Arasaradi
  [9.9385, 78.0925], // North-West: Arappalayam / Kanagavel Colony
  [9.9465, 78.1045]  // Closed back to Thathaneri
];

// Inner sectors delineating key wards/zones
const SUB_WARD_SECTORS = [
  {
    nameTa: "சிம்மக்கல், மாசி வீதிகள் & நகர மைய வணிக மண்டலம்",
    nameEn: "Simmakkal, Masi Streets & Heritage Commercial Zone",
    coords: [
      [9.9325, 78.1135],
      [9.9315, 78.1265],
      [9.9155, 78.1255],
      [9.9165, 78.1125]
    ]
  },
  {
    nameTa: "தத்தனேரி, ஆரப்பாளையம் & அசோக் நகர் மண்டலம்",
    nameEn: "Thathaneri, Arappalayam & Ashok Nagar Zone",
    coords: [
      [9.9425, 78.0945],
      [9.9425, 78.1115],
      [9.9275, 78.1105],
      [9.9275, 78.0935]
    ]
  },
  {
    nameTa: "எஸ்.எஸ். காலனி, எல்லீஸ் நகர் & சுப்பிரமணியபுரம் மண்டலம்",
    nameEn: "SS Colony, Ellis Nagar & Subramaniyapuram Zone",
    coords: [
      [9.9215, 78.0895],
      [9.9215, 78.1115],
      [9.9055, 78.1105],
      [9.9065, 78.0895]
    ]
  }
];

// ============================================================
// VERIFIED CONSTITUENCY LOCATIONS (MADURAI CENTRAL)
// ============================================================
const WARD_MARKERS = [
  {
    id: "mla-office",
    category: "office",
    categoryTa: "தொகுதி அலுவலகம்",
    categoryEn: "MLA Constituency Office",
    color: "#f59e0b", // Warm Amber
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><line x1="2" y1="21" x2="22" y2="21"/><path d="M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11M12 2L2 7h20L12 2z"/></svg>`,
    titleTa: "மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா எம்.எல்.ஏ அலுவலகம் & மக்கள் மையம்",
    titleEn: "V.M.S. Mustafa MLA Constituency Office & Citizen Hub",
    locationTa: "சிம்மக்கல் / எஸ்.எஸ். காலனி, மதுரை மத்தியம், மதுரை",
    locationEn: "Simmakkal / SS Colony, Madurai Central, Madurai",
    descTa: "பொதுமக்கள் குறைகேட்பு, மனுக்கள் பதிவு, அரசு நலத்திட்ட உதவிகள் மற்றும் தொகுதி வளர்ச்சிப் பணிகளுக்கான தலைமை மையம்.",
    descEn: "Headquarters for citizen grievance redressal, petition registration, and constituency welfare coordination.",
    lat: 9.9252,
    lng: 78.1198,
    isPrimary: true
  },
  {
    id: "hospital-health",
    category: "health",
    categoryTa: "மக்கள் நல்வாழ்வு",
    categoryEn: "Government Hospital",
    color: "#ec4899", // Rose / Pink
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5v14M5 12h14"/></svg>`,
    titleTa: "மதுரை நகர்ப்புற ஆரம்ப சுகாதார & மருத்துவ சேவை மையம் (ஆரப்பாளையம் / தத்தனேரி)",
    titleEn: "Urban Primary Health & Medical Care Center (Arappalayam / Thathaneri)",
    locationTa: "ஆரப்பாளையம் - தத்தனேரி இணைப்பு சாலை, மதுரை மத்தியம்",
    locationEn: "Arappalayam - Thathaneri Link Road, Madurai Central",
    descTa: "அவசர மருத்துவ உதவி, தாய்-சேய் நலப் பிரிவு, தடுப்பூசி சேவைகள் மற்றும் இலவச மருந்து வழங்கும் மையம்.",
    descEn: "Emergency outpatient care, maternal & child wellness desk, immunization services, and government subsidized pharmacy.",
    lat: 9.9318,
    lng: 78.1032
  },
  {
    id: "fire-station",
    category: "fire",
    categoryTa: "தீயணைப்பு & மீட்பு",
    categoryEn: "Fire & Rescue Station",
    color: "#ea580c", // Energetic Blaze Orange / Red
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    titleTa: "மதுரை மத்தியம் தீயணைப்பு & மீட்புப் பணிகள் நிலையம்",
    titleEn: "Madurai Central Fire & Rescue Services Station",
    locationTa: "மேல வெளி வீதி / பெரியார் பேருந்து நிலையம் அருகில், மதுரை (ஹெல்ப்லைன்: 101)",
    locationEn: "West Veli Street / Near Periyar Bus Stand, Madurai (Helpline: 101)",
    descTa: "24/7 அவசர தீயணைப்பு, பேரிடர் மற்றும் விபத்து மீட்புப் பணிகள், நவீன அவசரகால வாகன வசதிகள் மற்றும் பாதுகாப்பு வழிகாட்டல் மையம்.",
    descEn: "24/7 emergency firefighting, disaster and accident rescue operations, modern emergency vehicles, and public safety coordination.",
    lat: 9.9142,
    lng: 78.1112
  },
  {
    id: "eb-office",
    category: "eb",
    categoryTa: "மின்சார வாரியம் (EB)",
    categoryEn: "EB Office (TANGEDCO)",
    color: "#0284c7", // Electric Sky Blue
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    titleTa: "மதுரை மத்திய மின்சார வாரிய அலுவலகம் (TANGEDCO / TNEB EB Office)",
    titleEn: "Madurai Central TANGEDCO Electricity Board (EB) Office",
    locationTa: "அரசரடி / எஸ்.எஸ். காலனி துணை மின்நிலையம், மதுரை (ஹெல்ப்லைன்: 1912)",
    locationEn: "Arasaradi / SS Colony Substation, Madurai (Helpline: 1912)",
    descTa: "புதிய மின் இணைப்பு, மின் கட்டணம் செலுத்துதல், 24/7 மின் விநியோகப் பராமரிப்பு, மின் மாற்றிகள் சீரமைப்பு மற்றும் அவசர மின்தடை புகார்கள் தீர்வு மையம் (மின்னகம்: 94987 94987).",
    descEn: "TANGEDCO section office for new power connections, billing, grid maintenance, transformer services, and 24/7 power outage assistance (Minnagam: 1912).",
    lat: 9.9178,
    lng: 78.0965
  },
  {
    id: "police-safety",
    category: "safety",
    categoryTa: "காவல் & பாதுகாப்பு",
    categoryEn: "Police & Public Safety",
    color: "#7c3aed", // Imperial Purple
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    titleTa: "எஸ்.எஸ். காலனி & திலகர் திடல் காவல் நிலையம் / மகளிர் பாதுகாப்பு மையம்",
    titleEn: "SS Colony & Thilagar Thidal Police Station / Women Safety Hub",
    locationTa: "எஸ்.எஸ். காலனி / மேல மாசி வீதி, மதுரை மத்தியம்",
    locationEn: "SS Colony / West Masi Street, Madurai Central",
    descTa: "24/7 பொதுப் பாதுகாப்பு, மகளிர் உதவி மையம், குற்றத் தடுப்பு பிரிவு மற்றும் நவீன ரோந்து கண்காணிப்பு வலையமைப்பு.",
    descEn: "24/7 public vigilance, women's safety desk, automated patrolling, and modern surveillance.",
    lat: 9.9165,
    lng: 78.1018
  }
];

export default function ConstituencyMap({ tamil = true }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const boundaryLayerRef = useRef(null);
  const lastNavigatedRef = useRef(0);

  const [activeMarker, setActiveMarker] = useState(WARD_MARKERS[0]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [mapType, setMapType] = useState("google"); // "google", "satellite", "clean"
  const [showBoundary, setShowBoundary] = useState(true);

  // Directly open Google Maps directions to the exact coordinates
  const openDirections = (marker) => {
    if (!marker) return;
    const now = Date.now();
    if (now - lastNavigatedRef.current < 600) return;
    lastNavigatedRef.current = now;

    setActiveMarker(marker);

    // Pan map to marker smoothly
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo([marker.lat, marker.lng], {
        animate: true,
        duration: 0.3
      });
    }

    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${marker.lat},${marker.lng}`;

    const isMobile =
      /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) ||
      (typeof window !== "undefined" && window.innerWidth <= 768);

    if (isMobile) {
      window.location.href = directionsUrl;
    } else {
      let win = null;
      try {
        win = window.open(directionsUrl, "_blank", "noopener,noreferrer");
      } catch (err) {
        win = null;
      }
      if (!win || win.closed || typeof win.closed === "undefined") {
        window.location.href = directionsUrl;
      }
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CONSTITUENCY_CENTER,
      zoom: 13,
      minZoom: 11,
      maxZoom: 18,
      zoomControl: false,
      scrollWheelZoom: false
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const boundaryLayer = L.layerGroup().addTo(map);

    markersLayerRef.current = markersLayer;
    boundaryLayerRef.current = boundaryLayer;
    mapInstanceRef.current = map;

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 300);
    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => map.invalidateSize())
      : null;
    if (resizeObserver && mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(resizeTimer);
      if (resizeObserver) resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Base Tile Layer when mapType changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    let tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    let attribution = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';
    let subdomains = "abc";

    if (mapType === "satellite") {
      tileUrl = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      attribution = '&copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri World Imagery</a>';
    } else if (mapType === "clean") {
      tileUrl = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
      attribution = '&copy; <a href="https://carto.com/" target="_blank" rel="noreferrer">CARTO</a>';
      subdomains = "abcd";
    }

    const activeLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution,
      subdomains
    });

    let fallbackApplied = false;
    activeLayer.on("tileerror", () => {
      if (fallbackApplied || !mapInstanceRef.current) return;
      fallbackApplied = true;
      map.removeLayer(activeLayer);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
        attribution: '&copy; <a href="https://carto.com/" target="_blank" rel="noreferrer">CARTO</a>'
      }).addTo(map);
    });

    activeLayer.addTo(map);
  }, [mapType]);

  // Render Constituency Boundary Polygon
  useEffect(() => {
    const boundaryLayer = boundaryLayerRef.current;
    if (!boundaryLayer) return;

    boundaryLayer.clearLayers();

    if (!showBoundary) return;

    // Main Constituency Boundary Polygon
    const mainPolygon = L.polygon(WARD_BOUNDARY_POLYGON, {
      color: "#a4262a",
      weight: 2.8,
      opacity: 0.95,
      fillColor: "#831d20",
      fillOpacity: 0.18,
      smoothFactor: 1,
      interactive: false
    });

    boundaryLayer.addLayer(mainPolygon);

    // Subtle sub-ward sector lines
    SUB_WARD_SECTORS.forEach((sec) => {
      const secPoly = L.polygon(sec.coords, {
        color: "#c2410c",
        dashArray: "4, 6",
        weight: 1.5,
        opacity: 0.65,
        fillColor: "#f97316",
        fillOpacity: 0.05,
        interactive: false
      });
      boundaryLayer.addLayer(secPoly);
    });
  }, [showBoundary, tamil]);

  // Render Markers on Map with Direct Google Maps Click Action
  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!markersLayer || !map) return;

    markersLayer.clearLayers();

    const filtered = selectedCategory === "all"
      ? WARD_MARKERS
      : WARD_MARKERS.filter((m) => m.category === selectedCategory);

    filtered.forEach((m) => {
      const isSelected = activeMarker && activeMarker.id === m.id;
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`;

      const pinHtml = `
        <a
          href="${directionsUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="custom-map-pin ${isSelected ? "is-active" : ""}"
          data-id="${m.id}"
          style="--pin-color: ${m.color}; display: block; text-decoration: none;"
          title="${tamil ? m.titleTa : m.titleEn}"
        >
          <div class="pin-halo"></div>
          <svg class="pin-shape" width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 0C7.611 0 0 7.611 0 17C0 27.5 14.5 40.5 16.2 41.9C16.65 42.27 17.35 42.27 17.8 41.9C19.5 40.5 34 27.5 34 17C34 7.611 26.389 0 17 0Z" fill="${m.color}"/>
            <circle cx="17" cy="16" r="10.5" fill="rgba(0,0,0,0.18)"/>
            <circle cx="17" cy="16" r="12" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>
          </svg>
          <div class="pin-icon-wrap">${m.iconSvg}</div>
        </a>
      `;

      const customIcon = L.divIcon({
        className: "pin-wrapper",
        html: pinHtml,
        iconSize: [34, 42],
        iconAnchor: [17, 42],
        popupAnchor: [0, -42]
      });

      const marker = L.marker([m.lat, m.lng], {
        icon: customIcon,
        zIndexOffset: 1000,
        riseOnHover: true
      });

      marker.bindTooltip(
        tamil
          ? `<strong>${m.titleTa}</strong><br/><span style="color:#fcd34d;">📍 வழிகாட்டலுக்கு கிளிக் செய்க</span>`
          : `<strong>${m.titleEn}</strong><br/><span style="color:#fcd34d;">📍 Click for Directions</span>`,
        {
          sticky: true,
          interactive: false,
          className: "constituency-map-tooltip"
        }
      );

      marker.on("click", (e) => {
        if (e && e.originalEvent) {
          e.originalEvent.stopPropagation();
        }
        openDirections(m);
      });

      markersLayer.addLayer(marker);

      const el = marker.getElement();
      if (el) {
        el.style.cursor = "pointer";
        el.addEventListener("click", (domEvent) => {
          domEvent.stopPropagation();
          openDirections(m);
        });
      }
    });
  }, [selectedCategory, tamil]);

  // Update active pin visual highlight without destroying marker instances
  useEffect(() => {
    const activeId = activeMarker?.id;
    if (!activeId) return;
    document.querySelectorAll(".custom-map-pin").forEach((pinEl) => {
      if (pinEl.getAttribute("data-id") === activeId) {
        pinEl.classList.add("is-active");
      } else {
        pinEl.classList.remove("is-active");
      }
    });
  }, [activeMarker]);

  const handleResetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(CONSTITUENCY_CENTER, 13, {
        animate: true,
        duration: 0.6
      });
    }
  };

  const categories = [
    { id: "all", labelTa: "அனைத்தும்", labelEn: "All Locations" },
    { id: "office", labelTa: "தொகுதி அலுவலகம்", labelEn: "MLA Office" },
    { id: "health", labelTa: "மக்கள் நல்வாழ்வு", labelEn: "Government Hospital" },
    { id: "fire", labelTa: "தீயணைப்பு நிலையம்", labelEn: "Fire Station" },
    { id: "eb", labelTa: "மின்சார வாரியம் (EB)", labelEn: "EB Office (TANGEDCO)" },
    { id: "safety", labelTa: "காவல் & பாதுகாப்பு", labelEn: "Police & Safety" }
  ];

  return (
    <section className="constituency-map-section section-pad" id="ward-map">
      <div className="section-watermark-bg" aria-hidden="true">
        {tamil ? "தொகுதி வரைபடம்" : "CONSTITUENCY"}
      </div>
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {tamil ? "தொகுதி உள்கட்டமைப்பு வரைபடம்" : "Constituency Ward Boundaries"}
          </span>
          <h2>
            {tamil ? "மதுரை மத்திய தொகுதி வரைபடம்." : "Madurai Central Ward Map."}
            <br />
            <em>{tamil ? "வளர்ச்சித் திட்டங்கள் & மக்கள் சேவைகள்" : "Development Works & Public Amenities"}</em>
          </h2>
        </div>
        <p>
          {tamil
            ? "சட்டமன்ற உறுப்பினர் மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா அவர்களின் மதுரை மத்திய சட்டமன்ற தொகுதிக்குட்பட்ட முக்கிய வார்டு எல்லைகள், குடிமக்கள் சேவை மையங்கள், மருத்துவமனை, தீயணைப்பு, மின்சார வாரிய அலுவலகம் (EB Office) மற்றும் காவல் நிலையங்களின் ஒருங்கிணைந்த வரைபடம். எந்தவொரு இடத்தையும் கிளிக் செய்தால் நேரடியாக Google Maps வழிகாட்டல் (Directions) திறக்கும்."
            : "Interactive ward boundary map of Madurai Central Assembly Constituency, Madurai, represented by MLA V.M.S. Mustafa (Madhar Badhurudeen), highlighting key administrative offices, healthcare facilities, fire and rescue station, TANGEDCO EB office, and public safety centers. Click any location to open Google Maps directions directly."}
        </p>
      </div>

      {/* Control Header Strip */}
      <div className="map-toolbar">
        {/* Category Filters */}
        <div className="map-category-pills" role="tablist" aria-label="Map categories">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              className={`category-pill ${selectedCategory === cat.id ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {tamil ? cat.labelTa : cat.labelEn}
            </button>
          ))}
        </div>

        {/* Map Actions & Layer Toggles */}
        <div className="map-actions-row">
          {/* Map Layer Switcher */}
          <div className="map-type-toggle">
            <button
              type="button"
              className={mapType === "google" ? "active" : ""}
              onClick={() => setMapType("google")}
              title="Google Maps Road View"
            >
              🗺️ {tamil ? "வரைபடம்" : "Roadmap"}
            </button>
            <button
              type="button"
              className={mapType === "satellite" ? "active" : ""}
              onClick={() => setMapType("satellite")}
              title="Satellite / Hybrid View"
            >
              🛰️ {tamil ? "செயற்கைக்கோள்" : "Satellite"}
            </button>
            <button
              type="button"
              className={mapType === "clean" ? "active" : ""}
              onClick={() => setMapType("clean")}
              title="Clean Minimalist Map"
            >
              🏛️ {tamil ? "மண்டல வரைபடம்" : "Clean"}
            </button>
          </div>

          <div className="map-button-group">
            <button
              type="button"
              className={`toolbar-btn ${showBoundary ? "active" : ""}`}
              onClick={() => setShowBoundary(!showBoundary)}
              title={tamil ? "தொகுதி எல்லைக் கோடு" : "Toggle Ward Boundary"}
            >
              <Layers size={14} />
              <span>{tamil ? "தொகுதி எல்லை" : "Boundary"}</span>
            </button>

            <button
              type="button"
              className="toolbar-btn"
              onClick={handleResetView}
              title={tamil ? "வரைபடத்தை மையப்படுத்து" : "Reset Map Center"}
            >
              <RotateCcw size={14} />
              <span>{tamil ? "மையப்படுத்து" : "Reset View"}</span>
            </button>

            <a
              href="https://www.google.com/maps/dir/?api=1&destination=9.9235,78.1115"
              target="_blank"
              rel="noopener noreferrer"
              className="toolbar-btn toolbar-btn-gold"
              title={tamil ? "முழு தொகுதிக்கும் Google Maps வழிகாட்டல்" : "Get Directions to Madurai Central on Google Maps"}
            >
              <Navigation size={14} />
              <span>{tamil ? "Google Maps வழிகாட்டல்" : "Open in Google Maps"}</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* Map Interactive Canvas Grid */}
      <div className="map-workspace-grid">
        {/* Leaflet Canvas Container */}
        <div className="map-canvas-wrapper">
          <div ref={mapContainerRef} className="map-canvas" />

          {/* Quick Boundary Badge Overlay */}
          <div className="map-floating-badge">
            <span className="badge-dot"></span>
            <strong>{tamil ? "சட்டமன்ற தொகுதி எண்: 193" : "Constituency No. 193"}</strong>
            <small>{tamil ? "மதுரை மத்தியம் · மதுரை மாவட்டம்" : "Madurai Central · Madurai"}</small>
          </div>
        </div>

        {/* Selected Marker Detail Card */}
        {activeMarker && (
          <aside className="marker-detail-card" aria-label="Selected location details">
            <div className="detail-header" style={{ borderLeftColor: activeMarker.color }}>
              <div className="detail-tag" style={{ background: activeMarker.color }}>
                <span className="detail-tag-icon" dangerouslySetInnerHTML={{ __html: activeMarker.iconSvg }} />
                <span>{tamil ? activeMarker.categoryTa : activeMarker.categoryEn}</span>
              </div>
              <h3>{tamil ? activeMarker.titleTa : activeMarker.titleEn}</h3>
              <p className="detail-location">
                <MapPin size={13} style={{ color: activeMarker.color }} />
                <span>{tamil ? activeMarker.locationTa : activeMarker.locationEn}</span>
              </p>
            </div>

            <p className="detail-body">
              {tamil ? activeMarker.descTa : activeMarker.descEn}
            </p>

            <div className="detail-actions">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activeMarker.lat},${activeMarker.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-nav-btn"
                style={{ background: activeMarker.color }}
                onClick={(e) => {
                  e.preventDefault();
                  openDirections(activeMarker);
                }}
                title={tamil ? `${activeMarker.titleTa} - Google Maps வழிகாட்டல்` : `Get Directions to ${activeMarker.titleEn}`}
              >
                <Navigation size={14} />
                <span>{tamil ? "Google Maps-ல் வழிகாட்டல் பெறுக" : "Get Directions in Google Maps"}</span>
                <ExternalLink size={13} />
              </a>
            </div>

            {/* Quick List of 4 Ward Points - Each directly opens Google Maps Directions */}
            <div className="nearby-list-wrap">
              <span className="nearby-title">
                {tamil ? "தொகுதியின் முக்கிய இடங்கள் (வழிகாட்டல் பெற கிளிக் செய்யவும்)" : "Key Locations in this Ward (Click for Directions)"}
              </span>
              <div className="nearby-scroll">
                {WARD_MARKERS.map((wm) => (
                  <button
                    type="button"
                    key={wm.id}
                    className={`nearby-chip ${activeMarker?.id === wm.id ? "active" : ""}`}
                    onClick={() => openDirections(wm)}
                    title={tamil ? `${wm.titleTa} - Google Maps வழிகாட்டல் பெற கிளிக் செய்க` : `${wm.titleEn} - Click to open Google Maps Directions`}
                  >
                    <span className="chip-dot" style={{ background: wm.color }} />
                    <span className="chip-text">{tamil ? wm.titleTa : wm.titleEn}</span>
                    <Navigation size={12} className="chip-nav-icon" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Ward Highlights Strip Below Map */}
      <div className="ward-stats-strip">
        <div className="ward-stat-item">
          <small>{tamil ? "சட்டமன்ற தொகுதி" : "Constituency"}</small>
          <strong>{tamil ? "193 - மதுரை மத்தியம்" : "193 - Madurai Central"}</strong>
          <span>{tamil ? "மதுரை மாவட்டம் · தமிழ்நாடு" : "Madurai District · Tamil Nadu"}</span>
        </div>
        <div className="ward-stat-separator" />
        <div className="ward-stat-item">
          <small>{tamil ? "வாக்குச்சாவடிகள்" : "Polling Stations"}</small>
          <strong>239 {tamil ? "வாக்குச்சாவடிகள்" : "Booths"}</strong>
          <span>{tamil ? "1.99 லட்சம்+ வாக்காளர்களுக்கு சேவை" : "Serving 1.99L+ voters across wards"}</span>
        </div>
        <div className="ward-stat-separator" />
        <div className="ward-stat-item">
          <small>{tamil ? "முக்கிய பகுதிகள்" : "Major Localities"}</small>
          <strong>{tamil ? "தத்தனேரி · ஆரப்பாளையம் · சிம்மக்கல்" : "Thathaneri · Arappalayam · Simmakkal"}</strong>
          <span>{tamil ? "எஸ்.எஸ். காலனி · எல்லீஸ் நகர் · மாசி வீதிகள்" : "SS Colony · Ellis Nagar · Masi Streets"}</span>
        </div>
        <div className="ward-stat-separator" />
        <div className="ward-stat-item">
          <small>{tamil ? "மக்கள் நலன் & திட்டங்கள்" : "Public Mandate"}</small>
          <strong>{tamil ? "அடிப்படை வசதிகள் & நகர மேம்பாடு" : "Civic Amenities & Urban Renewal"}</strong>
          <span>{tamil ? "முழுமையான வளர்ச்சிப் பணிகள்" : "Comprehensive regional development"}</span>
        </div>
      </div>
    </section>
  );
}
