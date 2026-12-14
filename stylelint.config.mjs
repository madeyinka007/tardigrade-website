// Design gate (constitution II): outside the vendored design system, colours, font sizes, spacing,
// radii and shadows must come from tokens (var(--…)). Layout-only numbers (0, 1px hairlines,
// percentages, breakpoints in @media, grid fractions) remain allowed.
const config = {
  extends: ["stylelint-config-standard"],
  ignoreFiles: ["src/styles/design-system/**"],
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla", "oklch", "lab"],
    "declaration-property-value-allowed-list": {
      "/^(font-size|border-radius|box-shadow|gap|row-gap|column-gap)$/": ["/var\\(--/", "0", "inherit", "1em", "none"],
      "/^(padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$/": ["/var\\(--/", "0", "auto", "/^-?var\\(--/", "/calc\\(/", "/^0 /", "/ 0$/"],
    },
    "selector-class-pattern": null,
    "custom-property-pattern": null,
    "no-descending-specificity": null,
    "media-feature-range-notation": null,
  },
};

export default config;
