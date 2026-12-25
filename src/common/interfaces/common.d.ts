export type Id = string | number;

export interface IUser {
  id: Id;
  username: string;
}

export type AvatarUser = {
  id: Id;
  username?: string;
};

export type UpdateUsersDto = {
  add: number[];
  remove: number[];
};
