/**
 * Authentication tokens
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  expiresIn: number;
}

/**
 * Authenticated user data
 */
export interface AuthUser {
  username: string;
  email: string;
  emailVerified: boolean;
  sub: string;
  attributes?: Record<string, any>;
}

/**
 * Sign up response
 */
export interface SignUpResponse {
  userSub: string;
  userConfirmed: boolean;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

/**
 * Sign in response
 */
export interface SignInResponse {
  tokens: AuthTokens;
  user: AuthUser;
}
