export const SESSION_COOKIE = "coffee_pos_session";

/** JWT cap for login without “Remember me” (cookie is a browser session cookie). */
export const SESSION_SHORT_JWT_EXPIRES = "1d";
/** Login with “Remember me”. */
export const SESSION_REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;
/** Register and other flows that omit the remember flag. */
export const SESSION_DEFAULT_MAX_AGE = 60 * 60 * 24 * 7;
