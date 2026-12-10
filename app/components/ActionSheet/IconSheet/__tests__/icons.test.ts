import fs from "fs";
import path from "path";
import { IconData, IconSheetIcons } from "components/ActionSheet/IconSheet/icons";
import FontAwesome from "@react-native-vector-icons/fontawesome/glyphmaps/FontAwesome.json";
import FontAwesome5Meta from "@react-native-vector-icons/fontawesome5/glyphmaps/FontAwesome5_meta.json";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons/glyphmaps/MaterialDesignIcons.json";
import Ionicons from "@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json";

// Category icons are stored by name in the DB, so a renamed icon after a package upgrade
// is not caught by TypeScript and renders as a blank glyph.
const glyphNames: Record<IconData["iconFamily"], string[]> = {
  FontAwesome: Object.keys(FontAwesome),
  // CategoryIcon renders FontAwesome5 with iconStyle "solid"
  FontAwesome5: FontAwesome5Meta.solid,
  MaterialCommunityIcons: Object.keys(MaterialDesignIcons),
  Ionicons: Object.keys(Ionicons),
};

const seedIcons = (): IconData[] => {
  const sql = fs.readFileSync(
    path.join(__dirname, "../../../../../drizzle/0003_initial_categories.sql"),
    "utf8"
  );
  const rows = sql.matchAll(/'(FontAwesome5?|MaterialCommunityIcons|Ionicons)',\s*'([^']+)'/g);
  return [...rows].map(([, iconFamily, iconName]) => ({
    iconFamily: iconFamily as IconData["iconFamily"],
    iconName,
  }));
};

const missing = (icons: IconData[]) =>
  icons.filter(({ iconFamily, iconName }) => !glyphNames[iconFamily].includes(iconName));

describe("category icons", () => {
  it("every icon in the picker exists in its font", () => {
    expect(missing(IconSheetIcons)).toEqual([]);
  });

  it("every icon of the seeded categories exists in its font", () => {
    const icons = seedIcons();
    expect(icons.length).toBeGreaterThan(0);
    expect(missing(icons)).toEqual([]);
  });
});
