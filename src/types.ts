export type ConceptId = "curiosity" | "berry" | "energy" | "shelter";

export interface CreatureState {
  name: string;
  energy: number;
  curiosity: number;
  discoveries: ConceptId[];
  position: { x: number; y: number };
}

export interface Experience {
  id: string;
  at: string;
  concept: ConceptId;
  message: string;
}

export interface SaveGame {
  version: 1;
  tutorialComplete: boolean;
  creature: CreatureState;
  experiences: Experience[];
}
