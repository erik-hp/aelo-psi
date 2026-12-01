import type { ToolcraftProductExportRenderer } from "@/toolcraft/runtime";

import { drawSynapses, readSynapseParams } from "./synapse-model";

export const synapseExportRenderer: ToolcraftProductExportRenderer = {
  baseFileName: "synapses",
  renderFrame({ context, frame, pixelRatio, state, timeSeconds }) {
    if (!context) throw new Error("Synapse export requires the runtime Canvas 2D context.");
    const duration = state.timeline.durationSeconds;
    const progress = duration > 0 ? (timeSeconds % duration) / duration : 0;
    context.save();
    context.translate(frame.x, frame.y);
    drawSynapses(
      context,
      readSynapseParams(state.values),
      frame.width,
      frame.height,
      progress,
      pixelRatio,
    );
    context.restore();
  },
};
