import { getToolcraftFiniteArtboardRect } from "@/toolcraft/runtime";
import { composeToolcraftApp } from "@/toolcraft/runtime/react";

import { appSchema } from "./app-schema";
import { SynapseCanvas } from "./synapse-canvas";
import { synapseExportRenderer } from "./synapse-export";

export const appComposition = composeToolcraftApp(appSchema, {
  scene: {
    canvasContent: <SynapseCanvas />,
    rasterFrameRenderer: synapseExportRenderer,
    renderDefaultCanvasMedia: false,
    sceneBoundsProvider: ({ state }) => [
      getToolcraftFiniteArtboardRect(state.canvas.size),
    ],
  },
});
