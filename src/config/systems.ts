export type SystemId =
  "ai" | "quantum" | "robotics" | "space" | "networks" | "security";
export interface SystemDefinition {
  id: SystemId;
  name: string;
  short: string;
  category: string;
  color: string;
  angle: number;
  radius: number;
  description: string;
  detail: string;
  technique: string;
  facts: [string, string][];
}
export const SYSTEMS: SystemDefinition[] = [
  {
    id: "ai",
    name: "Artificial Intelligence",
    short: "Intelligence",
    category: "Learning & emergence",
    color: "#b6cee1",
    angle: 2.5,
    radius: 6.1,
    description: "Intelligence emerges from connection.",
    detail:
      "A living neural lattice. Signals travel between layers, tracing the paths through which simple relationships become complex behavior.",
    technique: "Instanced neurons · GPU signal propagation",
    facts: [
      ["Structure", "Neural lattice"],
      ["Behavior", "Signal propagation"],
      ["Geometry", "Procedural graph"],
    ],
  },
  {
    id: "quantum",
    name: "Quantum Computing",
    short: "Quantum",
    category: "Beyond binary",
    color: "#c5b5e4",
    angle: 1.18,
    radius: 5.9,
    description: "A universe of possible states.",
    detail:
      "Intersecting energy states surround a shared nucleus. Wave functions shift in and out of phase, making uncertainty visible.",
    technique: "Orbital wave functions · Additive particles",
    facts: [
      ["Structure", "Energy states"],
      ["Behavior", "Wave interference"],
      ["Geometry", "Parametric orbits"],
    ],
  },
  {
    id: "robotics",
    name: "Robotics",
    short: "Robotics",
    category: "Precision in motion",
    color: "#d3c8ad",
    angle: 0.12,
    radius: 6.8,
    description: "Complex motion. Simple rules.",
    detail:
      "A kinetic assembly of synchronized components. Each element follows a shared mathematical rhythm, forming a machine without a blueprint.",
    technique: "GPU instancing · Articulated transforms",
    facts: [
      ["Structure", "Kinetic assembly"],
      ["Behavior", "Synchronized motion"],
      ["Geometry", "Instanced segments"],
    ],
  },
  {
    id: "space",
    name: "Space",
    short: "Space",
    category: "The next frontier",
    color: "#dba479",
    angle: -0.95,
    radius: 6.6,
    description: "Small worlds. Infinite possibility.",
    detail:
      "A miniature planetary system suspended in the digital universe. Layered atmospheres, orbital mechanics, and procedural terrain tell a story of scale.",
    technique: "Procedural planets · Atmospheric scattering",
    facts: [
      ["Structure", "Planetary system"],
      ["Behavior", "Orbital mechanics"],
      ["Geometry", "Analytical spheres"],
    ],
  },
  {
    id: "networks",
    name: "Networks",
    short: "Networks",
    category: "Connection at scale",
    color: "#9bbeba",
    angle: -2.08,
    radius: 6.6,
    description: "The distance between us disappears.",
    detail:
      "A spherical mesh of distributed connections. Packets move along the topology, revealing the invisible structures that hold a connected world together.",
    technique: "BufferGeometry · Spherical topology",
    facts: [
      ["Structure", "Distributed mesh"],
      ["Behavior", "Packet transmission"],
      ["Geometry", "Fibonacci sphere"],
    ],
  },
  {
    id: "security",
    name: "Cybersecurity",
    short: "Security",
    category: "Trust by design",
    color: "#a8b9d0",
    angle: -3.12,
    radius: 6.4,
    description: "Resilience, built into every layer.",
    detail:
      "A faceted protective field. Hexagonal cells form a continuous barrier while scanning waves reveal the architecture beneath its surface.",
    technique: "Hexagonal shader · Fresnel hologram",
    facts: [
      ["Structure", "Protective field"],
      ["Behavior", "Perimeter scanning"],
      ["Geometry", "Faceted shield"],
    ],
  },
];
export const CORE_COLOR = "#e6a064";
export const STAGES = [
  {
    title: "Everything is connected.",
    description:
      "An interactive visualization of interconnected digital systems.",
    label: "The universe",
    hint: "Select a system. Follow the connections.",
  },
  {
    title: "Connection becomes intelligence.",
    description:
      "Every signal is part of something greater. Follow the paths that bring this universe to life.",
    label: "The connections",
    hint: "A living network. A shared pulse.",
  },
  {
    title: "Look a little closer.",
    description:
      "Six distinct systems. Countless relationships. Discover the worlds within the network.",
    label: "The systems",
    hint: "Choose a node to enter its world.",
  },
];
