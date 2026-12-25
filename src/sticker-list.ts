import {
  Book, CameraSwitchIcon, CareerIcon, HandoffIcon, KanaIcon, Leaf, LockedWindowIcon, MapIcon, Mug, MuseumIcon, PartyIcon, Pencil, SnakeIcon, SoundIcon, StallIcon, StudyIcon, UndergroundIcon,
} from "./illustrations";

/** Every drawing that exists as a sticker. */
export const STICKERS = {
  study: StudyIcon,
  career: CareerIcon,
  map: MapIcon,
  sound: SoundIcon,
  kana: KanaIcon,
  stall: StallIcon,
  museum: MuseumIcon,
  party: PartyIcon,
  snake: SnakeIcon,
  underground: UndergroundIcon,
  camera: CameraSwitchIcon,
  window: LockedWindowIcon,
  handoff: HandoffIcon,
  pencil: Pencil,
  mug: Mug,
  book: Book,
  leaf: Leaf,
};
export type StickerId = keyof typeof STICKERS;
