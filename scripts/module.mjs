import HandoutSheet from "./applications/item/handout-sheet.mjs";
import { CONSTANTS } from "./constants.mjs";

Hooks.once("init", () => {
  const documentSheetConfig = foundry.applications.apps.DocumentSheetConfig;

  // Register the handout sheet
  documentSheetConfig.registerSheet(Item, CONSTANTS.MODULE_ID, HandoutSheet, {
    types: ["loot"],
    label: "LIBRARIAN.HandoutSheet",
  });

  // Register module settings
  game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.SETTINGS.PLAINTEXT_MODE, {
    name: "LIBRARIAN.Settings.PlaintextMode.Name",
    hint: "LIBRARIAN.Settings.PlaintextMode.Hint",
    scope: "client",
    config: true,
    type: Boolean,
    default: false,
  });
});
