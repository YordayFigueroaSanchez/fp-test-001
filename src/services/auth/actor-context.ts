export type ActorType = "api" | "bot" | "system";

export interface ActorContext {
  actorType: ActorType;
  actorId: string | null;
}

export const systemActor: ActorContext = {
  actorType: "system",
  actorId: null,
};
