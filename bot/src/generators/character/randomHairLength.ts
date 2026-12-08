import { HairLength } from "../../types/character/hair";
import { randomizeEnum } from "../../utils";

export function randomizeHairLength(): HairLength {
  return randomizeEnum(HairLength);
}
