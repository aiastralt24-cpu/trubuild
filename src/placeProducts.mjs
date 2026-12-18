// Curated against the productId-linked PDFs in resources.json. Page numbers
// refer to those files, including legacy names. Do not infer use from tags.
const membrane = "trubuild-aqualock-flexi";
const crystalline = "trubuild-crystaseal-1k";
const sealant = "trubuild-sealmaster-flexi";
const hybrid = "trubuild-trufix-550";
const bond = "trubuild-tcsr-555";
const latex = "trubuild-sbr-333";

export const sheetUses = {
  [membrane]: [
    "1–2",
    "Waterproofing membrane for prepared concrete or masonry. Protect it from foot traffic.",
  ],
  [crystalline]: [
    "1–2",
    "Crystalline treatment for concrete. Repair defects first. Excludes moving joints.",
  ],
  "trubuild-crystaseal-admix": [
    "1–2",
    "Admixture for fresh concrete only. Requires a trial mix and approved mix design.",
  ],
  [sealant]: [
    "1",
    "Flexible seal for compatible gaps, control joints and expansion joints. Confirm joint design and adhesion.",
  ],
  [hybrid]: [
    "1",
    "Hybrid adhesive for interior and exterior tile fixing. Check tile and substrate compatibility.",
  ],
  "trufix-330-grey": [
    "1",
    "Tile adhesive for interior floors and walls on sound, cured cementitious surfaces.",
  ],
  "trubuild-stylo-3k": [
    "1",
    "Epoxy grout for ceramic, vitrified or stone tiles where staining is a concern.",
  ],
  "trubuild-stylo-cem": [
    "1",
    "Cementitious grout for compatible tile joints up to 5 mm wide.",
  ],
  "trubuild-aquapoxy": [
    "1",
    "Dampness treatment for prepared kitchen walls. Does not repair plumbing.",
  ],
  [bond]: [
    "1",
    "Epoxy system for damaged concrete and bonding fresh concrete to existing concrete.",
  ],
  [latex]: [
    "1",
    "Latex for cement-based bonding coats, repair mortar and waterproofing slurry.",
  ],
  "trubuild-sbr-pro-334": [
    "1",
    "Latex modifier for plaster repairs and bonding plaster to concrete or plaster.",
  ],
  "trubuild-buildcrete": [
    "1",
    "Acrylic modifier for cement slurry and repair mortar.",
  ],
  "trubuild-iw-plus-111": [
    "1",
    "Integral waterproofing compound for concrete, cement mortar and plaster.",
  ],
};

const floor = {
  ids: [hybrid],
  note: "For exterior tile fixing, confirm the tile, substrate and exposure. Adhesive does not replace the waterproofing beneath the tiles.",
};
const inside = {
  ids: ["trufix-330-grey", hybrid],
  note: "Check the tile size, material and backing against the substrate. Confirm that the surface is sound before fixing tiles.",
};
const grout = {
  ids: ["trubuild-stylo-cem", "trubuild-stylo-3k"],
  note: "For ordinary tile joints, match the grout to the joint width, tile and cleaning needs. Movement joints require a different treatment.",
};
const gap = {
  ids: [sealant],
  note: "Check the materials on both sides of the joint, its dimensions and movement. Confirm compatibility before sealing. This selection excludes immersed joints.",
};
const concreteBond = {
  ids: [bond, latex],
  note: "The bonding method depends on the repair design. Confirm whether the work calls for an epoxy bond or a cement-based bonding coat.",
};
const balconyWater = {
  ids: [membrane],
  note: "For concrete or masonry under a protective finish. Check the falls, outlets and junctions before waterproofing. The coating is not a walking surface.",
};
const tankCoat = {
  ids: [membrane, crystalline],
  note: "These are alternative treatments for prepared concrete tanks. Confirm the intended water use, immersion conditions and cure requirements before choosing a system.",
};
const tankRepair = {
  ids: [crystalline],
  note: "This is a waterproofing treatment after the defect has been repaired. It is not a structural repair, a moving-joint seal or a way to stop an active leak.",
};

export const placeProducts = {
  balcony: {
    New: {
      Waterproofing: balconyWater,
      "Tile installation": floor,
      "Joints and gaps": gap,
    },
    Repair: {
      "Water entering the room below": {
        ...balconyWater,
        confirm:
          "The leak source has been traced to the balcony waterproofing and the concrete is ready for recoating.",
      },
      "Loose balcony tiles": {
        ...floor,
        confirm:
          "The cause of loosening has been corrected and the substrate is sound.",
      },
      "Leaking joints": {
        ...gap,
        confirm:
          "The leak is at a non-immersed building joint, not a pipe or tile grout line.",
      },
    },
  },
  kitchen: {
    New: {
      Waterproofing: {
        ids: [membrane, latex],
        note: "For a kitchen wet area, check the substrate and planned finish. Compare a membrane with a cement-based slurry before specifying the build-up.",
      },
      "Tile installation": inside,
      "Tile joints": grout,
    },
    Repair: {
      "Dampness around the sink": {
        ids: ["trubuild-aquapoxy"],
        confirm:
          "The source of moisture has been resolved and the affected surface is a kitchen wall.",
        note: "Check supply and waste connections first. The treatment below is for residual wall dampness.",
      },
      "Loose kitchen tiles": {
        ...inside,
        confirm:
          "The cause of loosening has been corrected and the substrate is sound.",
      },
      "Cracked tile joints": {
        ...grout,
        confirm:
          "The tiles are stable and this is an ordinary grout line, not a movement joint.",
      },
    },
  },
  tanks: {
    New: {
      "Tank lining": {
        ...tankCoat,
        confirm:
          "The tank is concrete and the project requires a waterproofing treatment.",
      },
      "Concrete preparation": {
        ids: ["trubuild-crystaseal-admix"],
        confirm:
          "This is fresh concrete before placement, not a finished tank.",
        note: "An integral admixture must be specified in the concrete mix. It cannot be painted onto an existing tank.",
      },
      "Joints and gaps": {
        ids: [crystalline],
        confirm: "This is a fixed construction joint between concrete pours.",
        note: "The data sheet covers construction joints before the next concrete pour. Moving joints, penetrations and open gaps need a separate detail.",
      },
    },
    Repair: {
      "Water loss": {
        ...tankCoat,
        confirm:
          "Pipe and fitting leaks have been ruled out, defects repaired and the concrete tank needs waterproofing.",
      },
      "Cracks in concrete": {
        ...tankRepair,
        confirm:
          "A professional has assessed and repaired the cracks in a stable concrete tank.",
      },
      "Leaking joints": {
        ...tankRepair,
        confirm:
          "The joint is a fixed concrete construction joint. The leak has stopped and the joint has been repaired.",
      },
    },
  },
  sealants: {
    New: {
      "Window frames": gap,
      "Expansion joints": gap,
      "Joint sealing": gap,
    },
    Repair: {
      "Leaks around windows": {
        ...gap,
        confirm:
          "Water is entering at the frame perimeter, not through the wall or drainage channels.",
      },
      "Separated joints": {
        ...gap,
        confirm:
          "The joint has been assessed for movement and the edges are sound.",
      },
      "Failed sealant": {
        ...gap,
        confirm:
          "The joint is suitable for resealing and is not permanently immersed.",
      },
    },
  },
  repair: {
    New: {
      "Concrete and mortar": {
        ids: ["trubuild-iw-plus-111"],
        note: "For reducing water permeability in a fresh cement mix. Confirm the mix design and intended use.",
      },
      "Bonding concrete": concreteBond,
      "Mortar modification": {
        ids: ["trubuild-buildcrete", latex],
        note: "Choose a modifier according to the specified mortar, substrate and repair or waterproofing requirements.",
      },
    },
    Repair: {
      "Cracked concrete": {
        ids: [bond],
        confirm:
          "A qualified professional has assessed the crack and specified epoxy repair.",
        note: "The cause and movement of the crack determine the repair. Seek a structural assessment before choosing materials.",
      },
      "Damaged plaster": {
        ids: ["trubuild-sbr-pro-334"],
        note: "Address the source of dampness or detachment first. This modifier is for plaster bonding and repair.",
      },
      "Bonding new concrete to old": concreteBond,
    },
  },
};
