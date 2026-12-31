# GTA VI: Full State of Leonida Interactive Map

Search for **any activity, collectible, shop, gang front, vehicle class, or district** below. Matching icons light up with pulsing radar beacons across Leonida, non-matching pins clear out immediately, and the camera glides smoothly to frame your results. Click any icon on the map to read **what you do there** and exact location notes.

```lab
{
  "mode": "sandbox",
  "title": "Search & Animate Leonida (4,275 Locations · 149 Categories)",
  "sections": [
    {
      "type": "input",
      "input": {
        "param": "q",
        "kind": "text",
        "label": "Search anything in Leonida",
        "placeholder": "Try: flamingo, key lento flamingo, guns, gym, the vault, lowrider, rob...",
        "dispatch": "focusVisibleRepeats",
        "rightBadgeExpr": "qActive ? (str($matchCount) + ($matchCount == 1 ? ' spot' : ' spots')) : '4,275 spots ready'"
      }
    },
    {
      "type": "presets",
      "label": "Instant Animated Searches",
      "style": "pills",
      "tone": "accent",
      "dispatch": "focusVisibleRepeats",
      "items": [
        {
          "label": "Cocaine Flamingos (125)",
          "params": {
            "q": "flamingo",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Key Lento Flamingos",
          "params": {
            "q": "key lento flamingo",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Ammu-Nation (24)",
          "params": {
            "q": "guns",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Gyms (9)",
          "params": {
            "q": "gym",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "The Vault Club",
          "params": {
            "q": "the vault",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Banks & Heists",
          "params": {
            "q": "bank",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Lowriders",
          "params": {
            "q": "lowrider",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Stunt Jumps (130)",
          "params": {
            "q": "stunt jump",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Leaf Links Golf",
          "params": {
            "q": "leaf links",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Kentons Treasures",
          "params": {
            "q": "treasure",
            "selLayer": "",
            "selIdx": -1
          }
        }
      ]
    },
    {
      "type": "presets",
      "label": "Map Layer View",
      "style": "pills",
      "divider": true,
      "activeExpr": "qActive ? '' : preset",
      "items": [
        {
          "label": "Core GTA Map",
          "params": {
            "q": "",
            "preset": "core",
            "selLayer": "",
            "selIdx": -1
          },
          "focus": "atomic:leonida_map_root"
        },
        {
          "label": "Robberies & Crime",
          "params": {
            "q": "",
            "preset": "robberies",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Activities & Stunts",
          "params": {
            "q": "",
            "preset": "activities",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Collectibles",
          "params": {
            "q": "",
            "preset": "collectibles",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Shops & Services",
          "params": {
            "q": "",
            "preset": "services",
            "selLayer": "",
            "selIdx": -1
          }
        },
        {
          "label": "Clean Base Map",
          "params": {
            "q": "",
            "preset": "clean",
            "selLayer": "",
            "selIdx": -1
          }
        }
      ]
    }
  ]
}
```

---

## Guided Flights Across Leonida

- [Full State of Leonida Overview](frame:main?step=1)
- [Vice City Downtown, Little Cuba & Overpasses](frame:main?step=2)
- [Key Lento Neighborhood: House-Accurate Zoom](frame:main?step=3)
- [VCIA International Airport: Runways & Concourse](frame:main?step=4)
- [Mount Kalaga, Lake Leonida & Port Gellhorn](frame:main?step=5)

---

## What You Can Search & Explore (All 4,275 Spots)

- **Core Services & Style (Tier 1 & Dynamic Mid-Zoom):** Ammu-Nation, Pay 'N' Spray, Mod Shops, Garages, Clubs, Gyms, Gas Stations, Train Stations, Ferries, Clothing, Hair Salons, Tattoos, Watches, Bars, Cafes, and Street Food.
- **Robberies & Criminal Enterprise:** Banks, Big Banks, High-End & Low-End Jewelers, Pawn Shops, Payday Loans, Robbable Convenience & Liquor Stores, Safes, Kitty Litter Labs, Towable ATMs, and 9 Rival Gang Fronts (Kingfishers, Kolt & Associates, M7, La Polilla Negra, Final Chapter, San4San, PTT Youngin$, Guardia Brothers).
- **Activities, Sports & Stunts:** Basketball Hoops, Golf & Mini-Golf, Pool Tables, Shooting Ranges, Arcade Machines, Fishing Hotspots, Meditation Spots, Street/Mud/Speedway Races, Top Fun Drones, Stunt Jumps, Base Jumps, Knife Flights, and Under the Bridge spans.
- **Collectibles & World Secrets:** Cocaine Flamingos (125), Unique Weapon Variants (102), Kenton's Treasures & Shipwrecks (53), Gold Doubloons (99), Meteorites (303), Underwater Discoveries (33), Collectible Cards (480 across 18 sets), WAiNK Photo Locations (108), AHOL Street Art (112), Magazines, Playlists, and 1010 Murals.

---

## Architecture & Controls

- **1:1 House-Accurate Vector Base Map:** 1,036 zero-drift LOD 0 overview shapes + 50 regional (`z = 14`) + 170 house-accurate (`z = 15`) Cubic-Bezier streaming tiles at locked 60 FPS up to **18x zoom**.
- **Click any icon** to inspect its **What You Do Here** dossier and spot note (click the card to dismiss); **click any individual building, runway, rail viaduct, or expressway** underneath to inspect map geometry, or press `Esc` anytime to clear selection.
