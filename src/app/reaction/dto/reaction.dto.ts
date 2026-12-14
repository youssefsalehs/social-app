export interface CreateReactionDto {
  targetId: string;
  targetModel: "Post" | "Comment";
  type: "Like" | "Love" | "Care" | "Angry";
}
