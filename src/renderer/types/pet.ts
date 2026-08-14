export type AnimationState = 'idle' | 'clicked' | 'talking' | 'bored' | 'waving';

export interface PetPosition {
  x: number;
  y: number;
}

export interface PetState {
  position: PetPosition;
  animationState: AnimationState;
  skin: string;
}
