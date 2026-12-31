/* Michael Hughes, 2026. YOU DON’T KNOW Φ v0.2.0. See LICENSE. */
(()=>{
"use strict";
const sources={
 moon:["NASA — Apollo 11","https://www.nasa.gov/learning-resources/for-kids-and-students/what-was-the-apollo-program-grades-k-4/"],
 apollo:["NASA — Apollo 11 mission data","https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html"],
 planet:["NASA — Planets","https://science.nasa.gov/solar-system/planets/"],
 venus:["NASA — Venus","https://science.nasa.gov/venus/venus-facts/"],
 mercury:["NASA — Mercury","https://science.nasa.gov/mercury/facts/"],
 jupiter:["NASA — Jupiter","https://science.nasa.gov/jupiter/jupiter-facts/"],
 apple:["Computer History Museum — 1977","https://www.computerhistory.org/timeline/1977/"],
 ibm:["Computer History Museum — 1981","https://www.computerhistory.org/timeline/1981/"],
 web:["CERN — Birth of the Web","https://home.cern/science/computing/the-birth-of-the-web/"],
 net:["Computer History Museum — Fairchildren","https://computerhistory.org/fairchildren/"],
 win:["Computer History Museum — Windows 95","https://www.computerhistory.org/tdih/august/24/"],
 pac:["The Strong — Pac-Man","https://www.museumofplay.org/games/pac-man/"],
 tetris:["The Strong — Tetris","https://www.museumofplay.org/games/tetris/"],
 cube:["The Strong — Rubik's Cube","https://www.museumofplay.org/toys/rubiks-cube/"],
 tape:["Library of Congress — Audio formats","https://www.loc.gov/programs/national-recording-preservation-plan/tools-and-resources/vintage-audio-formats-and-equiment-information/guide-to-vintage-audio-formats/"],
 beatles:["Rock & Roll Hall of Fame — Beatles on Ed Sullivan","https://catalog.rockhall.com/rrhof-ais/Details/fullCatalogue/200024711"],
 tv:["Smithsonian — Color television","https://www.americanhistory.si.edu/explore/stories/pay-attention-man-television-screen"],
 phonograph:["Library of Congress — Recording timeline","https://www.loc.gov/programs/national-recording-preservation-plan/tools-and-resources/historical-background/timeline/"],
 math:["Direct calculation",null]};
const rows=[
["classic","Living room legends","Which band made its historic American TV debut on Ed Sullivan in February 1964?","The Beatles","The Beach Boys","The Monkees","The Rolling Stones","The Beatles appeared on February 9, 1964.","beatles"],
["classic","Space age","Which mission first landed humans on the Moon?","Apollo 11","Gemini 12","Apollo 8","Mercury 7","Apollo 11 landed in July 1969.","moon"],
["classic","Sound booth","Who developed a tinfoil phonograph in 1877?","Thomas Edison","Nikola Tesla","Guglielmo Marconi","James Watt","Edison's design could record and reproduce sound.","phonograph"],
["classic","Plastic fantastic","In which decade was the original Magic Cube puzzle invented?","1970s","1950s","1960s","1990s","Ernő Rubik constructed his cube in 1974.","cube"],
["classic","Analog ambitions","What recording medium is inside a compact cassette?","Magnetic tape","Laser disc","Wax cylinder","Punched paper","Cassette tape is magnetic media wound between reels.","tape"],
["classic","Living room legends","Which film became a recurring TV tradition after its return to television in 1959?","The Wizard of Oz","Mary Poppins","The Sound of Music","E.T.","The Smithsonian documents its return and recurring broadcasts.","tv"],
["classic","Early silicon","Which home computer designed by Steve Wozniak debuted in 1977?","Apple II","Macintosh","IBM PC","Commodore 64","The Apple II was a 1977 release.","apple"],
["classic","Sound booth","The compact cassette format began in which decade?","1960s","1930s","1980s","1990s","The Library of Congress dates it to 1963.","tape"],
["classic","Space age","What was Apollo 11's lunar module called?","Eagle","Falcon","Raven","Phoenix","Eagle was the lander.","apollo"],
["classic","Plastic fantastic","What was the original name of Rubik's puzzle?","Magic Cube","Color Clock","Mind Box","Six-Sided Circus","It was originally called the Magic Cube.","cube"],
["digital","Arcade archaeology","Which game from 1980 featured a hungry yellow maze explorer?","Pac-Man","Asteroids","Q*bert","Space Invaders","Toru Iwatani created Pac-Man in 1980.","pac"],
["digital","Arcade archaeology","Which 1989 handheld was packaged with Tetris in major markets?","Game Boy","Game Gear","PlayStation Portable","Nintendo DS","Tetris accompanied the Game Boy debut in 1989.","tetris"],
["digital","Dial-up decade","Who invented the World Wide Web at CERN?","Tim Berners-Lee","Steve Jobs","Linus Torvalds","Bill Gates","Berners-Lee invented the Web in 1989.","web"],
["digital","Desktop drama","Windows 95 shipped in which year? Yes, this is a real question.","1995","1993","1996","1998","Windows 95 shipped August 24, 1995.","win"],
["digital","Search history","Which search engine began as BackRub?","Google","Yahoo!","Bing","Ask Jeeves","Larry Page and Sergey Brin worked on BackRub before Google.","net"],
["digital","Arcade archaeology","When did Alexey Pajitnov create Tetris?","1984","1974","1994","2004","Pajitnov adapted a shape puzzle in 1984.","tetris"],
["digital","Desktop drama","What operating system did Microsoft supply for the original IBM PC?","MS-DOS","Windows XP","macOS","Android","The IBM PC launched with Microsoft's disk operating system.","ibm"],
["digital","Dot-com diary","Which online auction site began as AuctionWeb in 1995?","eBay","Amazon","Etsy","Craigslist","AuctionWeb became eBay.","net"],
["digital","Dial-up decade","Where was the world's first website hosted?","CERN","NASA","Bell Labs","MIT","CERN hosted the first website on a NeXT computer.","web"],
["digital","Silicon spotlight","Which graphics company was co-founded by Jensen Huang in 1993?","Nvidia","Intel","AMD","IBM","The Computer History Museum documents Nvidia's founding in 1993.","net"],
["general","Cosmic conundrums","Which planet is the hottest in our solar system?","Venus","Mercury","Mars","Jupiter","Venus's dense atmosphere traps heat.","venus"],
["general","Cosmic conundrums","Which planet is both the smallest and nearest the Sun?","Mercury","Venus","Earth","Mars","Mercury is the smallest and nearest to the Sun.","mercury"],
["general","Cosmic conundrums","Which planet is the largest?","Jupiter","Neptune","Saturn","Uranus","Jupiter is the largest planet.","jupiter"],
["general","Cosmic conundrums","Pluto was reclassified in 2006 as what?","A dwarf planet","A moon","A comet","An asteroid","The IAU classified Pluto as a dwarf planet.","planet"],
["general","Altermath","Three records cost 9 points each. Sell them for 36 total. Profit?","9 points","18 points","27 points","63 points","36 − 3 × 9 = 9.","math"],
["general","Altermath","3, 6, 12, 24. Each number doubles. Next?","48","36","42","96","24 × 2 = 48.","math"],
["general","Altermath","How many corners do three separate cubes have altogether?","24","18","12","36","Each cube has 8: 3 × 8 = 24.","math"],
["general","Altermath","At 120 BPM, how many beats happen in 15 seconds?","30","15","60","120","120 × 15/60 = 30.","math"],
["general","Altermath","At exactly 3:00, what's the smaller angle between clock hands?","90 degrees","45 degrees","120 degrees","180 degrees","360° / 4 = 90°.","math"],
["general","Altermath","Nine coffee cups in a square. Remove the center cup. How many remain?","8","6","7","9","9 − 1 = 8. No decaf loopholes.","math"]];
Object.assign(sources,{
  "retro": [
    "Computer History Museum — technology history (background)",
    "https://www.computerhistory.org/timeline/"
  ],
  "record": [
    "Library of Congress — sound recording formats (background)",
    "https://www.loc.gov/programs/national-recording-preservation-plan/tools-and-resources/vintage-audio-formats-and-equiment-information/guide-to-vintage-audio-formats/"
  ],
  "walkman": [
    "Sony — personal audio milestones",
    "https://www.sony.com/en/SonyInfo/CorporateInfo/History/sonyhistory-e.html"
  ],
  "audio": [
    "OpenStax — physics of sound (background)",
    "https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves"
  ],
  "network": [
    "Cloudflare — networking learning center (background)",
    "https://www.cloudflare.com/learning/network-layer/"
  ],
  "tech": [
    "Computer History Museum — computing history (background)",
    "https://www.computerhistory.org/timeline/"
  ],
  "space": [
    "NASA — solar system facts (background)",
    "https://science.nasa.gov/solar-system/solar-system-facts/"
  ],
  "science": [
    "OpenStax — physics (background)",
    "https://openstax.org/details/books/physics"
  ],
  "chem": [
    "OpenStax — chemistry (background)",
    "https://openstax.org/details/books/chemistry-2e"
  ],
  "biology": [
    "OpenStax — biology (background)",
    "https://openstax.org/details/books/biology-2e"
  ],
  "geo": [
    "Britannica — geography and travel (background)",
    "https://www.britannica.com/browse/Geography-Travel"
  ],
  "culture": [
    "Britannica — arts and culture (background)",
    "https://www.britannica.com/browse/Arts-Culture"
  ],
  "art": [
    "Louvre — Mona Lisa",
    "https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana"
  ]
});
const originalBank=rows.map((r,i)=>({id:"q"+(i+1),pack:"original",era:r[0],category:r[1],prompt:r[2],answer:r[3],choices:r.slice(3,7),fact:r[7],source:sources[r[8]]}));
const packData=[
  {
    "id": "rewind",
    "name": "Rewind & Replay",
    "description": "Retro technology, games and analog nostalgia",
    "rows": [
      [
        "What does VHS stand for?",
        "Video Home System",
        "Visual Hi-Fi Standard",
        "Video Handheld Storage",
        "Virtual Home Screen",
        "VHS stands for Video Home System.",
        "retro"
      ],
      [
        "What device turns a vinyl record's groove into an electrical signal?",
        "Cartridge",
        "Capstan",
        "Flywheel",
        "Transformer",
        "The stylus and cartridge convert groove motion into a signal.",
        "record"
      ],
      [
        "What was the primary storage technology inside a floppy disk?",
        "Magnetic recording",
        "Laser-etched glass",
        "Flash memory",
        "A mechanical punched card",
        "A floppy disk stores data magnetically on a flexible disk.",
        "retro"
      ],
      [
        "Which company introduced the original Walkman?",
        "Sony",
        "Philips",
        "Panasonic",
        "Atari",
        "Sony introduced the portable Walkman cassette player.",
        "walkman"
      ],
      [
        "What did CRT stand for on a classic television?",
        "Cathode-ray tube",
        "Color raster technology",
        "Coaxial reception terminal",
        "Compact radio tuner",
        "A CRT uses an electron beam to excite a phosphor-coated screen.",
        "retro"
      ],
      [
        "Which physical medium was commonly used for 8-track cartridges?",
        "Magnetic tape",
        "Optical glass",
        "Vinyl grooves",
        "Solid-state memory",
        "An 8-track cartridge contains a continuous loop of magnetic tape.",
        "tape"
      ],
      [
        "What does a modem do in traditional dial-up networking?",
        "Modulates and demodulates signals",
        "Measures monitor brightness",
        "Moves disk heads",
        "Mixes stereo channels",
        "The word modem combines modulator and demodulator.",
        "retro"
      ],
      [
        "Which video game console manufacturer created the Genesis, also called Mega Drive?",
        "Sega",
        "Nintendo",
        "Sony",
        "Commodore",
        "The Genesis is Sega's North American name for the Mega Drive.",
        "retro"
      ],
      [
        "What color is the classic original Game Boy display often described as?",
        "Greenish monochrome",
        "Full-color RGB",
        "Pure red",
        "Blue and yellow",
        "The original Game Boy used a non-backlit monochrome LCD.",
        "retro"
      ],
      [
        "What does CD stand for?",
        "Compact disc",
        "Computer drive",
        "Crystal data",
        "Continuous drum",
        "A compact disc is an optical storage format.",
        "record"
      ],
      [
        "In a film camera, what material records the image?",
        "Light-sensitive film",
        "Magnetic disk",
        "Liquid crystal display",
        "Speakers",
        "Photographic film uses light-sensitive material to capture an image.",
        "retro"
      ],
      [
        "What is a rabbit-ear antenna named for?",
        "Its two projecting rods",
        "Its white plastic case",
        "Its magnetic field",
        "Its circular base",
        "Two adjustable rods resemble rabbit ears.",
        "retro"
      ],
      [
        "Which record speed is commonly associated with a 12-inch LP album?",
        "33⅓ RPM",
        "78 RPM",
        "120 RPM",
        "9 RPM",
        "Most modern LP albums play at 33⅓ revolutions per minute.",
        "record"
      ],
      [
        "Which device copies a printed page using light and toner in many offices?",
        "Photocopier",
        "Oscilloscope",
        "Cassette deck",
        "Plotter pen",
        "An electrophotographic copier forms and transfers a toner image.",
        "retro"
      ],
      [
        "What was used to rewind a cassette by hand when the batteries died?",
        "A pencil or pen",
        "A magnet",
        "A laser pointer",
        "A floppy disk",
        "A pencil fitting the reel hub can turn it manually. Monday has no further comment.",
        "tape"
      ],
      [
        "What kind of signal did an AM radio receive?",
        "Amplitude-modulated",
        "Amplitude-measured",
        "Analog-multiplexed only",
        "Audio-memory",
        "AM denotes amplitude modulation of a carrier.",
        "retro"
      ],
      [
        "Which optical disc format was widely used for home movies before Blu-ray?",
        "DVD",
        "Cassette",
        "VHS tape",
        "8-track",
        "DVD is an optical disc format widely used for video.",
        "record"
      ],
      [
        "Which of these is an input device for an arcade cabinet?",
        "Joystick",
        "Speaker",
        "Picture tube",
        "Power transformer",
        "A joystick sends player directional input.",
        "retro"
      ]
    ]
  },
  {
    "id": "bounce",
    "name": "More Bounce Music Lab",
    "description": "DJ gear, rhythm, sound and dancefloor math",
    "rows": [
      [
        "What does BPM measure in music?",
        "Beats per minute",
        "Bass per meter",
        "Bars per microphone",
        "Bits per measure",
        "BPM describes the rate of the beat.",
        "audio"
      ],
      [
        "How many beats are in eight bars of 4/4 time?",
        "32",
        "16",
        "24",
        "64",
        "Eight bars times four beats per bar equals 32.",
        "math"
      ],
      [
        "What does a DJ crossfader generally blend?",
        "Two audio channels",
        "Two monitor resolutions",
        "Two light bulbs",
        "Two microphone stands",
        "A crossfader controls the relative levels of two channels.",
        "audio"
      ],
      [
        "Which frequency range is commonly called sub-bass?",
        "Very low frequencies",
        "Very high ultrasonic frequencies",
        "Only vocal consonants",
        "Exactly 1 kHz",
        "Sub-bass refers to very low audio frequencies.",
        "audio"
      ],
      [
        "What happens to frequency when a pitch rises one octave?",
        "It doubles",
        "It halves",
        "It triples",
        "It stays fixed",
        "An octave corresponds to a 2:1 frequency ratio.",
        "math"
      ],
      [
        "At 128 BPM, how many beats occur in 30 seconds?",
        "64",
        "128",
        "32",
        "96",
        "128 × 30/60 equals 64 beats.",
        "math"
      ],
      [
        "Which control reduces low bass frequencies on a mixer?",
        "Low EQ",
        "Pan",
        "Gain meter",
        "Cue light",
        "A low-frequency equalizer adjusts bass content.",
        "audio"
      ],
      [
        "Which device converts sound pressure into an electrical signal?",
        "Microphone",
        "Loudspeaker",
        "Crossfader",
        "Subwoofer enclosure",
        "A microphone is an electroacoustic input transducer.",
        "audio"
      ],
      [
        "What does stereo audio use?",
        "Two channels",
        "Exactly four channels",
        "No channels",
        "One channel only",
        "Stereo typically uses separate left and right channels.",
        "audio"
      ],
      [
        "What's the name for a short repeating musical segment?",
        "Loop",
        "Fade-out",
        "Silence",
        "Meter peak",
        "A loop repeats a segment, phrase or pattern.",
        "audio"
      ],
      [
        "What does a compressor generally reduce above its threshold?",
        "Dynamic range",
        "Sample rate",
        "Track length",
        "Speaker resistance",
        "Compression reduces the level of signals above a threshold.",
        "audio"
      ],
      [
        "What is clipping in a digital audio signal?",
        "Peaks exceed the representable range",
        "The tempo decreases",
        "The channels reverse",
        "The microphone disconnects",
        "Digital clipping truncates waveform peaks beyond the available range.",
        "audio"
      ],
      [
        "How long are 16 beats at 120 BPM?",
        "8 seconds",
        "4 seconds",
        "12 seconds",
        "16 seconds",
        "120 BPM is two beats per second, so 16 beats take eight seconds.",
        "math"
      ],
      [
        "Which percussion instrument typically provides the low-end pulse in dance music?",
        "Kick drum",
        "Hi-hat",
        "Triangle",
        "Tambourine",
        "The kick drum commonly anchors the rhythm's low end.",
        "audio"
      ],
      [
        "What is the purpose of a cue channel in DJ headphones?",
        "Preview a track before playing it",
        "Erase a track",
        "Change the audience's volume only",
        "Send video to a projector",
        "Cue monitoring lets a DJ preview audio privately.",
        "audio"
      ],
      [
        "How many beats occur in three minutes at 160 BPM?",
        "480",
        "320",
        "160",
        "640",
        "160 × 3 equals 480 beats.",
        "math"
      ],
      [
        "Which effect creates repeated delayed copies of sound?",
        "Echo",
        "Noise gate",
        "High-pass filter",
        "Hard pan",
        "An echo produces audible delayed repetitions.",
        "audio"
      ],
      [
        "What is the period of a 50 Hz tone?",
        "20 milliseconds",
        "50 milliseconds",
        "2 seconds",
        "100 milliseconds",
        "1/50 seconds = 0.02 seconds = 20 milliseconds.",
        "math"
      ]
    ]
  },
  {
    "id": "network",
    "name": "WaveLab Network Ops",
    "description": "Networking, computer hardware and field-tech knowledge",
    "rows": [
      [
        "Which protocol automatically assigns IP configuration to clients?",
        "DHCP",
        "SMTP",
        "FTP",
        "NTP",
        "DHCP supplies IP configuration such as addresses and gateways.",
        "network"
      ],
      [
        "What does DNS normally translate hostnames into?",
        "IP addresses",
        "MAC addresses only",
        "Passwords",
        "File extensions",
        "DNS resolves names to records including IP addresses.",
        "network"
      ],
      [
        "Which layer-two device forwards Ethernet frames using MAC addresses?",
        "Switch",
        "Modem only",
        "Monitor",
        "UPS",
        "An Ethernet switch learns MAC addresses to forward frames.",
        "network"
      ],
      [
        "How many bits are in an IPv4 address?",
        "32",
        "16",
        "64",
        "128",
        "IPv4 addresses are 32 bits long.",
        "network"
      ],
      [
        "How many bits are in an IPv6 address?",
        "128",
        "32",
        "48",
        "256",
        "IPv6 uses 128-bit addresses.",
        "network"
      ],
      [
        "Which connector type is commonly called RJ45 for twisted-pair Ethernet?",
        "8P8C",
        "USB-C",
        "BNC",
        "HDMI",
        "Common Ethernet modular plugs are 8-position, 8-contact connectors.",
        "network"
      ],
      [
        "Which command commonly checks IP reachability with ICMP echo?",
        "ping",
        "mkdir",
        "format",
        "rename",
        "Ping commonly uses ICMP echo requests and replies.",
        "network"
      ],
      [
        "What does PoE deliver over compatible Ethernet cabling?",
        "Power and data",
        "Only analog sound",
        "Only video",
        "Fiber light",
        "Power over Ethernet supplies power alongside data.",
        "network"
      ],
      [
        "Which protocol normally encrypts HTTP traffic?",
        "TLS",
        "ARP",
        "DHCP",
        "TFTP",
        "HTTPS carries HTTP over TLS.",
        "network"
      ],
      [
        "What is the job of a default gateway?",
        "Forward traffic to other networks",
        "Store browser bookmarks",
        "Cool the CPU",
        "Assign file names",
        "A default gateway forwards packets when no more-specific route exists.",
        "network"
      ],
      [
        "Which address is the standard IPv4 loopback host address?",
        "127.0.0.1",
        "8.8.8.8",
        "192.0.2.1",
        "255.255.255.255",
        "127.0.0.1 refers to the local host.",
        "network"
      ],
      [
        "What does VLAN stand for?",
        "Virtual local area network",
        "Variable line audio node",
        "Verified Linux access number",
        "Video link adapter network",
        "VLANs logically separate layer-two networks.",
        "network"
      ],
      [
        "What is an optical fiber primarily made to carry?",
        "Light signals",
        "Water",
        "Copper current only",
        "Radioactive particles",
        "Fiber-optic communication transmits light through a waveguide.",
        "network"
      ],
      [
        "Which tool is useful for checking continuity and wire map in a copper cable?",
        "Cable tester",
        "Paint roller",
        "Thermometer",
        "HDMI splitter",
        "A cable tester can identify continuity and wiring faults.",
        "network"
      ],
      [
        "Which storage type has no moving mechanical parts?",
        "SSD",
        "Hard disk drive",
        "Tape reel",
        "Floppy drive",
        "Solid-state drives store information electronically.",
        "tech"
      ],
      [
        "What does RAM primarily provide?",
        "Working memory",
        "Permanent power",
        "Airflow",
        "Network routing",
        "RAM holds data and instructions being actively used.",
        "tech"
      ],
      [
        "What does UPS stand for in a network closet?",
        "Uninterruptible power supply",
        "Universal packet switch",
        "User port system",
        "Unified processor socket",
        "A UPS provides backup power during a power interruption.",
        "tech"
      ],
      [
        "What makes a full-duplex link different from a half-duplex link?",
        "Simultaneous transmission and reception",
        "No data transmission",
        "Only broadcast packets",
        "It has no physical medium",
        "Full duplex permits transmission in both directions at the same time.",
        "network"
      ]
    ]
  },
  {
    "id": "cosmic",
    "name": "Cosmos & Curious Matter",
    "description": "Space, physics, chemistry and the natural world",
    "rows": [
      [
        "Which star is closest to Earth?",
        "The Sun",
        "Sirius",
        "Polaris",
        "Betelgeuse",
        "Earth orbits the Sun, our nearest star.",
        "space"
      ],
      [
        "What is the name for a galaxy containing our solar system?",
        "Milky Way",
        "Andromeda",
        "Whirlpool",
        "Sombrero",
        "Our solar system resides within the Milky Way galaxy.",
        "space"
      ],
      [
        "Which planet is famous for its especially prominent rings?",
        "Saturn",
        "Earth",
        "Mars",
        "Mercury",
        "Saturn has a spectacular system of rings.",
        "planet"
      ],
      [
        "What causes the ordinary day-night cycle on Earth?",
        "Earth's rotation",
        "The Moon's phases",
        "Earth's magnetic poles",
        "The Sun orbiting Earth",
        "Earth rotates about its axis.",
        "space"
      ],
      [
        "What force keeps planets in orbit around the Sun?",
        "Gravity",
        "Friction",
        "Nuclear fusion alone",
        "Air pressure",
        "Gravity supplies the attraction that bends orbital trajectories.",
        "space"
      ],
      [
        "What phase of matter has a fixed volume but takes the shape of its container?",
        "Liquid",
        "Gas",
        "Plasma",
        "Vacuum",
        "Liquids keep approximately fixed volume while conforming to their container.",
        "science"
      ],
      [
        "What is the chemical symbol for oxygen?",
        "O",
        "Ox",
        "Og",
        "Oy",
        "The element oxygen is represented by O.",
        "chem"
      ],
      [
        "Which gas is most abundant in dry Earth's atmosphere?",
        "Nitrogen",
        "Oxygen",
        "Carbon dioxide",
        "Argon",
        "Nitrogen makes up about 78% of dry atmospheric air.",
        "science"
      ],
      [
        "Which process powers the Sun's energy production?",
        "Nuclear fusion",
        "Combustion of coal",
        "Evaporation",
        "Nuclear fission of uranium",
        "Fusion of hydrogen nuclei releases energy in the Sun.",
        "space"
      ],
      [
        "What is the approximate speed of light in a vacuum?",
        "300,000 km/s",
        "300 km/s",
        "3,000 km/s",
        "30 km/s",
        "The exact defined speed is 299,792,458 meters per second.",
        "science"
      ],
      [
        "What does a thermometer measure?",
        "Temperature",
        "Pressure",
        "Electric current",
        "Distance",
        "Temperature describes thermal state.",
        "science"
      ],
      [
        "Which organ pumps blood around the human body?",
        "Heart",
        "Lung",
        "Liver",
        "Kidney",
        "The heart circulates blood through the cardiovascular system.",
        "biology"
      ],
      [
        "What is the basic structural unit of living organisms?",
        "Cell",
        "Planet",
        "Atom of gold",
        "Cloud",
        "Cells are the fundamental units of life.",
        "biology"
      ],
      [
        "What gas do plants use in photosynthesis as a carbon source?",
        "Carbon dioxide",
        "Helium",
        "Neon",
        "Argon",
        "Photosynthesis fixes carbon dioxide into organic molecules.",
        "biology"
      ],
      [
        "What form of energy does a moving object possess?",
        "Kinetic energy",
        "Chemical potential only",
        "Thermal radiation only",
        "No energy",
        "Kinetic energy depends on motion.",
        "science"
      ],
      [
        "What is the pH of pure water at 25 °C approximately?",
        "7",
        "0",
        "14",
        "3",
        "At 25 °C neutral pure water has a pH close to 7.",
        "chem"
      ],
      [
        "What is a lunar eclipse caused by?",
        "Earth's shadow falling on the Moon",
        "The Moon blocking sunlight from Earth",
        "Mars crossing the Sun",
        "The Sun switching off",
        "A lunar eclipse happens when Earth lies between the Sun and Moon.",
        "space"
      ],
      [
        "What geological phenomenon is measured using seismometers?",
        "Seismic waves",
        "Ocean salt content",
        "Sunlight duration",
        "Wind direction",
        "Seismometers measure ground motion from seismic waves.",
        "science"
      ]
    ]
  },
  {
    "id": "altermath",
    "name": "Altermath Arcade",
    "description": "Numbers, geometry, logic and pattern challenges",
    "rows": [
      [
        "What is 369 divided by 9?",
        "41",
        "39",
        "36",
        "49",
        "9 × 41 = 369.",
        "math"
      ],
      [
        "What is the next term in 1, 1, 2, 3, 5, 8?",
        "13",
        "11",
        "16",
        "21",
        "Each Fibonacci term is the sum of the previous two.",
        "math"
      ],
      [
        "What is 25% of 360?",
        "90",
        "120",
        "45",
        "180",
        "360 ÷ 4 = 90.",
        "math"
      ],
      [
        "How many degrees are in a full rotation?",
        "360",
        "180",
        "90",
        "720",
        "A full turn is 360 degrees.",
        "math"
      ],
      [
        "What is the area of a rectangle measuring 6 by 9 units?",
        "54 square units",
        "30 square units",
        "15 square units",
        "36 square units",
        "Area is length times width: 6 × 9 = 54.",
        "math"
      ],
      [
        "Which number is prime?",
        "29",
        "27",
        "21",
        "33",
        "29 has only 1 and 29 as positive divisors.",
        "math"
      ],
      [
        "What is the square root of 144?",
        "12",
        "14",
        "72",
        "11",
        "12² = 144.",
        "math"
      ],
      [
        "What is 3 cubed?",
        "27",
        "9",
        "81",
        "6",
        "3³ = 3 × 3 × 3 = 27.",
        "math"
      ],
      [
        "If a coin is fair, what is the probability of heads?",
        "1/2",
        "1/3",
        "1/4",
        "1",
        "A fair coin has two equally likely outcomes.",
        "math"
      ],
      [
        "What is the hypotenuse of a right triangle with legs 3 and 4?",
        "5",
        "7",
        "12",
        "6",
        "3² + 4² = 25, so the hypotenuse is 5.",
        "math"
      ],
      [
        "How many faces does a cube have?",
        "6",
        "8",
        "12",
        "4",
        "A cube has six square faces.",
        "math"
      ],
      [
        "What is the sum of the interior angles of a Euclidean triangle?",
        "180 degrees",
        "360 degrees",
        "90 degrees",
        "270 degrees",
        "The angles of a plane triangle add to 180 degrees.",
        "math"
      ],
      [
        "Which number is the additive identity?",
        "0",
        "1",
        "-1",
        "2",
        "Adding zero leaves a number unchanged.",
        "math"
      ],
      [
        "What is the multiplicative identity for real numbers?",
        "1",
        "0",
        "-1",
        "10",
        "Multiplying by one leaves a real number unchanged.",
        "math"
      ],
      [
        "Which is the decimal representation of 3/8?",
        "0.375",
        "0.38",
        "0.625",
        "0.25",
        "3 ÷ 8 = 0.375.",
        "math"
      ],
      [
        "If 9 workers each handle 3 tickets, how many tickets are handled?",
        "27",
        "12",
        "36",
        "18",
        "9 × 3 = 27 tickets.",
        "math"
      ],
      [
        "What is the approximate value of the golden ratio, φ?",
        "1.618",
        "3.142",
        "2.718",
        "1.414",
        "φ = (1 + √5)/2 ≈ 1.618.",
        "math"
      ],
      [
        "If every one of 6 gear wheels has 9 teeth, how many teeth are there altogether?",
        "54",
        "15",
        "36",
        "63",
        "6 × 9 = 54 teeth. Blobble gears approve.",
        "math"
      ]
    ]
  },
  {
    "id": "world",
    "name": "World Wanderer",
    "description": "Geography, art, language and everyday culture",
    "rows": [
      [
        "Which continent contains the Sahara Desert?",
        "Africa",
        "Asia",
        "Australia",
        "Europe",
        "The Sahara stretches across northern Africa.",
        "geo"
      ],
      [
        "What is the capital of Japan?",
        "Tokyo",
        "Kyoto",
        "Osaka",
        "Seoul",
        "Tokyo is Japan's capital.",
        "geo"
      ],
      [
        "Which ocean borders California?",
        "Pacific Ocean",
        "Atlantic Ocean",
        "Indian Ocean",
        "Arctic Ocean",
        "California lies along the eastern Pacific.",
        "geo"
      ],
      [
        "Which country is home to the city of Rome?",
        "Italy",
        "Spain",
        "Greece",
        "Portugal",
        "Rome is the capital of Italy.",
        "geo"
      ],
      [
        "Which language has the word 'bonjour' for hello or good day?",
        "French",
        "German",
        "Italian",
        "Japanese",
        "Bonjour is a common French greeting.",
        "culture"
      ],
      [
        "Which continent contains the Andes mountain range?",
        "South America",
        "Africa",
        "North America",
        "Europe",
        "The Andes run along western South America.",
        "geo"
      ],
      [
        "Which country is famous for the Great Pyramid of Giza?",
        "Egypt",
        "Mexico",
        "India",
        "Greece",
        "The Great Pyramid stands at Giza in Egypt.",
        "geo"
      ],
      [
        "Which city contains the Eiffel Tower?",
        "Paris",
        "London",
        "Berlin",
        "Vienna",
        "The Eiffel Tower is in Paris, France.",
        "geo"
      ],
      [
        "What is the largest ocean on Earth by area?",
        "Pacific Ocean",
        "Atlantic Ocean",
        "Indian Ocean",
        "Arctic Ocean",
        "The Pacific is the largest ocean basin.",
        "geo"
      ],
      [
        "Who painted the Mona Lisa?",
        "Leonardo da Vinci",
        "Vincent van Gogh",
        "Michelangelo",
        "Claude Monet",
        "Leonardo da Vinci painted the Mona Lisa.",
        "art"
      ],
      [
        "Which country is associated with the Taj Mahal?",
        "India",
        "China",
        "Italy",
        "Brazil",
        "The Taj Mahal is in Agra, India.",
        "geo"
      ],
      [
        "What kind of art is origami?",
        "Paper folding",
        "Stone carving",
        "Glass blowing",
        "Silk weaving",
        "Origami is the art of folding paper into forms.",
        "culture"
      ],
      [
        "Which country is the birthplace of the Olympic Games in ancient history?",
        "Greece",
        "Canada",
        "Japan",
        "Egypt",
        "Ancient Olympic competitions took place at Olympia, Greece.",
        "culture"
      ],
      [
        "Which U.S. state is known as the Bluegrass State?",
        "Kentucky",
        "Ohio",
        "Indiana",
        "California",
        "Kentucky is nicknamed the Bluegrass State.",
        "geo"
      ],
      [
        "Which continent is the South Pole located on?",
        "Antarctica",
        "Asia",
        "Africa",
        "Europe",
        "The geographic South Pole lies on Antarctica.",
        "geo"
      ],
      [
        "Which writing tool traditionally uses graphite?",
        "Pencil",
        "Chalk stick",
        "Ballpoint pen",
        "Fountain pen",
        "The core of a typical pencil contains graphite.",
        "culture"
      ],
      [
        "What is the name of the famous tower in Pisa known for its tilt?",
        "Leaning Tower of Pisa",
        "Big Ben",
        "CN Tower",
        "Space Needle",
        "The bell tower in Pisa is famous for its lean.",
        "geo"
      ],
      [
        "Which country contains both Montreal and Vancouver?",
        "Canada",
        "United States",
        "France",
        "Australia",
        "Montreal is in Quebec and Vancouver in British Columbia.",
        "geo"
      ]
    ]
  }
];
const bank=[...originalBank,...packData.flatMap(p=>p.rows.map((r,i)=>({id:p.id+"-"+(i+1),pack:p.id,era:"general",category:p.name,prompt:r[0],answer:r[1],choices:r.slice(1,5),fact:r[5],source:sources[r[6]]})))];
const packs=[{id:"original",name:"Original Midnight Mix",description:"The original balanced classic, digital and general trivia",count:originalBank.length},...packData.map(({id,name,description,rows})=>({id,name,description,count:rows.length})),{id:"all",name:"All Access Shuffle",description:"Every question pack, mixed together",count:bank.length}];
const host={id:"monday",name:"Monday",intro:"Welcome to the only show where the coffee has a higher IQ than the host. Allegedly.",correct:["Correct. Well, there goes my low opinion of humanity.","A fact! In this economy!","Nicely done. The coffee machine applauds.","The scorekeeper is emotionally devastated."],wrong:["Incorrect. Somewhere a dictionary just closed itself.","Bold. Confident. Absolutely not.","The answer has filed a formal complaint.","I admire the commitment to the wrong direction."],timeout:"Dramatic silence. Unfortunately it isn't an answer.",finish:"Take your winnings in imaginary points and questionable dignity."};
function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function validateBank(a){if(new Set(a.map(q=>q.id)).size!==a.length||a.some(q=>q.choices.length!==4||new Set(q.choices).size!==4||!q.choices.includes(q.answer)||!q.source||!q.fact))throw Error("Invalid question bank");return true}
const provider={select(mode,rng=Math.random,pack="original"){if(!packs.some(p=>p.id===pack))throw Error("Unknown question pack");if(pack!=="original"){const pool=pack==="all"?bank:bank.filter(q=>q.pack===pack);return shuffle(pool,rng).slice(0,mode==="solo"?9:12).map(q=>({...q,choices:shuffle(q.choices,rng)}))}const pool={};for(let e of ["classic","digital","general"])pool[e]=shuffle(originalBank.filter(q=>q.era===e),rng);let order=mode==="mom"?["classic","digital","digital","classic","classic","digital","digital","classic","classic","digital","digital","classic"]:mode==="solo"?["general","classic","digital","general","classic","digital","general","classic","digital"]:["general","classic","digital","general","classic","digital","digital","classic","general","digital","classic","general"];return order.map(e=>{const q=pool[e].pop();return {...q,choices:shuffle(q.choices,rng)}})}};
const engine={create({mode="mom",names=["Mom","Mikey"],seconds=0,pack="original",questionProvider=provider}={}){const deck=questionProvider.select(mode,Math.random,pack);validateBank(deck);return {mode,pack,seconds,deck,index:0,phase:"question",wager:false,history:[],players:Array.from({length:mode==="solo"?1:2},(_,i)=>({name:String(names[i]||("Player "+(i+1))).slice(0,24),score:0,correct:0,used:false}))}},player:s=>s.index%s.players.length,final:s=>s.index>=s.deck.length-s.players.length,stake:s=>(engine.final(s)?2:1)*(s.wager?2:1),wager(s){if(s.phase!=="question"||s.players[engine.player(s)].used)return false;s.wager=!s.wager;return true},answer(s,choice){if(s.phase!=="question"||!(choice===null||Number.isInteger(choice)&&choice>=0&&choice<4))return null;const q=s.deck[s.index],i=engine.player(s),p=s.players[i],selected=choice===null?null:q.choices[choice],right=selected===q.answer,delta=(right?1000:-500)*engine.stake(s);p.score+=delta;if(right)p.correct++;if(s.wager)p.used=true;const r={player:i,question:q.prompt,selected,right,delta,answer:q.answer,source:q.source,fact:q.fact};s.history.push(r);s.phase="feedback";return r},next(s){if(s.phase!=="feedback")return false;s.index++;s.wager=false;s.phase=s.index===s.deck.length?"complete":"question";return true},winners(s){return s.players.filter(p=>p.score===Math.max(...s.players.map(p=>p.score)))}};
validateBank(bank);window.PhiTrivia={version:"0.2.0",bank,packs,host,provider,engine,validateBank};
})();
