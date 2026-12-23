const email = "hello@stormharbor.io";

export const publicLinks = {
  email,
  mailto: `mailto:${email}`,
  lens: "https://lens.stormharbor.io",
  github: "https://github.com/Storm-Harbor/storm-harbor-control-plane",
  license: "https://www.apache.org/licenses/LICENSE-2.0",
  docs: "https://storm-harbor.github.io/storm-harbor-control-plane/",
  cli: "https://storm-harbor.github.io/storm-harbor-control-plane/getting-started/offline-cli/",
  roadmap: "https://storm-harbor.github.io/storm-harbor-control-plane/SPECS-CONTROL-PLANE/",
} as const;
