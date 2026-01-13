import {
  AdminConfirmSignUpCommand,
  AuthenticationResultType,
  CognitoIdentityProviderClient,
  ConfirmSignUpCommand,
  GlobalSignOutCommand,
  InitiateAuthCommand,
  SignUpCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import {
  Injectable,
  Logger,
  OnModuleInit,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignInRequest, SignUpRequest } from './types';

@Injectable()
export class CognitoService implements OnModuleInit {
  private readonly logger = new Logger(CognitoService.name);
  private cognitoClient: CognitoIdentityProviderClient;
  private userPoolId: string;
  private clientId: string;
  private region: string;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.region = this.configService.getOrThrow<string>('AWS_REGION');
    this.userPoolId = this.configService.getOrThrow<string>('AWS_COGNITO_USER_POOL_ID');
    this.clientId = this.configService.getOrThrow<string>('AWS_COGNITO_CLIENT_ID');

    // Get AWS credentials for admin operations
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');

    this.cognitoClient = new CognitoIdentityProviderClient({
      region: this.region,
      credentials:
        accessKeyId && secretAccessKey
          ? {
              accessKeyId,
              secretAccessKey,
            }
          : undefined,
    });
  }

  /**
   * Handle Cognito errors and convert them to appropriate HTTP exceptions
   */
  private handleCognitoError(error: any, context: string): never {
    this.logger.error(`${context}: ${error.message}`, error.stack);

    const errorName = error.name || error.__type;
    const errorMessage = error.message || 'An error occurred';

    switch (errorName) {
      case 'UsernameExistsException':
        throw new ConflictException('Email already exists');

      case 'InvalidPasswordException':
        throw new BadRequestException(
          'Password does not meet requirements. Must be at least 8 characters with uppercase, lowercase, number, and special character.',
        );

      case 'InvalidParameterException':
        throw new BadRequestException(errorMessage);

      case 'UserNotFoundException':
        throw new UnauthorizedException('Invalid email or password');

      case 'NotAuthorizedException':
        throw new UnauthorizedException('Invalid email or password');

      case 'CodeMismatchException':
        throw new BadRequestException('Invalid verification code');

      case 'ExpiredCodeException':
        throw new BadRequestException('Verification code has expired');

      case 'TooManyRequestsException':
        throw new BadRequestException('Too many requests. Please try again later.');

      case 'LimitExceededException':
        throw new BadRequestException('Limit exceeded. Please try again later.');

      case 'UserNotConfirmedException':
        throw new UnauthorizedException('User is not confirmed. Please confirm your account.');

      default:
        this.logger.error(`Unhandled Cognito error: ${errorName}`, error);
        throw new InternalServerErrorException('An error occurred during authentication. Please try again.');
    }
  }

  async signUp(signUpRequest: SignUpRequest): Promise<any> {
    const { email, password, firstName, lastName, phoneNumber } = signUpRequest;
    this.logger.log(`Signing up user: ${email}`);

    const command = new SignUpCommand({
      ClientId: this.clientId,
      Username: email,
      Password: password,
      UserAttributes: [
        {
          Name: 'email',
          Value: email,
        },
        {
          Name: 'name',
          Value: `${firstName} ${lastName}`,
        },
        {
          Name: 'given_name',
          Value: firstName,
        },
        {
          Name: 'family_name',
          Value: lastName,
        },
        {
          Name: 'phone_number',
          Value: phoneNumber,
        },
      ],
    });

    try {
      const response = await this.cognitoClient.send(command);
      return response;
    } catch (error) {
      this.handleCognitoError(error, 'Error signing up user');
    }
  }

  async adminConfirmSignUp(username: string): Promise<void> {
    this.logger.log(`Admin confirming user: ${username}`);

    const command = new AdminConfirmSignUpCommand({
      UserPoolId: this.userPoolId,
      Username: username,
    });

    try {
      await this.cognitoClient.send(command);
    } catch (error) {
      this.handleCognitoError(error, 'Error admin confirming user');
    }
  }

  async signIn(loginRequest: SignInRequest): Promise<AuthenticationResultType> {
    const { email, password } = loginRequest;
    this.logger.log(`Signing in user: ${email}`);

    const command = new InitiateAuthCommand({
      ClientId: this.clientId,
      AuthFlow: 'USER_PASSWORD_AUTH',
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      },
    });

    try {
      const response = await this.cognitoClient.send(command);
      if (!response.AuthenticationResult) {
        throw new Error('Authentication failed: No result returned');
      }
      return response.AuthenticationResult;
    } catch (error) {
      this.handleCognitoError(error, 'Error signing in user');
    }
  }

  async verifyEmail(email: string, code: string): Promise<any> {
    this.logger.log(`Verifying email for user: ${email}`);

    const command = new ConfirmSignUpCommand({
      ClientId: this.clientId,
      Username: email,
      ConfirmationCode: code,
    });

    try {
      const response = await this.cognitoClient.send(command);
      return response;
    } catch (error) {
      this.handleCognitoError(error, 'Error verifying email');
    }
  }

  async refreshTokens(refreshToken: string): Promise<AuthenticationResultType> {
    this.logger.log('Refreshing authentication tokens');

    const command = new InitiateAuthCommand({
      ClientId: this.clientId,
      AuthFlow: 'REFRESH_TOKEN_AUTH',
      AuthParameters: {
        REFRESH_TOKEN: refreshToken,
      },
    });

    try {
      const response = await this.cognitoClient.send(command);
      if (!response.AuthenticationResult) {
        throw new Error('Token refresh failed: No result returned');
      }
      return response.AuthenticationResult;
    } catch (error) {
      this.handleCognitoError(error, 'Error refreshing tokens');
    }
  }

  async signOut(accessToken: string): Promise<any> {
    this.logger.log('Signing out user');

    const command = new GlobalSignOutCommand({
      AccessToken: accessToken,
    });

    try {
      const response = await this.cognitoClient.send(command);
      return response;
    } catch (error) {
      this.handleCognitoError(error, 'Error signing out user');
    }
  }
}
