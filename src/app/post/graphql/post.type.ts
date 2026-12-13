import {
  GraphQLBoolean,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { GQLPaginationMetaType } from "../../user/graphql/user.type";
import GQLCommentType from "../../comment/graphql/comment.type";

import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { CommentService } from "../../comment/service/comment.service";

const commentService = container.resolve<CommentService>(TOKENS.CommentService);

export const GQLPostCommentsType = new GraphQLObjectType({
  name: "PostCommentsResult",
  fields: () => ({
    comments: { type: new GraphQLList(GQLCommentType) },
    metaData: { type: GQLPaginationMetaType },
  }),
});

export const GQLPopulatedUserType = new GraphQLObjectType({
  name: "PopulatedUser",
  fields: () => ({
    id: {
      type: GraphQLID,
      resolve: (parent) =>
        parent._id?.toString() ?? parent.id?.toString() ?? null,
    },
    username: { type: GraphQLString },
    profilePicture: { type: GraphQLString },
  }),
});

export const GQLPostType = new GraphQLObjectType({
  name: "Post",
  fields: () => ({
    id: {
      type: GraphQLID,
      resolve: (parent) =>
        parent._id?.toString() ?? parent.id?.toString() ?? null,
    },
    content: { type: GraphQLString },
    author: {
      type: GQLPopulatedUserType,
      resolve: (parent) => {
        const author = parent.userId;
        if (!author) return null;

        if (
          typeof author === "object" &&
          ("username" in author || "profilePicture" in author || "id" in author)
        ) {
          return author;
        }

        return { _id: author.toString() };
      },
    },
    media: { type: new GraphQLList(GraphQLString) },
    commentsCount: { type: GraphQLInt },
    reactionsCount: { type: GraphQLInt },
    allowsComments: { type: GraphQLBoolean },
    isDeleted: { type: GraphQLBoolean },
    comments: {
      type: GQLPostCommentsType,
      args: {
        page: { type: GraphQLInt },
        limit: { type: GraphQLInt },
      },
      resolve: async (parent, args) => {
        const postId = parent._id ?? parent.id;
        if (!postId) {
          return { comments: [], metaData: null };
        }

        return commentService.getComments(postId.toString(), args);
      },
    },
  }),
});

export const GQLFeedType = new GraphQLObjectType({
  name: "FeedResult",
  fields: () => ({
    posts: { type: new GraphQLList(GQLPostType) },
    metaData: { type: GQLPaginationMetaType },
  }),
});

export const GQLPostResponse = new GraphQLObjectType({
  name: "PostResponse",
  fields: {
    message: { type: GraphQLString },
    success: { type: GraphQLBoolean },
    data: { type: GQLPostType },
  },
});
