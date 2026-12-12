import {Composition} from 'remotion';
import {Video} from './Video';
import {FPS, TOTAL} from './timing';
import {CanDuyenVideo, T as CDTD} from './cdtd/Video';
import {DacNhanTamVideo, T as DNT} from './dnt/Video';
import {DoiGioHuVideo, T as DGH} from './dgh/Video';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NotreDame" component={Video} durationInFrames={Math.ceil(TOTAL * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="CanDuyenTienDinh" component={CanDuyenVideo} durationInFrames={Math.ceil(CDTD.TOTAL * 30)} fps={30} width={1080} height={1920} />
    <Composition id="DacNhanTam" component={DacNhanTamVideo} durationInFrames={Math.ceil(DNT.TOTAL * 30)} fps={30} width={1080} height={1920} />
    <Composition id="DoiGioHu" component={DoiGioHuVideo} durationInFrames={Math.ceil(DGH.TOTAL * 30)} fps={30} width={1080} height={1920} />
  </>
);
