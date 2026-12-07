import React from "react";
import { Composition } from "remotion";
import { Ep00IntroComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EP00-Intro"
        component={Ep00IntroComposition}
        durationInFrames={1260}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          showOverlay: true,
        }}
      />
    </>
  );
};
