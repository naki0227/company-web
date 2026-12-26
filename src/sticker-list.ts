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

/** The colour each one is made of: the product's own, a little stronger than its page (ink.css). */
export const TINTS: Record<StickerId, string> = {
  study: "#a9c6ec",
  career: "#8fd0f0",
  map: "#a8d99a",
  sound: "#c3b8f0",
  kana: "#8fd3cc",
  stall: "#f5b7a3",
  museum: "#e8cf9a",
  party: "#f6b9d0",
  snake: "#b9dc8a",
  underground: "#f3d07a",
  camera: "#a9c6ec",
  window: "#c3b8f0",
  handoff: "#f5b7a3",
  pencil: "#f6cd7c",
  mug: "#f0b9a0",
  book: "#a9c6ec",
  leaf: "#b5d99a",
};
