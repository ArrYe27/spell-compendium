import { describe, expect, it } from "vitest";
import { shortCastingTime, shortSourceName } from "./format";

describe("shortCastingTime", () => {
  it("drops the reaction trigger in every form it appears", () => {
    expect(shortCastingTime("1 reaction, which you take when you are hit by an attack")).toBe("1 Reaction");
    expect(shortCastingTime("1 reaction (which you take when you take damage)")).toBe("1 Reaction");
    expect(shortCastingTime("1 reaction which you take when you are hit by a melee weapon attack")).toBe("1 Reaction");
  });

  it("title-cases ordinary casting times", () => {
    expect(shortCastingTime("1 bonus action")).toBe("1 Bonus Action");
    expect(shortCastingTime("10 minutes")).toBe("10 Minutes");
    expect(shortCastingTime("Special")).toBe("Special");
  });
});

describe("shortSourceName", () => {
  it("abbreviates long names, skipping minor words", () => {
    expect(shortSourceName("Valda's Spire of Secrets")).toBe("VSS");
    expect(shortSourceName("Tasha's Crucible of Everything Else")).toBe("TCEE");
    expect(shortSourceName("Ryoko's Guide to the Yokai Realms")).toBe("RGYR");
  });

  it("keeps short names and numbers", () => {
    expect(shortSourceName("SRD 5.1")).toBe("SRD 5.1");
    expect(shortSourceName("My Spells")).toBe("My Spells");
    expect(shortSourceName("Player's Handbook 2014")).toBe("PH 2014");
  });
});
