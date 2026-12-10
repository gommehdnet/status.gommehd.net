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

export default defineConfig({
  name: "GommeHD.net Network Status",
  description: "GommeHD.net Minecraft server network status page",
  logo: "./assets/logo.png",
  favicon: "./assets/favicon.ico",
  css: "./assets/theme.css",
  provider: withSubcomponents(
    github({
      owner: "gommehdnet",
      repo: "status.gommehd.net",
      historyDays: 90,
    }),
  ),
});
