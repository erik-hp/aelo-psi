import * as React from "react";

import {
  getToolcraftTimelineLoopProgress,
} from "@/toolcraft/runtime";
import {
  useToolcraftEvaluatedValues,
  useToolcraftProductSceneFrame,
  useToolcraftSelector,
} from "@/toolcraft/runtime/react";

import { drawSynapses, readSynapseParams } from "./synapse-model";

export function SynapseCanvas(): React.JSX.Element {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const sceneFrame = useToolcraftProductSceneFrame();
  const values = useToolcraftEvaluatedValues();
  const renderScale =
    typeof values["canvas.renderScale"] === "number"
      ? values["canvas.renderScale"]
      : 2;
  const progress = useToolcraftSelector((state) =>
    getToolcraftTimelineLoopProgress(state.timeline),
  );
  const devicePixelRatio =
    typeof window === "undefined" ? 1 : window.devicePixelRatio;
  const cssWidth = sceneFrame.kind === "ready" ? sceneFrame.rect.width : 0;
  const cssHeight = sceneFrame.kind === "ready" ? sceneFrame.rect.height : 0;
  const backingWidth = Math.ceil(cssWidth * devicePixelRatio * renderScale);
  const backingHeight = Math.ceil(cssHeight * devicePixelRatio * renderScale);

  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || backingWidth <= 0 || backingHeight <= 0) return;
    const scale = backingWidth / cssWidth;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, backingWidth, backingHeight);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    drawSynapses(context, readSynapseParams(values), cssWidth, cssHeight, progress, scale);
  }, [backingHeight, backingWidth, cssHeight, cssWidth, progress, values]);

  return (
    <canvas
      data-toolcraft-product-output="synapses"
      height={backingHeight}
      ref={canvasRef}
      style={{ display: "block", height: "100%", width: "100%" }}
      width={backingWidth}
    />
  );
}
