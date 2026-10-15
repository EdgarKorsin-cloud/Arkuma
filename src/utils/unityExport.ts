// Generates complete, compile-ready Unity C# scripts for Arkuma core mechanics
export function generateUnityCSharpCode(): { [filename: string]: string } {
  const crewMemberScript = `using System;
using System.Collections.Generic;
using UnityEngine;

namespace Arkuma.Core
{
    public enum CrewRole
    {
        Scientist,
        Command,
        Engineer,
        Diplomat,
        Soldier,
        Medic
    }

    [System.Serializable]
    public class CrewStats
    {
        [Range(1, 100)] public int science;
        [Range(1, 100)] public int diplomacy;
        [Range(1, 100)] public int engineering;
        [Range(1, 100)] public int security;
        [Range(1, 100)] public int medicine;

        public int GetStat(string skillName)
        {
            return skillName.ToLower() switch
            {
                "science" => science,
                "diplomacy" => diplomacy,
                "engineering" => engineering,
                "security" => security,
                "medicine" => medicine,
                _ => 10
            };
        }
    }

    [System.Serializable]
    public class CrewMember
    {
        public string id;
        public string name;
        public CrewRole role;
        public string background;
        public CrewStats stats;
        public List<string> traits = new List<string>();
        public List<string> equipment = new List<string>();
        public int xp;
        public int level = 1;
        public int fatiguedSteps = 0; // 0 = fresh, 1 = acted last step, 2 = fatigued

        public bool HasTrait(string traitKeyword)
        {
            return traits.Exists(t => t.IndexOf(traitKeyword, StringComparison.OrdinalIgnoreCase) >= 0);
        }

        public void ApplyStepFatigue()
        {
            if (HasTrait("Leader"))
            {
                // Leader trait: no exhaustion!
                fatiguedSteps = 0;
                return;
            }
            fatiguedSteps++;
        }

        public void RestStep()
        {
            fatiguedSteps = Mathf.Max(0, fatiguedSteps - 1);
        }

        public int GetFatiguePenalty()
        {
            if (HasTrait("Leader")) return 0;
            return fatiguedSteps >= 2 ? 20 : (fatiguedSteps == 1 ? 5 : 0);
        }
    }
}`;

  const starshipScript = `using System;
using System.Collections.Generic;
using UnityEngine;

namespace Arkuma.Core
{
    public enum ShipType { Science, Military, Diplomacy }
    public enum ShipClass { Light, Medium, Heavy }
    public enum BlockType { Labs, Quarters, Barracks, Amenities, Defenses, Power, Engines, Empty }

    [System.Serializable]
    public class ShipBlock
    {
        public string id;
        public BlockType type;
        public int level;
        public string name;
    }

    [System.Serializable]
    public class Starship : MonoBehaviour
    {
        public string shipName = "USS Arkuma";
        public ShipType shipType = ShipType.Science;
        public ShipClass shipClass = ShipClass.Medium;
        public int totalBlockSlots = 48;

        public int maxHull = 100;
        public int currentHull = 100;
        public int power = 100;
        public int energy = 100;

        public List<ShipBlock> blocks = new List<ShipBlock>();

        public void RecalculateStats()
        {
            int baseHull = shipClass switch { ShipClass.Light => 75, ShipClass.Medium => 95, ShipClass.Heavy => 130, _ => 90 };
            int basePower = shipType switch { ShipType.Science => 120, ShipType.Military => 125, ShipType.Diplomacy => 90, _ => 100 };
            int baseEnergy = shipType switch { ShipType.Science => 110, ShipType.Military => 85, ShipType.Diplomacy => 100, _ => 100 };

            int defenseBonus = 0;
            int powerBonus = 0;
            int engineBonus = 0;

            foreach (var b in blocks)
            {
                if (b.type == BlockType.Defenses) defenseBonus += 15 * Mathf.Max(1, b.level);
                if (b.type == BlockType.Power) powerBonus += 12 * Mathf.Max(1, b.level);
                if (b.type == BlockType.Engines) engineBonus += 10 * Mathf.Max(1, b.level);
            }

            maxHull = baseHull + defenseBonus;
            power = basePower + powerBonus;
            energy = baseEnergy + engineBonus;
            currentHull = Mathf.Clamp(currentHull, 0, maxHull);
        }
    }
}`;

  const missionManagerScript = `using System;
using System.Collections.Generic;
using UnityEngine;

namespace Arkuma.Core
{
    public class MissionManager : MonoBehaviour
    {
        public static MissionManager Instance { get; private set; }

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        /// <summary>
        /// Executes a skill check for a single mission step with fatigue, ship type bonuses, and traits.
        /// </summary>
        public bool ExecuteStepCheck(CrewMember crew, string skillName, int targetDifficulty, ShipType shipType, int previousBonus, out int roll, out int effectiveSkill)
        {
            int baseStat = crew.stats.GetStat(skillName);
            int traitBonus = 0;
            if (crew.HasTrait("Resourceful")) traitBonus += 2;
            if (crew.HasTrait("Charismatic") && skillName.Equals("diplomacy", StringComparison.OrdinalIgnoreCase)) traitBonus += 3;
            if (crew.HasTrait("Militarist") && skillName.Equals("security", StringComparison.OrdinalIgnoreCase)) traitBonus += 3;
            if (crew.HasTrait("Decoder") && (skillName.Equals("science", StringComparison.OrdinalIgnoreCase) || skillName.Equals("engineering", StringComparison.OrdinalIgnoreCase))) traitBonus += 3;

            int shipBonus = 0;
            if (shipType == ShipType.Science && (skillName.Equals("science", StringComparison.OrdinalIgnoreCase) || skillName.Equals("engineering", StringComparison.OrdinalIgnoreCase))) shipBonus = 6;
            if (shipType == ShipType.Military && skillName.Equals("security", StringComparison.OrdinalIgnoreCase)) shipBonus = 6;
            if (shipType == ShipType.Diplomacy && skillName.Equals("diplomacy", StringComparison.OrdinalIgnoreCase)) shipBonus = 6;

            int fatiguePenalty = crew.GetFatiguePenalty();
            effectiveSkill = Mathf.Clamp(baseStat + traitBonus + shipBonus + previousBonus - fatiguePenalty, 5, 95);

            // Roll d100
            roll = UnityEngine.Random.Range(1, 101);
            bool success = roll <= effectiveSkill;

            crew.ApplyStepFatigue();
            return success;
        }
    }
}`;

  const galaxyMapScript = `using System;
using System.Collections.Generic;
using UnityEngine;

namespace Arkuma.Core
{
    [System.Serializable]
    public class StarSystemData
    {
        public string id;
        public string name;
        public Vector2 coordinates;
        public string spectralType;
        public int planetCount;
        public bool hasMission;
        public bool visited;
    }

    public class GalaxyMap : MonoBehaviour
    {
        public const int MaxJourneyDays = 1825; // 5 Years = 1825 days
        public int currentDay = 0;

        public static float CalculateDistanceDays(Vector2 from, Vector2 to)
        {
            float dist = Vector2.Distance(from, to);
            // Map 0-1000 units to 30 to 700 days
            return Mathf.Clamp((dist / 1000f) * 670f + 30f, 30f, 700f);
        }
    }
}`;

  return {
    'CrewMember.cs': crewMemberScript,
    'Starship.cs': starshipScript,
    'MissionManager.cs': missionManagerScript,
    'GalaxyMap.cs': galaxyMapScript
  };
}
