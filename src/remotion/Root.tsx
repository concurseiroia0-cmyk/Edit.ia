import { Composition } from "remotion";
import { ProjectComposition } from "./compositions/ProjectComposition";
import { Project, DEFAULT_FPS } from "../engine/types/project";
import { defaultEditProfile } from "../engine/types/editProfile";
import { defaultSubtitleTrack } from "../engine/types/subtitles";
import { defaultFontLibrary } from "../engine/types/fonts";
import { defaultMusicConfig, defaultMusicLibrary } from "../engine/types/music";

// This Root is used by Remotion Studio and the render pipeline.
// When rendering, the project data is passed directly to ProjectComposition.

export const RemotionRoot: React.FC<{
  project?: Project;
}> = ({ project }) => {
  // Default demo project for development
  const demoProject: Project = project || {
    id: "demo",
    name: "Demo",
    format: "1080x1920",
    fps: DEFAULT_FPS,
    totalDurationInFrames: DEFAULT_FPS * 10,
    tracks: [],
    elements: [],
    mediaFiles: [],
    createdAt: "",
    updatedAt: "",
    editProfile: defaultEditProfile(),
    subtitleTrack: defaultSubtitleTrack(),
    fontLibrary: defaultFontLibrary(),
    musicConfig: defaultMusicConfig(),
    musicLibrary: defaultMusicLibrary(),
  };

  const [w, h] = demoProject.format.split("x").map(Number);

  return (
    <>
      <Composition
        id="ProjectRender"
        component={ProjectComposition}
        durationInFrames={demoProject.totalDurationInFrames}
        fps={demoProject.fps}
        width={w}
        height={h}
        defaultProps={{ project: demoProject }}
      />
    </>
  );
};
