import type { Access, Where } from "payload";

/** Only logged-in admins can read. */
export const adminOnly: Access = ({ req: { user } }) => Boolean(user);

/** Admins read everything, everyone else only documents matching `where`. */
export const publicWhere =
  (where: Where): Access =>
  ({ req: { user } }) =>
    user ? true : where;
