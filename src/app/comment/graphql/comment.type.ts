import {
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

import { GQLPopulatedUserType } from "../../post/graphql/post.type";
import { GQLPaginationMetaType } from "../../user/graphql/user.type";

const toIsoDateString = (value: unknown): string | null => {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
};
export const GQLCommentRepliesType = new GraphQLObjectType({
  name: "CommentRepliesResult",
  fields: () => ({
    replies: { type: new GraphQLList(GQLCommentType) },
    metaData: { type: GQLPaginationMetaType },
  }),
});

export const GQLCommentType: GraphQLObjectType = new GraphQLObjectType({
  name: "Comment",
  fields: () => ({
    id: {
      type: GraphQLID,
      resolve: (parent) => parent._id,
    },
    content: { type: GraphQLString },
    user: {
      type: GQLPopulatedUserType,
      resolve: (parent) => {
        return parent.userId;
      },
    },
    postId: {
      type: GraphQLID,
    },
    parentId: {
      type: GraphQLID,
    },
    reactionsCount: { type: GraphQLInt },
    media: { type: new GraphQLList(GraphQLString) },
    createdAt: {
      type: GraphQLString,
      resolve: (parent) => toIsoDateString(parent?.createdAt),
    },
    updatedAt: {
      type: GraphQLString,
      resolve: (parent) => toIsoDateString(parent?.updatedAt),
    },
  }),
});

export default GQLCommentType;
