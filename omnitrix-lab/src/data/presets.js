export const INITIAL_FORMS = [
  {
    id: "pyronite",
    code: "01",
    name: "Pyronite Flare",
    classType: "Thermal",
    accent: "#ff6b2b",
    power: 92,
    speed: 68,
    stabilityCost: 14,
    energyDrain: 12,
    signatureMove: "Supernova Pulse",
    description: "High-output plasma form capable of melting reinforced alloys and propelling through the air."
  },
  {
    id: "kineceleran",
    code: "02",
    name: "Kineceleran Blitz",
    classType: "Velocity",
    accent: "#38bdf8",
    power: 64,
    speed: 99,
    stabilityCost: 11,
    energyDrain: 10,
    signatureMove: "Vortex Dash",
    description: "Friction-manipulating speedster built for rapid crisis response and kinetic whirlwinds."
  },
  {
    id: "petrosapien",
    code: "03",
    name: "Petrosapien Bastion",
    classType: "Defense",
    accent: "#34d399",
    power: 85,
    speed: 52,
    stabilityCost: 7,
    energyDrain: 8,
    signatureMove: "Prism Barrage",
    description: "Living silicon crystal entity that refracts energy beams and constructs impenetrable shields."
  },
  {
    id: "galvanic",
    code: "04",
    name: "Galvanic Mechamorph",
    classType: "Tech",
    accent: "#a3e635",
    power: 78,
    speed: 74,
    stabilityCost: 9,
    energyDrain: 9,
    signatureMove: "System Override",
    description: "Liquid-metal technorganic matrix that merges with and upgrades any nearby hardware."
  },
  {
    id: "ecotopian",
    code: "05",
    name: "Vaxasaurian Titan",
    classType: "Heavy",
    accent: "#f59e0b",
    power: 97,
    speed: 44,
    stabilityCost: 16,
    energyDrain: 14,
    signatureMove: "Seismic Slam",
    description: "Colossal bio-armored juggernaut with adaptive density scaling under extreme pressure."
  },
  {
    id: "necrofriggian",
    code: "06",
    name: "Necrofriggian Phantom",
    classType: "Cryo-Phase",
    accent: "#818cf8",
    power: 81,
    speed: 82,
    stabilityCost: 12,
    energyDrain: 11,
    signatureMove: "Absolute Zero",
    description: "Phase-shifting winged form combining intangibility with sub-zero cryo breath."
  }
];

export const ANOMALY_EVENTS = [
  {
    id: "feedback-spike",
    title: "Feedback Loop Spike",
    detail: "Core capacitors are surging beyond safe thresholds.",
    stabilityDelta: -18,
    energyDelta: -8,
    bestClass: "Tech"
  },
  {
    id: "meteor-breach",
    title: "Orbital Debris Breach",
    detail: "Incoming kinetic impact detected in sector 7.",
    stabilityDelta: -14,
    energyDelta: -12,
    bestClass: "Defense"
  },
  {
    id: "cryo-lock",
    title: "Sub-Zero Containment Leak",
    detail: "Coolant valves froze mid-cycle.",
    stabilityDelta: -12,
    energyDelta: -14,
    bestClass: "Thermal"
  },
  {
    id: "signal-drift",
    title: "Chrono-Signal Drift",
    detail: "Synchronization clock desynced by 42 milliseconds.",
    stabilityDelta: -15,
    energyDelta: -10,
    bestClass: "Velocity"
  },
  {
    id: "gravity-well",
    title: "Micro-Gravity Distortion",
    detail: "Local mass anchors destabilized inside the test chamber.",
    stabilityDelta: -16,
    energyDelta: -11,
    bestClass: "Heavy"
  }
];