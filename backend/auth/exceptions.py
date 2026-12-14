from ..exceptions import BackendException


class AuthException(BackendException):
    """Base exception for authentication and authorization."""

    def __init__(self, message: str | None = None, *, public_message: str = 'Internal Server Error'):
        self.public_message = public_message
        super().__init__(public_message if message is None else message)


class InvalidCredentials(AuthException):
    def __init__(self):
        super().__init__(public_message='Invalid username or password')


class InvalidCode(AuthException):
    def __init__(self):
        super().__init__(message='Invalid code', public_message='Invalid authorization code')


class CodeAlreadyUsed(AuthException):
    def __init__(self):
        super().__init__(message='Code already used', public_message='Invalid authorization code')


class PkceFailed(AuthException):
    def __init__(self):
        super().__init__(message='PKCE failed', public_message='Invalid authorization code')


class RefreshUnknownToken(AuthException):
    def __init__(self):
        super().__init__(message='Refresh token unknown', public_message='Invalid session')


class RefreshReuseDetected(AuthException):
    def __init__(self):
        super().__init__(message='Reuse refresh token detected', public_message='Invalid session')


class RefreshTokenExpired(AuthException):
    def __init__(self):
        super().__init__(message='Refresh token expired', public_message='Invalid session')


class CsrfFailed(AuthException):
    def __init__(self):
        super().__init__(message='CSRF failed', public_message='Invalid CSRF token')


class CouldNotValidateCredentials(AuthException):
    def __init__(self):
        super().__init__('Could not validate credentials')


class RegistrationError(AuthException):
    def __init__(self):
        super().__init__('Invalid login or password')


class LoginAlreadyUsed(AuthException):
    def __init__(self):
        super().__init__('Login already used')


class TooManyAttempts(AuthException):
    def __init__(self, blocked_until):
        self.blocked_until = blocked_until
        super().__init__(message='Too many attempts', public_message='Too many login attempts')


class UserNotFound(AuthException):
    def __init__(self):
        super().__init__('User not found')
