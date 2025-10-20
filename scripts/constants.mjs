export const CONSTANTS = {
  MODULE_ID: "librarian",

  // Flag keys for storing handout configuration
  FLAGS: {
    BACKGROUND_IMAGE: "backgroundImage",
    HUE: "hue",
    LOCK_ASPECT_RATIO: "lockAspectRatio",
    ALLOW_RESIZE: "allowResize",
    WIDTH: "width",
    HEIGHT: "height",
  },

  // Setting keys
  SETTINGS: {
    PLAINTEXT_MODE: "plaintextMode",
  },

  // Default handout configuration
  DEFAULTS: {
    BACKGROUND_IMAGE: "modules/librarian/images/bg-prototype-parchment.webp",
    HUE: 0,
    LOCK_ASPECT_RATIO: true,
    ALLOW_RESIZE: false,
    WIDTH: "500px",
    HEIGHT: "700px",
  },

  // Template presets
  TEMPLATES: {
    PARCHMENT: {
      name: "LIBRARIAN.Templates.Parchment",
      backgroundImage: "modules/librarian/images/bg-prototype-parchment.webp",
      hue: 0,
      lockAspectRatio: true,
      allowResize: false,
      width: "500px",
      height: "700px",
    },
    TORN_PAGE: {
      name: "LIBRARIAN.Templates.TornPage",
      backgroundImage: "modules/librarian/images/bg-prototype-parchment.webp",
      hue: -20,
      lockAspectRatio: true,
      allowResize: false,
      width: "450px",
      height: "600px",
    },
    BOOK: {
      name: "LIBRARIAN.Templates.Book",
      backgroundImage: "modules/librarian/images/bg-prototype-parchment.webp",
      hue: 15,
      lockAspectRatio: true,
      allowResize: false,
      width: "600px",
      height: "800px",
    },
    LETTER: {
      name: "LIBRARIAN.Templates.Letter",
      backgroundImage: "modules/librarian/images/bg-prototype-parchment.webp",
      hue: 5,
      lockAspectRatio: false,
      allowResize: true,
      width: "550px",
      height: "700px",
    },
    SCROLL: {
      name: "LIBRARIAN.Templates.Scroll",
      backgroundImage: "modules/librarian/images/bg-prototype-parchment.webp",
      hue: 10,
      lockAspectRatio: true,
      allowResize: false,
      width: "400px",
      height: "900px",
    },
  },
};
