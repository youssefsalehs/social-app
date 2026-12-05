import {
  GraphQLInt,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { createHandler } from "graphql-http/lib/use/express";
import { GQLUsersType, GQLUserType } from "../app/user/graphql/user.type";
import { userResolver, usersResolver } from "../app/user/graphql/user.resolve";
import { GQLFeedType } from "../app/post/graphql/post.type";
import { feedResolver } from "../app/post/graphql/post.resolve";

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

const schema = new GraphQLSchema({
  query: query,
});

export const GQLHandler = createHandler({
  schema,
});
