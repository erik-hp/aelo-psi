import {
  defineToolcraft,
  imageExportModule,
  timelineModule,
} from "@/toolcraft/runtime";

import appDefaults from "./app-defaults.json" with { type: "json" };
import { appIdentity } from "./app-identity";
import { synapseDefaults, synapseLimits } from "./synapse-model";

const always = { mode: "always" } as const;

export const appSchema = defineToolcraft({
  defaults: appDefaults,
  base: {
    canvas: {
      enabled: true,
      renderScale: true,
      size: { height: 720, unit: "px", width: 1280 },
      sizing: { mode: "editable-output" },
    },
    identity: appIdentity,
    panels: {
      controls: {
        sections: [
          {
            controls: {
              count: {
                applicability: always,
                defaultValue: synapseLimits.count.default,
                label: "Neurons",
                max: synapseLimits.count.max,
                min: synapseLimits.count.min,
                performanceReason:
                  "Neuron count sets the pairwise link test and the draw cost of every frame.",
                performanceRole: "workload",
                sliderValueKind: "discrete",
                step: synapseLimits.count.step,
                target: "network.count",
                type: "slider",
                variant: "continuous",
              },
              linkDistance: {
                applicability: always,
                defaultValue: synapseLimits.linkDistance.default,
                description:
                  "Neurons closer than this distance connect, so links form and fade as they drift.",
                label: "Link reach",
                max: synapseLimits.linkDistance.max,
                min: synapseLimits.linkDistance.min,
                performanceRole: "responsiveness",
                sliderValueKind: "continuous",
                step: synapseLimits.linkDistance.step,
                target: "network.linkDistance",
                type: "slider",
                unit: "px",
                variant: "continuous",
              },
              nodeSize: {
                applicability: always,
                defaultValue: synapseLimits.nodeSize.default,
                label: "Neuron size",
                max: synapseLimits.nodeSize.max,
                min: synapseLimits.nodeSize.min,
                performanceRole: "responsiveness",
                sliderValueKind: "continuous",
                step: synapseLimits.nodeSize.step,
                target: "network.nodeSize",
                type: "slider",
                unit: "px",
                variant: "continuous",
              },
              color: {
                applicability: always,
                defaultValue: synapseDefaults.color,
                label: "Neuron color",
                performanceRole: "responsiveness",
                target: "network.color",
                type: "color",
              },
            },
            id: "network",
            title: "Network",
          },
          {
            controls: {
              density: {
                applicability: always,
                defaultValue: synapseLimits.density.default,
                description:
                  "Share of links that carry a travelling pulse.",
                label: "Pulses",
                max: synapseLimits.density.max,
                min: synapseLimits.density.min,
                performanceRole: "responsiveness",
                sliderValueKind: "continuous",
                step: synapseLimits.density.step,
                target: "synapses.density",
                type: "slider",
                variant: "continuous",
              },
              color: {
                applicability: always,
                defaultValue: synapseDefaults.pulseColor,
                label: "Pulse color",
                performanceRole: "responsiveness",
                target: "synapses.color",
                type: "color",
              },
            },
            id: "synapses",
            title: "Synapses",
          },
          {
            controls: {
              blur: {
                applicability: always,
                defaultValue: synapseLimits.blur.default,
                label: "Blur",
                max: synapseLimits.blur.max,
                min: synapseLimits.blur.min,
                performanceRole: "responsiveness",
                sliderValueKind: "continuous",
                step: synapseLimits.blur.step,
                target: "glow.blur",
                type: "slider",
                unit: "px",
                variant: "continuous",
              },
              intensity: {
                applicability: always,
                defaultValue: synapseLimits.intensity.default,
                label: "Glow",
                max: synapseLimits.intensity.max,
                min: synapseLimits.intensity.min,
                performanceRole: "responsiveness",
                sliderValueKind: "continuous",
                step: synapseLimits.intensity.step,
                target: "glow.intensity",
                type: "slider",
                variant: "continuous",
              },
            },
            id: "glow",
            title: "Glow",
          },
          {
            controls: {
              includeBackground: {
                applicability: always,
                defaultValue: true,
                description:
                  "Fills the preview and PNG output with the background color.",
                label: "Include",
                performanceRole: "responsiveness",
                target: "export.includeBackground",
                type: "switch",
              },
              background: {
                applicability: always,
                defaultValue: synapseDefaults.background,
                label: false,
                performanceRole: "responsiveness",
                target: "appearance.background",
                type: "color",
              },
            },
            layoutGroups: [
              {
                columns: 2,
                controls: ["includeBackground", "background"],
                layout: "inline",
              },
            ],
            id: "background",
            title: "Background",
          },
        ],
        title: "Synapse Controls",
      },
    },
    toolbar: {
      history: true,
      radar: true,
      theme: true,
      zoom: true,
    },
  },
  modules: [
    imageExportModule(),
    timelineModule({ defaultDurationSeconds: 8, mode: "playback" }),
  ],
});
