export interface JwtPayload {
  sub: string;
  email: string;
  'cognito:username': string;
}
