export function createRigging(level) {
  const advanced = level === 2;
  return {
    source: { x: 124, y: 272, angle: 0 },
    prism: { x: advanced ? 330 : 300, y: 272 },
    switches: [
      { id: "sail-switch", x: 307, y: 394, label: "SAIL" },
      ...(advanced ? [{ id: "keel-switch", x: 615, y: 394, label: "KEEL" }] : []),
    ],
    mirrors: [
      { id: "sail-mirror", x: 550, y: 284, angle: -0.61, switchId: "sail-switch" },
      ...(advanced
        ? [{ id: "keel-mirror", x: 680, y: 324, angle: -0.42, switchId: "keel-switch" }]
        : []),
    ],
    locks: advanced
      ? [
          { id: "iron-lock", x: 818, y: 183, element: "IRON", lines: [0, 1], color: "#e5bd75" },
          { id: "salt-lock", x: 818, y: 360, element: "SALT", lines: [3, 4, 5], color: "#81d8dc" },
        ]
      : [{ id: "copper-lock", x: 818, y: 360, element: "COPPER", lines: [3, 4, 5], color: "#ea9b68" }],
    ballast: { x: 574, y: 428, beamY: 412, velocity: 0, direction: 1, mass: 8, radius: 68, drag: 0.985 },
  };
}
