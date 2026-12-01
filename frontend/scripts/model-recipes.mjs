/**
 * How each source model is sorted into roles. `role` receives one connected shell (its `size` is
 * relative to the whole piece) and returns the role, or null to leave the shell out. `ratio` is the share of metal triangles to aim for.
 */
const byMaterial = (roles) => (shell) => {
  const role = roles[shell.material];
  if (role === undefined) throw new Error(`Unexpected material "${shell.material}"`);
  return typeof role === "function" ? role(shell) : role;
};

/** The Gem Ring is one textured material, so its stones are recognised by colour. */
function gemRingRole({ color: [r, g, b], size }) {
  if (Math.min(r, g, b) > 170) return size > 0.15 ? "gem" : "pave";
  const isGold = r >= g && g >= b && r - b > 25 && g > r * 0.45;
  return isGold ? "metal" : "accent";
}

export const MODELS = {
  solitaire: { ratio: 0.5, role: byMaterial({ Default: "gem", Material_1: "metal" }) },
  engagement_ring: {
    ratio: 0.7,
    role: byMaterial({
      Aluminum_Polished: "metal",
      Aluminum_Polished_1: "metal",
      Gem_Stone_Smokey_Quartz: ({ size }) => (size > 0.12 ? "gem" : "pave"),
    }),
  },
  gem_ring2: { ratio: 0.45, role: gemRingRole },
  pendant: { ratio: 0.8, role: byMaterial({ Gem2: "gem", Metal: "metal", material: "pave" }) },
  necklace_01: { ratio: 1, role: byMaterial({ Gold: "metal", Material: "metal", Diamond_03: "pave" }) },
  earrings: {
    ratio: 0.8,
    role: byMaterial({ Plat: "metal", mat245: ({ size }) => (size > 0.15 ? "pearl" : "pave") }),
  },
  bangle: { ratio: 0.5, role: byMaterial({ Gold: "metal", GOLD: "metal", Dispersive_diamond: "pave" }) },
  rough_stones: {
    source: "jewels_galore",
    ratio: 1,
    role: byMaterial({ Crystals: ({ size }) => (size > 0.08 ? "gem" : null), Dirt: null, Tools: null }),
  },
};
