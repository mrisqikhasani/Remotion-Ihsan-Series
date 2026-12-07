import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Track, Sequence, staticFile } from "remotion";
import { Ep00ThreeScene } from "./scenes/Ep00ThreeScene";
import { Ep00HyperframesOverlay } from "./components/Ep00HyperframesOverlay";

export type Ep00IntroProps = {
  readonly showOverlay?: boolean;
};

export const Ep00IntroComposition: React.FC<Ep00IntroProps> = ({
  showOverlay = true,
}) => {
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: "#0B0D14" }}>
        <Ep00ThreeScene />
        {showOverlay ? <Ep00HyperframesOverlay /> : null}
      </AbsoluteFill>
      <Track>
        <Sequence
          durationInFrames={119.12}
          name="Gelas ini jalan sendiri di mejaku... ulah hantu tengah malam.mp3"
          style={{
            position: "absolute",
            translate: "3px 0px"
          }}
          from={21}
        >
          <Audio
            src={staticFile("sound/Gelas ini jalan sendiri di mejaku... ulah hantu tengah malam.mp3")}
            durationInFrames={119.12}
          />
        </Sequence>
        <Sequence
          from={154}
          durationInFrames={83.07}
          name="Santai... bukan mistis!.mp3"
          style={{ position: "absolute" }}
        >
          <Audio
            src={staticFile("sound/Santai... bukan mistis!.mp3")}
            durationInFrames={83.07}
          />
        </Sequence>
        <Sequence
          from={246}
          durationInFrames={185.73}
          name="Udara di bawah gelas memuai kena uap panas laptopku! Bantalan tipis air bikin gesekannya nyaris nol..mp3"
          style={{ position: "absolute" }}
        >
          <Audio
            src={staticFile(
              "sound/Udara di bawah gelas memuai kena uap panas laptopku! Bantalan tipis air bikin gesekannya nyaris nol..mp3"
            )}
            durationInFrames={185.73}
          />
        </Sequence>
        <Sequence
          from={470}
          durationInFrames={152.03}
          name="Kenalin, aku Ihsan—anak sebelas SMA jurusan ipa yang nggak bisa tidur,.mp3"
          style={{ position: "absolute" }}
        >
          <Audio
            src={staticFile(
              "sound/Kenalin, aku Ihsan—anak sebelas SMA jurusan ipa yang nggak bisa tidur,.mp3"
            )}
            durationInFrames={152.03}
          />
        </Sequence>
        <Sequence
          from={623}
          durationInFrames={137.93}
          name="sebelum bongkar fisika, kimia, dan koud sistem di balik hal aneh..mp3"
          style={{ position: "absolute" }}
        >
          <Audio
            src={staticFile(
              "sound/sebelum bongkar fisika, kimia, dan koud sistem di balik hal aneh..mp3"
            )}
            durationInFrames={137.93}
          />
        </Sequence>
        <Sequence
          from={788}
          durationInFrames={185.73}
          name="Dari reaksi menyala sampai sensor ngaco yang aneh... tiap misteri punya logika yang bisa kamu buktikan..mp3"
          style={{
            position: "absolute",
            translate: "-5px 0px"
          }}
        >
          <Audio
            src={staticFile(
              "sound/Dari reaksi menyala sampai sensor ngaco yang aneh... tiap misteri punya logika yang bisa kamu buktikan..mp3"
            )}
            durationInFrames={185.73}
          />
        </Sequence>
        <Sequence
          from={1066}
          durationInFrames={149.68}
          name="Siap pecahin kasus pertama bareng aku Ikuti sekarang—eksperimen dimulai!.mp3"
          style={{
            position: "absolute",
            translate: "-3px 0px"
          }}
        >
          <Audio
            src={staticFile(
              "sound/Siap pecahin kasus pertama bareng aku Ikuti sekarang—eksperimen dimulai!.mp3"
            )}
            durationInFrames={149.68}
          />
        </Sequence>
      </Track>
      <Audio
        src={staticFile("sound/u_vfd6lcdzng-ting-sound-197759.mp3")}
        durationInFrames={42.84}
        from={200}
      />
      <Track name="Water_glass_sliding__">
        <Audio
          src={staticFile("sound/Water_glass_sliding__#2-1796574061133.mp3")}
          durationInFrames={52}
          trimBefore={15}
        />
      </Track>
      <Track name="Water_glass_sliding__-copy">
        <Audio
          src={staticFile("sound/Water_glass_sliding__#2-1796574061133.mp3")}
          durationInFrames={52}
          trimBefore={15}
          from={50}
        />
      </Track>
      <Track name="Water_glass_sliding__-copy-copy">
        <Audio
          src={staticFile("sound/Water_glass_sliding__#2-1796574061133.mp3")}
          durationInFrames={52}
          trimBefore={15}
          from={280}
        />
      </Track>
    </>
  );
};
