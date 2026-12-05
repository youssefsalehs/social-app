import {
  GraphQLBoolean,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
export const GQLUserType = new GraphQLObjectType({
  name: "userQuery",
  fields: {
    id: {
      type: GraphQLID,
      //parent here is the returned document
      resolve: function (parent) {
        return parent._id;
      },
    },
    username: { type: GraphQLString },
    email: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    profilePicture: { type: GraphQLString },
    coverPicture: { type: GraphQLString },
    bio: { type: GraphQLString },
    isPrivate: { type: GraphQLBoolean },
  },
});
export const GQLPaginationMetaType = new GraphQLObjectType({
  name: "PaginationMeta",
  fields: {
    total: { type: GraphQLInt },
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    totalPages: { type: GraphQLInt },
  },
});
//profiles
export const GQLUsersType = new GraphQLObjectType({
  name: "UsersResult",
  fields: {
    users: { type: new GraphQLList(GQLUserType) },
    metaData: { type: GQLPaginationMetaType },
  },
});
