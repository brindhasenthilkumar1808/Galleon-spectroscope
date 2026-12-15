export function createGameState() {
  return {
    scene: "title",
    level: 1,
    tutorialStep: 0,
    elapsed: 0,
    switches: {},
    solvedLocks: {},
    message: "Ready to descend?",
    messageTime: 0,
    outcome: null,
  };
}

export function resetLevel(state, level = state.level) {
  state.scene = "playing";
  state.level = level === 2 ? 2 : 1;
  state.elapsed = 0;
  state.switches = {};
  state.solvedLocks = {};
  state.message = "Follow the beam.";
  state.messageTime = 3;
  state.outcome = null;
}

export function showOutcome(state, outcome) {
  state.scene = outcome;
  state.outcome = outcome;
  state.message = outcome === "won" ? "The elemental locks sing." : "The wreck's ballast overwhelms the rig.";
  state.messageTime = Infinity;
}
