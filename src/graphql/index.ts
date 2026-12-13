import {
  GraphQLBoolean,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { createHandler } from "graphql-http/lib/use/express";
import { GQLUsersType, GQLUserType } from "../app/user/graphql/user.type";
import { userResolver, usersResolver } from "../app/user/graphql/user.resolve";
import { GQLFeedType, GQLPostResponse } from "../app/post/graphql/post.type";
import {
  addPostResolver,
  feedResolver,
} from "../app/post/graphql/post.resolve";

const query = new GraphQLObjectType({
  name: "RootQuery",
  fields: {
    user: {
      type: GQLUserType,
      args: { id: { type: GraphQLString } },
      resolve: userResolver,
    },
    users: {
      type: GQLUsersType,
      args: {
        q: { type: GraphQLString },
        page: { type: GraphQLInt },
        limit: { type: GraphQLInt },
      },
      resolve: usersResolver,
    },
    feed: {
      type: GQLFeedType,
      args: {
        page: { type: GraphQLInt },
        limit: { type: GraphQLInt },
      },
      resolve: feedResolver,
    },
  },
});
const mutation = new GraphQLObjectType({
  name: "RootMutation",
  fields: {
    addPost: {
      resolve: addPostResolver,
      type: GQLPostResponse,
      args: {
        content: { type: new GraphQLNonNull(GraphQLString) },
        allowsComments: { type: new GraphQLNonNull(GraphQLBoolean) },
      },
    },
  },
});
const schema = new GraphQLSchema({
  query: query,
  mutation: mutation,
});

export const GQLHandler = createHandler({
  schema,
  context: async (request) => {
    return {
      headers: request.headers,
    };
  },
});
