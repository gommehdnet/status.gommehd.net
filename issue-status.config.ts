import { defineConfig, type ComponentType, type Provider } from "issue-status";
import { github } from "issue-status/providers";

/**
 * Our component issues name subcomponents `Parent:Child` (e.g. `Minecraft:BedWars`),
 * while issue-status expects `Parent > Child`. This nests them under their parent
 * so existing issues keep working without renaming them.
 */
const withSubcomponents = (provider: Provider): Provider => ({
  ...provider,
  load: async (context) => {
    const data = await provider.load(context);
    const components: ComponentType[] = [];
    const children: { parent: string; child: ComponentType }[] = [];

    for (const component of data.components) {
      const [parent, ...rest] = component.name.split(":");
      if (rest.length) {
        children.push({
          parent: parent.trim(),
          child: { ...component, name: rest.join(":").trim() },
        });
      } else {
        components.push(component);
      }
    }

    // Like before, a subcomponent without a matching parent isn't shown.
    for (const { parent, child } of children) {
      const match = components.find((c) => c.name === parent);
      if (match) (match.children ??= []).push(child);
    }

    for (const component of components) {
      component.children?.sort((a, b) => a.name.localeCompare(b.name));
    }

    return { ...data, components };
  },
});

// All at least 4.5:1 against white text.
const statusColours = {
  operational: "#4b701b",
  degraded: "#a16207",
  partialOutage: "#c2410c",
  majorOutage: "#b91c1c",
  unknown: "#64748b",
  maintenance: "#1d4ed8",
};

export default defineConfig({
  name: "GommeHD.net Network Status",
  description: "GommeHD.net Minecraft server network status page",
  logo: "./assets/logo.png",
  favicon: "./assets/favicon.png",
  // Colours from www.gommehd.net. Fonts, shapes and the dark logo are in theme.css.
  // Status colours are the same in both modes: they're backgrounds for white
  // text (status bar and badges), like the site's green buttons and badges.
  theme: {
    light: {
      background: "#f0f1f4",
      foreground: "#020618",
      card: "#ffffff",
      muted: "#e0e0e0",
      mutedForeground: "#62748e",
      ...statusColours,
    },
    dark: {
      background: "#2d3238",
      foreground: "#f8fafc",
      card: "#32373e",
      muted: "#41464d",
      mutedForeground: "#90a1b9",
      ...statusColours,
    },
  },
  css: "./assets/theme.css",
  provider: withSubcomponents(
    github({
      owner: "gommehdnet",
      repo: "status.gommehd.net",
      historyDays: 90,
    }),
  ),
  vite: {
    plugins: [
      // issue-status has no footer links, so add the imprint link to the HTML.
      // assets/theme.css puts it on the same line as "Powered by Issue Status".
      {
        name: "gommehd-imprint",
        transformIndexHtml: () => [
          {
            tag: "footer",
            attrs: { class: "imprint" },
            children: `<a href="https://gommehd.net/terms" target="_blank" rel="noopener">Imprint &amp; Privacy Policy</a>`,
            injectTo: "body",
          },
          {
            tag: "script",
            children: `if (/^de\\b/i.test(navigator.language)) document.querySelector(".imprint a").textContent = "Impressum & Datenschutz";`,
            injectTo: "body",
          },
        ],
      },
    ],
  },
});
