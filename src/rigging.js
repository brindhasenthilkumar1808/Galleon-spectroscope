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
      { id: "sail-mirror", x: 550, y: 272, angle: -Math.PI / 16, switchId: "sail-switch" },
      ...(advanced
        ? [{ id: "keel-mirror", x: 680, y: 272, angle: Math.PI / 16, switchId: "keel-switch" }]
        : []),
    ],
    locks: advanced
      ? [
          { id: "iron-lock", x: 818, y: 183, element: "IRON", lines: [0, 2, 4], color: "#e5bd75" },
          { id: "salt-lock", x: 818, y: 355, element: "SALT", lines: [1, 3, 5], color: "#81d8dc" },
        ]
      : [{ id: "copper-lock", x: 818, y: 355, element: "COPPER", lines: [0, 2, 4], color: "#ea9b68" }],
    ballast: { x: 574, y: 449, velocity: 0, direction: 1, mass: 8, radius: 48, drag: 0.985 },
  };
}
