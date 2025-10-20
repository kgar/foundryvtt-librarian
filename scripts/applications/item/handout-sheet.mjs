import { CONSTANTS } from '../../constants.mjs';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

/**
 * @typedef {object} HandoutConfig
 * @property {string} backgroundImage - Path to the background image
 * @property {number} hue - Hue rotation in degrees (-180 to 180)
 * @property {boolean} lockAspectRatio - Whether to lock aspect ratio
 * @property {boolean} allowResize - Whether to allow window resizing
 * @property {string} width - Width CSS value (e.g., "500px")
 * @property {string} height - Height CSS value (e.g., "700px")
 */

/**
 * @typedef {object} TemplatePreset
 * @property {string} id - Unique identifier for the template
 * @property {string} name - Localized display name
 * @property {string} backgroundImage - Path to the background image
 * @property {number} hue - Hue rotation in degrees
 * @property {boolean} lockAspectRatio - Whether to lock aspect ratio
 * @property {boolean} allowResize - Whether to allow window resizing
 * @property {string} width - Width CSS value
 * @property {string} height - Height CSS value
 */

/**
 * @typedef {object} HandoutContext
 * @property {boolean} isGM - Whether the current user is a GM
 * @property {boolean} gmViewActive - Whether GM configuration view is active
 * @property {HandoutConfig} config - Current handout configuration
 * @property {string} description - Item description (identified or unidentified)
 * @property {boolean} plaintextMode - Whether plaintext mode is enabled
 * @property {TemplatePreset[]} templates - Available template presets
 * @property {Item} item - The item document
 */

/**
 * Handout Sheet for displaying loot items as beautiful handouts with customizable backgrounds.
 * Provides GM configuration view, player handout view, and accessible plaintext mode.
 * @extends {ItemSheetV2}
 * @mixes {HandlebarsApplicationMixin}
 */
export default class HandoutSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** @inheritdoc */
  static DEFAULT_OPTIONS = {
    tag: 'form',
    form: {
      submitOnChange: true
    },
    classes: [CONSTANTS.MODULE_ID, 'item'],
    actions: {
      toggleGMView: HandoutSheet.#onToggleGMView,
      togglePlaintext: HandoutSheet.#onTogglePlaintext,
      selectBackgroundImage: HandoutSheet.#onSelectBackgroundImage,
      loadTemplate: HandoutSheet.#onLoadTemplate,
      exportTemplate: HandoutSheet.#onExportTemplate
    },
    window: {
      controls: [{ icon: 'fa-solid fa-eye', label: 'LIBRARIAN.ToggleGMView', action: 'toggleGMView', ownership: 'OWNER' }]
    }
  };

  /** @inheritdoc */
  static PARTS = {
    form: { template: 'modules/librarian/templates/handout-sheet.hbs' }
  };

  /**
   * Update window title based on view mode
   * @type {string}
   * @override
   */
  get title() {
    const baseTitle = super.title;
    if (this.#gmViewActive && game.user.isGM) {
      return `${baseTitle} [${game.i18n.localize('LIBRARIAN.GMView')}]`;
    }
    return baseTitle;
  }

  /**
   * Track whether GM view is active
   * @type {boolean}
   */
  #gmViewActive = false;

  /** @inheritdoc */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    // Check if current user is GM
    const isGM = game.user.isGM;

    // Get handout configuration from flags
    const flags = this.document.flags[CONSTANTS.MODULE_ID] || {};
    const config = {
      backgroundImage: flags[CONSTANTS.FLAGS.BACKGROUND_IMAGE] || CONSTANTS.DEFAULTS.BACKGROUND_IMAGE,
      hue: flags[CONSTANTS.FLAGS.HUE] ?? CONSTANTS.DEFAULTS.HUE,
      lockAspectRatio: flags[CONSTANTS.FLAGS.LOCK_ASPECT_RATIO] ?? CONSTANTS.DEFAULTS.LOCK_ASPECT_RATIO,
      allowResize: flags[CONSTANTS.FLAGS.ALLOW_RESIZE] ?? CONSTANTS.DEFAULTS.ALLOW_RESIZE,
      width: flags[CONSTANTS.FLAGS.WIDTH] || CONSTANTS.DEFAULTS.WIDTH,
      height: flags[CONSTANTS.FLAGS.HEIGHT] || CONSTANTS.DEFAULTS.HEIGHT
    };

    // Check if plaintext mode is enabled
    const plaintextMode = game.settings.get(CONSTANTS.MODULE_ID, CONSTANTS.SETTINGS.PLAINTEXT_MODE);

    // Determine which description to show
    // Players see unidentified description if item is not identified
    const isIdentified = this.document.system.identified ?? true;
    const description = isGM || isIdentified ? this.document.system.description.value : this.document.system.description.unidentified;

    // Get available templates
    const templates = Object.entries(CONSTANTS.TEMPLATES).map(([key, template]) => ({
      id: key,
      name: game.i18n.localize(template.name),
      ...template
    }));

    return {
      ...context,
      isGM,
      gmViewActive: this.#gmViewActive,
      config,
      description,
      plaintextMode,
      templates,
      item: this.document
    };
  }

  /**
   * Toggle between GM configuration view and player preview
   * @this {HandoutSheet} The application instance
   * @param {PointerEvent} _event - The originating click event
   * @param {HTMLElement} _target - The clicked element
   * @returns {Promise<void>}
   * @private
   */
  static async #onToggleGMView(_event, _target) {
    this.#gmViewActive = !this.#gmViewActive;

    // Update window control icon
    const control = this.options.window.controls.find((c) => c.action === 'toggleGMView');
    if (control) control.icon = this.#gmViewActive ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    await this.render();
  }

  /**
   * Toggle plaintext mode setting
   * @this {HandoutSheet} The application instance
   * @param {PointerEvent} _event - The originating click event
   * @param {HTMLElement} _target - The clicked element
   * @returns {Promise<void>}
   * @private
   */
  static async #onTogglePlaintext(_event, _target) {
    const currentValue = game.settings.get(CONSTANTS.MODULE_ID, CONSTANTS.SETTINGS.PLAINTEXT_MODE);
    await game.settings.set(CONSTANTS.MODULE_ID, CONSTANTS.SETTINGS.PLAINTEXT_MODE, !currentValue);
    await this.render();
  }

  /**
   * Open file picker for selecting background image
   * @this {HandoutSheet} The application instance
   * @param {PointerEvent} _event - The originating click event
   * @param {HTMLElement} _target - The clicked element
   * @returns {Promise<void>}
   * @private
   */
  static async #onSelectBackgroundImage(_event, _target) {
    const current = this.document.flags[CONSTANTS.MODULE_ID]?.[CONSTANTS.FLAGS.BACKGROUND_IMAGE] || CONSTANTS.DEFAULTS.BACKGROUND_IMAGE;

    new foundry.applications.apps.FilePicker.implementation({
      type: 'image',
      current,
      callback: async (path) => {
        await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.BACKGROUND_IMAGE, path);
        await this.render();
      }
    }).browse();
  }

  /**
   * Load a template preset and apply its configuration
   * @this {HandoutSheet} The application instance
   * @param {Event} _event - The originating change event
   * @param {HTMLSelectElement} target - The select element
   * @returns {Promise<void>}
   * @private
   */
  static async #onLoadTemplate(_event, target) {
    const templateId = target.value;
    if (!templateId) return;
    const template = CONSTANTS.TEMPLATES[templateId];
    if (!template) return;
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.BACKGROUND_IMAGE, template.backgroundImage);
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HUE, template.hue);
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.LOCK_ASPECT_RATIO, template.lockAspectRatio);
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.ALLOW_RESIZE, template.allowResize);
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.WIDTH, template.width);
    await this.document.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HEIGHT, template.height);
    await this.render();
  }

  /**
   * Export current handout configuration as a template JSON and copy to clipboard
   * @this {HandoutSheet} The application instance
   * @param {PointerEvent} _event - The originating click event
   * @param {HTMLElement} _target - The clicked element
   * @returns {Promise<void>}
   * @private
   */
  static async #onExportTemplate(_event, _target) {
    const flags = this.document.flags[CONSTANTS.MODULE_ID] || {};
    const template = {
      name: this.document.name,
      backgroundImage: flags[CONSTANTS.FLAGS.BACKGROUND_IMAGE] || CONSTANTS.DEFAULTS.BACKGROUND_IMAGE,
      hue: flags[CONSTANTS.FLAGS.HUE] ?? CONSTANTS.DEFAULTS.HUE,
      lockAspectRatio: flags[CONSTANTS.FLAGS.LOCK_ASPECT_RATIO] ?? CONSTANTS.DEFAULTS.LOCK_ASPECT_RATIO,
      allowResize: flags[CONSTANTS.FLAGS.ALLOW_RESIZE] ?? CONSTANTS.DEFAULTS.ALLOW_RESIZE,
      width: flags[CONSTANTS.FLAGS.WIDTH] || CONSTANTS.DEFAULTS.WIDTH,
      height: flags[CONSTANTS.FLAGS.HEIGHT] || CONSTANTS.DEFAULTS.HEIGHT
    };

    // Copy to clipboard
    const json = JSON.stringify(template, null, 2);
    await navigator.clipboard.writeText(json);
    ui.notifications.info(game.i18n.localize('LIBRARIAN.TemplateExported'));
  }

  /** @inheritdoc */
  async _onChangeForm(formConfig, event) {
    await super._onChangeForm(formConfig, event);
  }
}
