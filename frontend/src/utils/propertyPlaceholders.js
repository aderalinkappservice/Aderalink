/**
 * Curated, high-fidelity vector placeholder SVGs for different property categories.
 * Provides distinct, premium architectural designs for:
 * - Homes & Residential
 * - Warehouses & Storage
 * - Cars & Vehicles
 * - Land & Plots
 * - Commercial Spaces & Offices
 * - General Real Estate Fallback
 */

function svgToDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

// 1. HOMES & RESIDENTIAL (Modern architectural villa with terrace and warm ambient glow)
const HOME_PLACEHOLDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="homeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1B2017" />
      <stop offset="50%" stop-color="#242B1F" />
      <stop offset="100%" stop-color="#181C15" />
    </linearGradient>
    <linearGradient id="homeAccent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C8BA9F" />
      <stop offset="100%" stop-color="#E2D7C3" />
    </linearGradient>
    <linearGradient id="glassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#C8BA9F" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#C8BA9F" stop-opacity="0.05" />
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="30%" r="50%">
      <stop offset="0%" stop-color="#C8BA9F" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#C8BA9F" stop-opacity="0" />
    </radialGradient>
  </defs>
  
  <rect width="600" height="400" fill="url(#homeBg)" />
  <circle cx="300" cy="180" r="160" fill="url(#sunGlow)" />
  
  <!-- Architectural grid horizon -->
  <line x1="60" y1="300" x2="540" y2="300" stroke="#C8BA9F" stroke-opacity="0.2" stroke-width="1.5" />
  <line x1="80" y1="312" x2="520" y2="312" stroke="#C8BA9F" stroke-opacity="0.1" stroke-width="1" />

  <!-- Modern Two-Story Villa Silhouette -->
  <!-- Main structure body -->
  <rect x="180" y="160" width="240" height="140" fill="#2A3324" stroke="#C8BA9F" stroke-width="1.8" stroke-opacity="0.5" rx="4" />
  <!-- Upper cantilevered box -->
  <rect x="230" y="110" width="180" height="70" fill="#323C2B" stroke="#C8BA9F" stroke-width="1.8" stroke-opacity="0.6" rx="3" />
  <!-- Sloping architectural roof beam -->
  <polygon points="215,108 425,108 405,96 235,96" fill="url(#homeAccent)" />

  <!-- Villa Balcony Glass & Railing -->
  <rect x="190" y="180" width="100" height="32" fill="url(#glassGrad)" stroke="#C8BA9F" stroke-width="1.2" stroke-opacity="0.4" rx="2" />
  <line x1="190" y1="180" x2="290" y2="180" stroke="#C8BA9F" stroke-width="2" stroke-opacity="0.8" />
  <line x1="215" y1="180" x2="215" y2="212" stroke="#C8BA9F" stroke-width="1" stroke-opacity="0.3" />
  <line x1="240" y1="180" x2="240" y2="212" stroke="#C8BA9F" stroke-width="1" stroke-opacity="0.3" />
  <line x1="265" y1="180" x2="265" y2="212" stroke="#C8BA9F" stroke-width="1" stroke-opacity="0.3" />

  <!-- Upper floor picture window with warm glow -->
  <rect x="250" y="125" width="140" height="42" fill="url(#glassGrad)" stroke="#C8BA9F" stroke-width="1.2" stroke-opacity="0.5" rx="2" />
  <line x1="320" y1="125" x2="320" y2="167" stroke="#C8BA9F" stroke-width="1" stroke-opacity="0.4" />

  <!-- Ground floor entrance door & window -->
  <rect x="310" y="228" width="36" height="72" fill="#1B2017" stroke="#C8BA9F" stroke-width="1.4" stroke-opacity="0.7" rx="2" />
  <circle cx="340" cy="265" r="2" fill="#E2D7C3" />
  <rect x="360" y="228" width="46" height="48" fill="url(#glassGrad)" stroke="#C8BA9F" stroke-width="1" stroke-opacity="0.4" rx="2" />

  <!-- Landscaping accents -->
  <path d="M150,300 C150,270 162,260 172,300 Z" fill="#3D4936" opacity="0.8" />
  <path d="M165,300 C165,278 174,270 182,300 Z" fill="#4B5A42" opacity="0.9" />
  <path d="M428,300 C428,272 438,262 448,300 Z" fill="#3D4936" opacity="0.8" />

  <!-- Elegant Category Badge & Title -->
  <rect x="210" y="336" width="180" height="26" rx="13" fill="#151812" stroke="#C8BA9F" stroke-opacity="0.3" stroke-width="1" />
  <text x="300" y="353" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="#C8BA9F" text-anchor="middle">HOMES &amp; LIVING</text>
</svg>
`;

// 2. WAREHOUSES & STORAGE (Modern high-bay logistics depot with loading bays and truss structure)
const WAREHOUSE_PLACEHOLDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="whBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1A1E1A" />
      <stop offset="50%" stop-color="#222822" />
      <stop offset="100%" stop-color="#171A17" />
    </linearGradient>
    <linearGradient id="whRoof" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#B8A78A" />
      <stop offset="100%" stop-color="#D4C5A9" />
    </linearGradient>
  </defs>

  <rect width="600" height="400" fill="url(#whBg)" />

  <!-- Ground and logistics staging yard lines -->
  <line x1="50" y1="295" x2="550" y2="295" stroke="#B8A78A" stroke-opacity="0.25" stroke-width="2" />
  <line x1="70" y1="310" x2="530" y2="310" stroke="#B8A78A" stroke-opacity="0.12" stroke-width="1" />

  <!-- Main Warehouse Facility Structure -->
  <!-- Roof structure with gable apex -->
  <polygon points="150,165 300,120 450,165 450,295 150,295" fill="#283028" stroke="#B8A78A" stroke-width="2" stroke-opacity="0.6" />
  <polygon points="140,165 300,116 460,165 450,172 300,125 150,172" fill="url(#whRoof)" />

  <!-- Clerestory ventilation / skylight band -->
  <rect x="200" y="152" width="200" height="14" fill="#1A1E1A" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <line x1="240" y1="152" x2="240" y2="166" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.3" />
  <line x1="280" y1="152" x2="280" y2="166" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.3" />
  <line x1="320" y1="152" x2="320" y2="166" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.3" />
  <line x1="360" y1="152" x2="360" y2="166" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.3" />

  <!-- Roll-up Shutter Loading Bays (3 doors) -->
  <!-- Bay 1 -->
  <rect x="180" y="205" width="65" height="90" fill="#1C201C" stroke="#B8A78A" stroke-width="1.5" stroke-opacity="0.5" rx="3" />
  <line x1="180" y1="220" x2="245" y2="220" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="180" y1="235" x2="245" y2="235" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="180" y1="250" x2="245" y2="250" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="180" y1="265" x2="245" y2="265" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="180" y1="280" x2="245" y2="280" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />

  <!-- Bay 2 -->
  <rect x="268" y="205" width="65" height="90" fill="#1C201C" stroke="#B8A78A" stroke-width="1.5" stroke-opacity="0.5" rx="3" />
  <line x1="268" y1="220" x2="333" y2="220" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="268" y1="235" x2="333" y2="235" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="268" y1="250" x2="333" y2="250" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="268" y1="265" x2="333" y2="265" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="268" y1="280" x2="333" y2="280" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />

  <!-- Bay 3 -->
  <rect x="355" y="205" width="65" height="90" fill="#1C201C" stroke="#B8A78A" stroke-width="1.5" stroke-opacity="0.5" rx="3" />
  <line x1="355" y1="220" x2="420" y2="220" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="355" y1="235" x2="420" y2="235" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="355" y1="250" x2="420" y2="250" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="355" y1="265" x2="420" y2="265" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />
  <line x1="355" y1="280" x2="420" y2="280" stroke="#B8A78A" stroke-width="1" stroke-opacity="0.25" />

  <!-- Loading dock bumper edge -->
  <rect x="170" y="291" width="260" height="5" fill="url(#whRoof)" rx="2" />

  <!-- Category Badge -->
  <rect x="195" y="336" width="210" height="26" rx="13" fill="#121512" stroke="#B8A78A" stroke-opacity="0.3" stroke-width="1" />
  <text x="300" y="353" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="#D4C5A9" text-anchor="middle">WAREHOUSE &amp; STORAGE</text>
</svg>
`;

// 3. CARS & VEHICLES (Aerodynamic modern vehicle profile with alloy wheels and road horizon)
const CAR_PLACEHOLDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="carBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#181B1F" />
      <stop offset="50%" stop-color="#23272D" />
      <stop offset="100%" stop-color="#15171A" />
    </linearGradient>
    <linearGradient id="carBody" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C2B297" />
      <stop offset="50%" stop-color="#E2D4BC" />
      <stop offset="100%" stop-color="#B2A083" />
    </linearGradient>
    <radialGradient id="wheelRim" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E2D4BC" />
      <stop offset="60%" stop-color="#60666E" />
      <stop offset="100%" stop-color="#22252A" />
    </radialGradient>
  </defs>

  <rect width="600" height="400" fill="url(#carBg)" />

  <!-- Roadway horizon -->
  <line x1="60" y1="288" x2="540" y2="288" stroke="#C2B297" stroke-opacity="0.25" stroke-width="2" />
  <line x1="80" y1="300" x2="520" y2="300" stroke="#C2B297" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="14,10" />

  <!-- Modern SUV / Sedan Car Profile Silhouette -->
  <!-- Aerodynamic Car Body -->
  <path d="M140,248 L170,205 C185,185 210,165 240,158 L345,158 C380,158 410,175 435,202 L465,225 C478,235 480,248 480,256 L475,260 C465,260 455,242 435,242 C415,242 405,260 395,260 L240,260 C230,260 220,242 200,242 C180,242 170,260 160,260 L145,260 C138,260 135,254 140,248 Z" fill="url(#carBody)" stroke="#E2D4BC" stroke-width="1.5" />

  <!-- Windshield & Side Windows Glass -->
  <path d="M245,166 L335,166 C355,166 375,174 395,195 L420,220 L300,220 L245,220 C230,220 220,200 230,185 Z" fill="#15171A" stroke="#C2B297" stroke-width="1.2" stroke-opacity="0.6" rx="2" />
  <!-- Window divider column -->
  <line x1="318" y1="166" x2="318" y2="220" stroke="#C2B297" stroke-width="2.5" stroke-opacity="0.7" />

  <!-- Headlight and Taillight accents -->
  <polygon points="460,230 478,236 470,242 455,238" fill="#F8FAFC" opacity="0.9" />
  <polygon points="142,246 148,242 152,248 140,252" fill="#EF4444" opacity="0.9" />

  <!-- Front Wheel Assembly -->
  <circle cx="415" cy="260" r="30" fill="#181B1F" stroke="#C2B297" stroke-width="3" stroke-opacity="0.8" />
  <circle cx="415" cy="260" r="19" fill="url(#wheelRim)" />
  <circle cx="415" cy="260" r="6" fill="#181B1F" />
  <line x1="415" y1="243" x2="415" y2="277" stroke="#E2D4BC" stroke-width="1.8" />
  <line x1="398" y1="260" x2="432" y2="260" stroke="#E2D4BC" stroke-width="1.8" />

  <!-- Rear Wheel Assembly -->
  <circle cx="200" cy="260" r="30" fill="#181B1F" stroke="#C2B297" stroke-width="3" stroke-opacity="0.8" />
  <circle cx="200" cy="260" r="19" fill="url(#wheelRim)" />
  <circle cx="200" cy="260" r="6" fill="#181B1F" />
  <line x1="200" y1="243" x2="200" y2="277" stroke="#E2D4BC" stroke-width="1.8" />
  <line x1="183" y1="260" x2="217" y2="260" stroke="#E2D4BC" stroke-width="1.8" />

  <!-- Category Badge -->
  <rect x="210" y="336" width="180" height="26" rx="13" fill="#101214" stroke="#C2B297" stroke-opacity="0.3" stroke-width="1" />
  <text x="300" y="353" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="#E2D4BC" text-anchor="middle">CARS &amp; VEHICLES</text>
</svg>
`;

// 4. LAND & PLOTS (Topographical survey contours, boundary flags, and natural horizon)
const LAND_PLACEHOLDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="landBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1B221B" />
      <stop offset="50%" stop-color="#242E24" />
      <stop offset="100%" stop-color="#161C16" />
    </linearGradient>
    <linearGradient id="landSlope" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3D4D3A" />
      <stop offset="100%" stop-color="#2B3629" />
    </linearGradient>
  </defs>

  <rect width="600" height="400" fill="url(#landBg)" />

  <!-- Horizon sun / coordinates compass marker -->
  <circle cx="300" cy="150" r="45" fill="none" stroke="#C4B79D" stroke-width="1.5" stroke-opacity="0.4" stroke-dasharray="4,4" />
  <circle cx="300" cy="150" r="28" fill="#C4B79D" fill-opacity="0.08" />
  <line x1="300" y1="95" x2="300" y2="205" stroke="#C4B79D" stroke-width="1" stroke-opacity="0.3" />
  <line x1="245" y1="150" x2="355" y2="150" stroke="#C4B79D" stroke-width="1" stroke-opacity="0.3" />

  <!-- Rolling Topographical Terrain Curves -->
  <!-- Far mountain ridgeline -->
  <path d="M50,260 Q180,180 300,210 T550,195 L550,300 L50,300 Z" fill="#2E3A2C" stroke="#C4B79D" stroke-width="1.5" stroke-opacity="0.4" />
  
  <!-- Midground parcel slope with isometric survey boundary grid -->
  <path d="M70,300 Q200,220 330,245 T530,225 L530,300 L70,300 Z" fill="url(#landSlope)" stroke="#C4B79D" stroke-width="1.8" stroke-opacity="0.6" />

  <!-- Survey boundary plot markers & flags -->
  <!-- Flag 1 -->
  <line x1="190" y1="210" x2="190" y2="255" stroke="#C4B79D" stroke-width="2" />
  <polygon points="190,210 216,218 190,226" fill="#C4B79D" />
  
  <!-- Flag 2 -->
  <line x1="390" y1="200" x2="390" y2="245" stroke="#C4B79D" stroke-width="2" />
  <polygon points="390,200 416,208 390,216" fill="#C4B79D" />

  <!-- Perimeter boundary connecting line -->
  <line x1="190" y1="230" x2="390" y2="220" stroke="#E5DAC3" stroke-width="2" stroke-dasharray="6,4" stroke-opacity="0.8" />

  <!-- Land area beacon / beacon pin -->
  <circle cx="290" cy="225" r="7" fill="#C4B79D" />
  <circle cx="290" cy="225" r="14" fill="none" stroke="#C4B79D" stroke-width="1.5" stroke-opacity="0.5" />

  <!-- Category Badge -->
  <rect x="210" y="336" width="180" height="26" rx="13" fill="#131713" stroke="#C4B79D" stroke-opacity="0.3" stroke-width="1" />
  <text x="300" y="353" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="#E5DAC3" text-anchor="middle">LAND &amp; PLOTS</text>
</svg>
`;

// 5. COMMERCIAL & OFFICES (Modern multi-story glass facade and retail storefront)
const COMMERCIAL_PLACEHOLDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="commBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#171A21" />
      <stop offset="50%" stop-color="#202530" />
      <stop offset="100%" stop-color="#14161C" />
    </linearGradient>
    <linearGradient id="commGlass" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#C2B59D" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#C2B59D" stop-opacity="0.08" />
    </linearGradient>
  </defs>

  <rect width="600" height="400" fill="url(#commBg)" />

  <!-- Base plaza pavement line -->
  <line x1="60" y1="295" x2="540" y2="295" stroke="#C2B59D" stroke-opacity="0.25" stroke-width="2" />

  <!-- Commercial Tower Structure -->
  <!-- Tower Body -->
  <rect x="220" y="90" width="160" height="205" fill="#272D3B" stroke="#C2B59D" stroke-width="2" stroke-opacity="0.6" rx="3" />
  
  <!-- Architectural roof crown -->
  <polygon points="210,90 390,90 370,76 230,76" fill="#C2B59D" />

  <!-- Window grid facade (4 columns, 5 floors) -->
  <!-- Floor 4 -->
  <rect x="235" y="105" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="270" y="105" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="305" y="105" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="340" y="105" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />

  <!-- Floor 3 -->
  <rect x="235" y="137" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="270" y="137" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="305" y="137" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="340" y="137" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />

  <!-- Floor 2 -->
  <rect x="235" y="169" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="270" y="169" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="305" y="169" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="340" y="169" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />

  <!-- Floor 1 -->
  <rect x="235" y="201" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="270" y="201" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="305" y="201" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />
  <rect x="340" y="201" width="28" height="24" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.4" rx="2" />

  <!-- Ground Floor Retail Entrance & Canopy -->
  <rect x="215" y="235" width="170" height="6" fill="#C2B59D" rx="2" />
  <rect x="240" y="241" width="120" height="54" fill="url(#commGlass)" stroke="#C2B59D" stroke-width="1.5" rx="2" />
  <line x1="300" y1="241" x2="300" y2="295" stroke="#C2B59D" stroke-width="2" />

  <!-- Adjacent urban silhouette blocks -->
  <rect x="150" y="180" width="60" height="115" fill="#1C212B" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.3" rx="2" />
  <rect x="390" y="160" width="65" height="135" fill="#1C212B" stroke="#C2B59D" stroke-width="1" stroke-opacity="0.3" rx="2" />

  <!-- Category Badge -->
  <rect x="200" y="336" width="200" height="26" rx="13" fill="#111317" stroke="#C2B59D" stroke-opacity="0.3" stroke-width="1" />
  <text x="300" y="353" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="2.5" fill="#DFD2B9" text-anchor="middle">COMMERCIAL &amp; OFFICE</text>
</svg>
`;

// 6. DEFAULT / ALL PROPERTIES
const DEFAULT_PROPERTY_PLACEHOLDER_SVG = HOME_PLACEHOLDER_SVG;

export const HOME_PLACEHOLDER = svgToDataUrl(HOME_PLACEHOLDER_SVG);
export const WAREHOUSE_PLACEHOLDER = svgToDataUrl(WAREHOUSE_PLACEHOLDER_SVG);
export const CAR_PLACEHOLDER = svgToDataUrl(CAR_PLACEHOLDER_SVG);
export const LAND_PLACEHOLDER = svgToDataUrl(LAND_PLACEHOLDER_SVG);
export const COMMERCIAL_PLACEHOLDER = svgToDataUrl(COMMERCIAL_PLACEHOLDER_SVG);
export const DEFAULT_PLACEHOLDER = svgToDataUrl(DEFAULT_PROPERTY_PLACEHOLDER_SVG);

/**
 * Returns the matching curated vector placeholder for any property based on its category or title.
 * @param {string} category 
 * @param {string} title 
 * @returns {string} SVG Data URL
 */
export function getPropertyPlaceholder(category = '', title = '') {
  const normCat = (category || '').toLowerCase().trim();
  const normTitle = (title || '').toLowerCase().trim();
  const combined = `${normCat} ${normTitle}`;

  // 1. Cars & Vehicles
  if (
    normCat === 'cars' ||
    normCat === 'car' ||
    normCat === 'vehicle' ||
    normCat === 'automobile' ||
    combined.includes('car') ||
    combined.includes('vehicle') ||
    combined.includes('toyota') ||
    combined.includes('vitz') ||
    combined.includes('automobile')
  ) {
    return CAR_PLACEHOLDER;
  }

  // 2. Warehouses & Storage
  if (
    normCat === 'warehouse' ||
    normCat === 'warehouses' ||
    normCat === 'storage' ||
    normCat === 'depot' ||
    combined.includes('warehouse') ||
    combined.includes('depot') ||
    combined.includes('storage') ||
    combined.includes('shed')
  ) {
    return WAREHOUSE_PLACEHOLDER;
  }

  // 3. Land & Plots
  if (
    normCat === 'land' ||
    normCat === 'plot' ||
    normCat === 'plots' ||
    combined.includes('land') ||
    combined.includes('plot') ||
    combined.includes('farmland') ||
    combined.includes('acre')
  ) {
    return LAND_PLACEHOLDER;
  }

  // 4. Commercial & Offices
  if (
    normCat === 'commercial' ||
    normCat === 'office' ||
    normCat === 'shop' ||
    normCat === 'retail' ||
    combined.includes('commercial') ||
    combined.includes('office') ||
    combined.includes('shop') ||
    combined.includes('store') ||
    combined.includes('retail') ||
    combined.includes('mall')
  ) {
    return COMMERCIAL_PLACEHOLDER;
  }

  // 5. Homes & Residential (Default standard)
  return HOME_PLACEHOLDER;
}

export default getPropertyPlaceholder;

